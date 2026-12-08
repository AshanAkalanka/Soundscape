import 'dart:async';
import 'dart:math';

import 'package:flutter/foundation.dart';
import 'package:just_audio/just_audio.dart';
import 'package:just_audio_background/just_audio_background.dart';

import '../core/formatters.dart';
import '../data/models.dart';
import '../services/stream_resolver.dart';

enum PlaybackRepeatMode { off, all, one }

/// Owns the [AudioPlayer] and the play queue.
///
/// Position updates are exposed as streams (not via notifyListeners) so only
/// the progress bar repaints every tick — the rest of the UI stays idle.
class PlayerProvider extends ChangeNotifier {
  PlayerProvider(this._resolver) {
    _subs.add(player.playerStateStream.listen(_onPlayerState));
    _subs.add(
      player.durationStream.listen((d) {
        if (d != null && d != _duration) {
          _duration = d;
          notifyListeners();
        }
      }),
    );
  }

  final StreamResolver _resolver;
  final AudioPlayer player = AudioPlayer();
  final List<StreamSubscription> _subs = [];
  final _random = Random();

  List<Track> _queue = [];
  List<Track> _original = [];
  int _index = -1;
  int _loadToken = 0;
  int _sourceAttempt = 0;
  Duration? _duration;

  bool shuffle = false;
  PlaybackRepeatMode repeat = PlaybackRepeatMode.off;
  bool loading = false;
  bool playing = false;
  String? error;

  /// Name of what's playing ("Favorites", album title...), shown in the queue.
  String? sourceName;

  /// Invoked once a track successfully starts (used for "Recently Played").
  void Function(Track track)? onTrackStarted;

  Track? get current =>
      (_index >= 0 && _index < _queue.length) ? _queue[_index] : null;
  bool get hasTrack => current != null;
  bool get hasNext =>
      _index < _queue.length - 1 || repeat == PlaybackRepeatMode.all;
  bool get hasPrevious => _index > 0;
  List<Track> get upNext => _index < 0 ? const [] : _queue.sublist(_index + 1);
  int get index => _index;

  Duration get duration {
    if (_duration != null && _duration! > Duration.zero) return _duration!;
    final ms = current?.durationMs ?? 0;
    return Duration(milliseconds: ms);
  }

  Stream<Duration> get positionStream => player.positionStream;
  Stream<Duration> get bufferedStream => player.bufferedPositionStream;
  Stream<double> get volumeStream => player.volumeStream;

  void _onPlayerState(PlayerState s) {
    final isPlaying =
        s.playing && s.processingState != ProcessingState.completed;
    if (isPlaying != playing) {
      playing = isPlaying;
      notifyListeners();
    }
    if (s.processingState == ProcessingState.completed) _onCompleted();
  }

  // ───────────────────────── Queue control ─────────────────────────

  Future<void> playQueue(
    List<Track> tracks, {
    int startIndex = 0,
    bool shuffled = false,
    String? source,
  }) async {
    final list = tracks.where((t) => t.id.isNotEmpty).toList();
    if (list.isEmpty) return;
    sourceName = source;
    _original = List.of(list);
    if (shuffled) {
      final start = list.removeAt(_random.nextInt(list.length));
      list.shuffle(_random);
      _queue = [start, ...list];
      _index = 0;
      shuffle = true;
    } else {
      _queue = list;
      _index = startIndex.clamp(0, list.length - 1);
      shuffle = false;
    }
    await _loadCurrent();
  }

  Future<void> playTrack(
    Track track, {
    List<Track>? context,
    String? source,
  }) async {
    if (current?.id == track.id && player.audioSource != null) {
      if (!playing) await togglePlay();
      return;
    }
    if (context != null && context.isNotEmpty) {
      final i = context.indexWhere((t) => t.id == track.id);
      return playQueue(context, startIndex: i < 0 ? 0 : i, source: source);
    }
    return playQueue([track], source: source);
  }

  void playNext(Track track) {
    if (!hasTrack) {
      playQueue([track]);
      return;
    }
    _queue.removeWhere((t) => t.id == track.id && t != current);
    _queue.insert(_index + 1, track);
    final oi = _original.indexWhere((t) => t.id == current!.id);
    _original.removeWhere((t) => t.id == track.id && t != current);
    _original.insert(oi < 0 ? _original.length : oi + 1, track);
    _resolver.prefetch(track.id);
    notifyListeners();
  }

  void addToQueue(Track track) {
    if (!hasTrack) {
      playQueue([track]);
      return;
    }
    if (_queue.any((t) => t.id == track.id)) return;
    _queue.add(track);
    _original.add(track);
    notifyListeners();
  }

  Future<void> jumpTo(int queueIndex) async {
    if (queueIndex < 0 || queueIndex >= _queue.length) return;
    _index = queueIndex;
    await _loadCurrent();
  }

  /// Jump to an item from [upNext] by its position in that list.
  Future<void> jumpToUpNext(int upNextIndex) =>
      jumpTo(_index + 1 + upNextIndex);

  void removeFromUpNext(int upNextIndex) {
    final qi = _index + 1 + upNextIndex;
    if (qi <= _index || qi >= _queue.length) return;
    final removed = _queue.removeAt(qi);
    _original.removeWhere((t) => t.id == removed.id);
    notifyListeners();
  }

