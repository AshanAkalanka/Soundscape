import 'dart:async';
import 'dart:convert';

import 'package:http/http.dart' as http;
import 'package:shared_preferences/shared_preferences.dart';

import '../core/config.dart';
import 'fallback_music.dart';
import 'models.dart';

class ApiException implements Exception {
  final String message;
  final int? statusCode;
  ApiException(this.message, [this.statusCode]);

  bool get isUnauthorized => statusCode == 401;
  bool get isQuota => statusCode == 429;

  @override
  String toString() => message;
}

class _CacheEntry {
  final dynamic data;
  final DateTime at;
  _CacheEntry(this.data, this.at);
}

/// Thin HTTP layer + every backend endpoint.
///
/// Music GET responses are cached in memory and on disk for [_ttl]. Cached
/// data is returned instantly; this keeps screens snappy and protects the
/// backend's YouTube quota.
class ApiClient {
  ApiClient(this._prefs);

  final SharedPreferences _prefs;
  final http.Client _http = http.Client();
  final Map<String, _CacheEntry> _memCache = {};
  final Map<String, Future<dynamic>> _inflight = {};

  static const _ttl = Duration(hours: 1);
  static const _diskPrefix = 'cache::';
  static const _timeout = Duration(seconds: 12);
  static const _aiTimeout = Duration(seconds: 90);

  String? token;

  /// Called whenever the server reports the token is invalid.
  void Function()? onUnauthorized;

  Uri _uri(String path, [Map<String, String>? query, String? overrideBase]) {
    final base = overrideBase ?? AppConfig.baseUrl;
    return Uri.parse('$base$path').replace(queryParameters: query);
  }

  String? _fallbackBaseUrl(String currentBase) {
    if (currentBase.contains('10.0.2.2')) {
      return currentBase.replaceFirst('10.0.2.2', '127.0.0.1');
    }
    if (currentBase.contains('127.0.0.1')) {
      return currentBase.replaceFirst('127.0.0.1', '10.0.2.2');
    }
    if (currentBase.contains('localhost')) {
      return currentBase.replaceFirst('localhost', '10.0.2.2');
    }
    return null;
  }

  Map<String, String> get _headers => {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    if (token != null) 'Authorization': 'Bearer $token',
  };

  dynamic _decode(http.Response res) {
    dynamic body;
    try {
      body = res.body.isEmpty ? null : jsonDecode(res.body);
    } catch (_) {
      body = null;
    }
    if (res.statusCode >= 200 && res.statusCode < 300) return body;

    final message = body is Map && body['message'] != null
        ? body['message'].toString()
        : 'Request failed (${res.statusCode})';
    if (res.statusCode == 401 && token != null) onUnauthorized?.call();
    throw ApiException(message, res.statusCode);
  }

  Future<dynamic> _sendWithFallback(
    Future<http.Response> Function(String baseUrl) requestBuilder,
    Duration timeout,
  ) async {
    final primaryBase = AppConfig.baseUrl;
    try {
      final res = await requestBuilder(primaryBase).timeout(timeout);
      return _decode(res);
    } on ApiException {
      rethrow;
    } catch (_) {
      final altBase = _fallbackBaseUrl(primaryBase);
      if (altBase != null) {
        try {
          final res = await requestBuilder(altBase).timeout(timeout);
          return _decode(res);
        } on ApiException {
          rethrow;
        } catch (_) {}
      }
      throw ApiException(
        'Can\'t reach the server. Check your connection or server URL.',
      );
    }
  }

  Future<dynamic> get(String path, {Map<String, String>? query}) =>
      _sendWithFallback(
        (base) => _http.get(_uri(path, query, base), headers: _headers),
        _timeout,
      );

  Future<dynamic> post(String path, [Object? body, Duration? timeout]) =>
      _sendWithFallback(
        (base) => _http.post(
          _uri(path, null, base),
          headers: _headers,
          body: jsonEncode(body ?? {}),
        ),
        timeout ?? _timeout,
      );

  Future<dynamic> put(String path, [Object? body]) => _sendWithFallback(
    (base) => _http.put(
      _uri(path, null, base),
      headers: _headers,
      body: jsonEncode(body ?? {}),
    ),
    _timeout,
  );

  Future<dynamic> delete(String path) => _sendWithFallback(
    (base) => _http.delete(_uri(path, null, base), headers: _headers),
    _timeout,
  );

