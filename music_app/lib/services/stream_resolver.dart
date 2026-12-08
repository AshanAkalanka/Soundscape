import 'dart:async';

import 'package:youtube_explode_dart/youtube_explode_dart.dart';

/// Resolves a YouTube video id into a playable stream URL.
///
/// URLs are cached (they stay valid for several hours) and concurrent
/// requests for the same id share one lookup, so prefetching the next
/// track makes skipping feel instant.
class StreamResolver {
  final YoutubeExplode _yt = YoutubeExplode();
  final Map<String, ({Uri url, DateTime at})> _cache = {};
  final Map<String, Future<Uri>> _inflight = {};

  static const _validFor = Duration(hours: 4);

  Future<Uri> resolve(String videoId, {bool useMuxed = false}) {
    final key = '$videoId:${useMuxed ? 'muxed' : 'audio'}';
    final cached = _cache[key];
    if (cached != null && DateTime.now().difference(cached.at) < _validFor) {
      return Future.value(cached.url);
    }
    return _inflight[key] ??= _fetch(videoId, useMuxed: useMuxed)
        .then((url) {
          _cache[key] = (url: url, at: DateTime.now());
          return url;
        })
        .whenComplete(() => _inflight.remove(key));
  }

  /// Warm the cache without surfacing errors.
  void prefetch(String videoId) {
    resolve(videoId).catchError((_) => Uri());
  }

  void invalidate(String videoId) {
    _cache.remove('$videoId:audio');
    _cache.remove('$videoId:muxed');
  }

  Future<Uri> _fetch(String videoId, {required bool useMuxed}) async {
    StreamManifest? manifest;
    Object? lastError;

    final attempts = <List<YoutubeApiClient>?>[
      null, // library default (androidSdkless → tv fallback)
      [YoutubeApiClient.androidVr],
      [YoutubeApiClient.ios],
    ];

    for (final clients in attempts) {
      try {
        final m = await _yt.videos.streamsClient
            .getManifest(videoId, ytClients: clients)
            .timeout(const Duration(seconds: 6));
        if (useMuxed ? m.muxed.isNotEmpty : m.audioOnly.isNotEmpty) {
          manifest = m;
          break;
        }
      } catch (e) {
        lastError = e;
      }
    }

    if (manifest == null) {
      throw Exception(
        'Could not load audio for this song. ${lastError ?? ''}'.trim(),
      );
    }

    // Audio-only streams are preferred; muxed streams are a fallback when
    // YouTube rejects the audio-only URL during playback.
    final streams = useMuxed
        ? manifest.muxed.toList()
        : manifest.audioOnly.toList();
    final mp4 = streams
        .where((s) => s.container == StreamContainer.mp4)
        .toList();
    final pool = mp4.isNotEmpty ? mp4 : streams;
    pool.sort(
      (a, b) => b.bitrate.bitsPerSecond.compareTo(a.bitrate.bitsPerSecond),
    );
    return pool.first.url;
  }

  void dispose() => _yt.close();
}