  void reorderUpNext(int oldIndex, int newIndex) {
    if (newIndex > oldIndex) newIndex -= 1;
    final base = _index + 1;
    final item = _queue.removeAt(base + oldIndex);
    _queue.insert(base + newIndex, item);
    notifyListeners();
  }

  void clearUpNext() {
    if (_index < 0) return;
    _queue = _queue.sublist(0, _index + 1);
    notifyListeners();
  }

  void toggleShuffle() {
    if (!hasTrack) return;
    final cur = current!;
    if (!shuffle) {
      _original = List.of(_queue);
      final upcoming = _queue.sublist(_index + 1)..shuffle(_random);
      _queue = [..._queue.sublist(0, _index + 1), ...upcoming];
      shuffle = true;
    } else {
      _queue = List.of(_original);
      _index = max(0, _queue.indexWhere((t) => t.id == cur.id));
      shuffle = false;
    }
    notifyListeners();
  }

  void cycleRepeat() {
    repeat = PlaybackRepeatMode
        .values[(repeat.index + 1) % PlaybackRepeatMode.values.length];
    notifyListeners();
  }

  // ───────────────────────── Transport ─────────────────────────

  Future<void> togglePlay() async {
    if (!hasTrack) return;
    if (player.audioSource == null || error != null) {
      await _loadCurrent();
      return;
    }
    if (playing) {
      await player.pause();
    } else {
      if (player.processingState == ProcessingState.completed) {
        await player.seek(Duration.zero);
      }
      final track = current!;
      final token = _loadToken;
      unawaited(
        player.play().catchError((Object playbackError, StackTrace stackTrace) {
          _handlePlaybackError(track, token, _sourceAttempt, playbackError);
        }),
      );
    }
  }

  Future<void> next() async {
    if (_queue.isEmpty) return;
    if (_index < _queue.length - 1) {
      _index++;
    } else if (repeat == PlaybackRepeatMode.all) {
      _index = 0;
    } else {
      return;
    }
    await _loadCurrent();
  }

  Future<void> previous() async {
    if (player.position > const Duration(seconds: 3) || _index <= 0) {
      await player.seek(Duration.zero);
      return;
    }
    _index--;
    await _loadCurrent();
  }

  Future<void> seek(Duration position) => player.seek(position);

  Future<void> setVolume(double v) => player.setVolume(v.clamp(0.0, 1.0));

  void _onCompleted() {
    if (repeat == PlaybackRepeatMode.one) {
      player.seek(Duration.zero).then((_) => player.play());
    } else if (_index < _queue.length - 1 || repeat == PlaybackRepeatMode.all) {
      next();
    } else {
      player.pause();
      player.seek(Duration.zero);
    }
  }

  // ───────────────────────── Loading ─────────────────────────

  Future<void> _loadCurrent({int attempt = 0}) async {
    final track = current;
    if (track == null) return;
    final token = ++_loadToken;

    loading = true;
    error = null;
    _duration = track.durationMs > 0
        ? Duration(milliseconds: track.durationMs)
        : null;
    notifyListeners();

    try {
      if (player.playing) unawaited(player.pause());
      final url = await _resolver.resolve(track.id, useMuxed: attempt > 0);
      if (token != _loadToken) return;

      await player
          .setAudioSource(
            AudioSource.uri(
              url,
              tag: MediaItem(
                id: track.id,
                title: track.title,
                artist: track.artist,
                album: track.album,
                artUri: Uri.parse(YtThumb.fallback(track.id)),
                duration: track.durationMs > 0
                    ? Duration(milliseconds: track.durationMs)
                    : null,
              ),
            ),
          )
          .timeout(const Duration(seconds: 12));
      if (token != _loadToken) return;

      _sourceAttempt = attempt;
      loading = false;
      notifyListeners();
      unawaited(
        player.play().catchError((Object playbackError, StackTrace stackTrace) {
          _handlePlaybackError(track, token, attempt, playbackError);
        }),
      );
      onTrackStarted?.call(track);
      _prefetchNext();
    } catch (e) {
      if (token != _loadToken) return;
      // A rejected audio-only URL may still have a playable muxed stream.
      if (attempt == 0) {
        _resolver.invalidate(track.id);
        return _loadCurrent(attempt: 1);
      }
      _showPlaybackError(track, e);
    }
  }

  void _handlePlaybackError(Track track, int token, int attempt, Object cause) {
    if (token != _loadToken) return;
    if (attempt == 0) {
      _resolver.invalidate(track.id);
      unawaited(_loadCurrent(attempt: 1));
      return;
    }
    _showPlaybackError(track, cause);
  }

  void _showPlaybackError(Track track, Object cause) {
    debugPrint('Playback error for ${track.id}: $cause');
    loading = false;
    playing = false;
    final details = cause.toString().toLowerCase();
    if (details.contains('403') ||
        details.contains('not a bot') ||
        details.contains('rate limit')) {
      error = 'This music source is blocking playback. Try another song.';
    } else if (cause is TimeoutException || details.contains('timeout')) {
      error = 'Music took too long to load. Check your connection and retry.';
    } else {
      error = 'Couldn\'t play "${track.title}". Tap play to retry.';
    }
    notifyListeners();
  }

  void _prefetchNext() {
    if (_index + 1 < _queue.length) _resolver.prefetch(_queue[_index + 1].id);
  }

  @override
  void dispose() {
    for (final s in _subs) {
      s.cancel();
    }
    player.dispose();
    super.dispose();
  }
}