  /// Cached GET with in-flight de-duplication.
  Future<dynamic> cachedGet(
    String path, {
    Map<String, String>? query,
    bool force = false,
  }) {
    final key = _uri(path, query).toString();
    if (!force) {
      final mem = _memCache[key];
      if (mem != null && DateTime.now().difference(mem.at) < _ttl) {
        return Future.value(mem.data);
      }
      final disk = _prefs.getString('$_diskPrefix$key');
      if (disk != null) {
        try {
          final decoded = jsonDecode(disk) as Map<String, dynamic>;
          final at = DateTime.fromMillisecondsSinceEpoch(decoded['at'] as int);
          if (DateTime.now().difference(at) < _ttl) {
            _memCache[key] = _CacheEntry(decoded['data'], at);
            return Future.value(decoded['data']);
          }
        } catch (_) {}
      }
    }
    return _inflight[key] ??= get(path, query: query)
        .then((data) {
          final now = DateTime.now();
          _memCache[key] = _CacheEntry(data, now);
          _prefs.setString(
            '$_diskPrefix$key',
            jsonEncode({'at': now.millisecondsSinceEpoch, 'data': data}),
          );
          return data;
        })
        .whenComplete(() => _inflight.remove(key));
  }

  Future<void> clearCache() async {
    _memCache.clear();
    for (final k
        in _prefs.getKeys().where((k) => k.startsWith(_diskPrefix)).toList()) {
      await _prefs.remove(k);
    }
  }

  // ───────────────────────── Auth ─────────────────────────

  Future<Map<String, dynamic>> login(String email, String password) async =>
      Map<String, dynamic>.from(
        await post('/auth/login', {'email': email, 'password': password}),
      );

  Future<Map<String, dynamic>> register(
    String name,
    String email,
    String password,
  ) async => Map<String, dynamic>.from(
    await post('/auth/register', {
      'name': name,
      'email': email,
      'password': password,
    }),
  );

  Future<AppUser> profile() async =>
      AppUser.fromApi(Map<String, dynamic>.from(await get('/auth/profile')));

  Future<Map<String, dynamic>> updateProfile({
    String? name,
    List<String>? favoriteGenres,
    String? profileImage,
  }) async {
    final body = <String, dynamic>{};
    if (name != null) body['name'] = name;
    if (favoriteGenres != null) body['favoriteGenres'] = favoriteGenres;
    if (profileImage != null) body['profileImage'] = profileImage;
    return Map<String, dynamic>.from(await put('/auth/profile', body));
  }

  Future<void> changePassword(String oldPassword, String newPassword) => put(
    '/auth/change-password',
    {'oldPassword': oldPassword, 'newPassword': newPassword},
  );

  Future<void> deleteAccount() => delete('/auth/delete-account');

  Future<List<Track>> history() async {
    final data = await get('/auth/history');
    return (data as List)
        .whereType<Map>()
        .map((e) => Track.fromApi(Map<String, dynamic>.from(e)))
        .toList();
  }

  Future<void> addHistory(Track t) => post('/auth/history', t.toPayload());

  Future<void> clearHistory() => delete('/auth/history');

  // ───────────────────────── Music ─────────────────────────

  Future<SearchResults> search(
    String q, {
    String type = 'track',
    int limit = 20,
  }) async {
    try {
      final data = await cachedGet(
        '/music/search',
        query: {'q': q, 'type': type, 'limit': '$limit'},
      );
      final res = SearchResults.fromApi(Map<String, dynamic>.from(data));
      if (res.tracks.isNotEmpty) return res;
    } catch (_) {}
    final queryLower = q.trim().toLowerCase();
    final matched = FallbackMusic.allUnique
        .where(
          (t) =>
              t.title.toLowerCase().contains(queryLower) ||
              t.artist.toLowerCase().contains(queryLower),
        )
        .toList();
    return SearchResults(
      tracks: (matched.isNotEmpty ? matched : FallbackMusic.forQuery(q, limit: limit))
          .take(limit)
          .toList(),
    );
  }

  Future<List<String>> suggest(String q) async {
    final query = q.trim();
    if (query.isEmpty) return const [];
    try {
      final data = await get('/music/suggest', query: {'q': query});
      if (data is Map && data['suggestions'] is List) {
        return (data['suggestions'] as List).map((e) => e.toString()).toList();
      }
    } catch (_) {}
    return const [];
  }

  Future<List<Track>> catalog({bool force = false}) async {
    try {
      final data = await cachedGet('/music/catalog', force: force);
      final tracks = SearchResults.fromApi(Map<String, dynamic>.from(data)).tracks;
      if (tracks.isNotEmpty) return tracks;
    } catch (_) {}
    return FallbackMusic.popularHits;
  }

  Future<List<Track>> popularMusic({
    int limit = 100,
    bool force = false,
  }) async {
    try {
      final data = await cachedGet(
        '/music/popular',
        query: {'limit': '$limit'},
        force: force,
      );
      final tracks = SearchResults.fromApi(Map<String, dynamic>.from(data)).tracks;
      if (tracks.isNotEmpty) return tracks;
    } catch (_) {}
    return FallbackMusic.allUnique.take(limit).toList();
  }

  Future<List<Album>> newReleases({int limit = 20, bool force = false}) async {
    try {
      final data = await cachedGet(
        '/music/new-releases',
        query: {'limit': '$limit'},
        force: force,
      );
      final albums = SearchResults.fromApi(Map<String, dynamic>.from(data)).albums;
      if (albums.isNotEmpty) return albums;
    } catch (_) {}
    return FallbackMusic.newReleases(limit: limit);
  }

  Future<List<Track>> recommendations(
    String genres, {
    int limit = 20,
    bool force = false,
  }) async {
    try {
      final data = await cachedGet(
        '/music/recommendations',
        query: {'genres': genres, 'limit': '$limit'},
        force: force,
      );
      final tracks = SearchResults.fromApi(Map<String, dynamic>.from(data)).tracks;
      if (tracks.isNotEmpty) return tracks;
    } catch (_) {}
    return FallbackMusic.forQuery(genres, limit: limit);
  }

  Future<Track> track(String id) async => Track.fromApi(
    Map<String, dynamic>.from(await cachedGet('/music/track/$id')),
  );

  Future<Artist> artist(String id) async => Artist.fromApi(
    Map<String, dynamic>.from(await cachedGet('/music/artist/$id')),
  );

  Future<Album> album(String id) async => Album.fromApi(
    Map<String, dynamic>.from(await cachedGet('/music/album/$id')),
  );

  // ───────────────────────── Favorites ─────────────────────────

  Future<List<Track>> favorites() async {
    final data = await get('/favorites');
    return (data as List)
        .whereType<Map>()
        .map((e) => Track.fromApi(Map<String, dynamic>.from(e)))
        .toList();
  }

  Future<Track> addFavorite(Track t) async => Track.fromApi(
    Map<String, dynamic>.from(await post('/favorites', t.toPayload())),
  );

  Future<void> removeFavorite(String favoriteId) =>
      delete('/favorites/$favoriteId');

  // ───────────────────────── Playlists ─────────────────────────

  Future<List<Playlist>> playlists() async {
    final data = await get('/playlists');
    return (data as List)
        .whereType<Map>()
        .map((e) => Playlist.fromApi(Map<String, dynamic>.from(e)))
        .toList();
  }

  Future<Playlist> playlist(String id) async =>
      Playlist.fromApi(Map<String, dynamic>.from(await get('/playlists/$id')));

  Future<Playlist> createPlaylist(
    String name, {
    String description = '',
  }) async => Playlist.fromApi(
    Map<String, dynamic>.from(
      await post('/playlists', {'name': name, 'description': description}),
    ),
  );

  Future<Playlist> updatePlaylist(
    String id, {
    String? name,
    String? description,
  }) async {
    final body = <String, dynamic>{};
    if (name != null) body['name'] = name;
    if (description != null) body['description'] = description;
    return Playlist.fromApi(
      Map<String, dynamic>.from(await put('/playlists/$id', body)),
    );
  }

  Future<void> deletePlaylist(String id) => delete('/playlists/$id');

  Future<Playlist> addToPlaylist(String id, Track t) async => Playlist.fromApi(
    Map<String, dynamic>.from(
      await post('/playlists/$id/add-song', t.toPayload()),
    ),
  );

  Future<Playlist> removeFromPlaylist(String id, String entryId) async =>
      Playlist.fromApi(
        Map<String, dynamic>.from(
          await delete('/playlists/$id/remove-song/$entryId'),
        ),
      );

  // ───────────────────────── AI ─────────────────────────

  Future<ChatMessage> chat(String message) async {
    final data = Map<String, dynamic>.from(
      await post('/ai/chat', {'message': message}, _aiTimeout),
    );
    final tracks = (data['tracks'] as List? ?? [])
        .whereType<Map>()
        .map((e) => Track.fromApi(Map<String, dynamic>.from(e)))
        .toList();
    return ChatMessage(
      fromUser: false,
      text: (data['response'] ?? '').toString(),
      tracks: tracks,
    );
  }

  Future<List<Track>> aiRecommend(String prompt) async {
    final data = await post('/ai/recommend', {'prompt': prompt}, _aiTimeout);
    return (data as List)
        .whereType<Map>()
        .map((e) => Track.fromApi(Map<String, dynamic>.from(e)))
        .toList();
  }

  Future<({String name, List<Track> tracks})> aiPlaylist(String mood) async {
    final data = Map<String, dynamic>.from(
      await post('/ai/generate-playlist', {'mood': mood}, _aiTimeout),
    );
    return (
      name: (data['playlistName'] ?? '$mood Vibes').toString(),
      tracks: (data['tracks'] as List? ?? [])
          .whereType<Map>()
          .map((e) => Track.fromApi(Map<String, dynamic>.from(e)))
          .toList(),
    );
  }

  Future<String> detectMood(String text) async {
    final data = Map<String, dynamic>.from(
      await post('/ai/mood', {'text': text}, _aiTimeout),
    );
    return (data['mood'] ?? '').toString();
  }
}
