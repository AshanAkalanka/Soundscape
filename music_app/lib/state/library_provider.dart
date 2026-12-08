import 'dart:convert';

import 'package:flutter/foundation.dart';
import 'package:shared_preferences/shared_preferences.dart';

import '../data/api_client.dart';
import '../data/models.dart';

/// Favorites, playlists, recently played and recent searches.
class LibraryProvider extends ChangeNotifier {
  LibraryProvider(this._api, this._prefs) {
    _loadLocal();
  }

  final ApiClient _api;
  final SharedPreferences _prefs;

  static const _recentKey = 'recently_played';
  static const _searchKey = 'recent_searches';
  static const _favoritesKey = 'user_favorites';
  static const _playlistsKey = 'user_playlists';

  List<Track> favorites = [];
  List<Playlist> playlists = [];
  List<Track> recentlyPlayed = [];
  List<String> recentSearches = [];

  /// videoId → favorite document id.
  final Map<String, String> _favoriteIds = {};
  final Set<String> _pendingFavorites = {};
  int _sessionVersion = 0;
  Future<void>? _refreshInFlight;

  bool loaded = false;
  bool loading = false;
  String? error;

  bool isFavorite(String videoId) =>
      _favoriteIds.containsKey(videoId) || _pendingFavorites.contains(videoId);

  void _loadLocal() {
    try {
      final rawRecent = _prefs.getString(_recentKey);
      if (rawRecent != null) {
        recentlyPlayed = (jsonDecode(rawRecent) as List)
            .map((e) => Track.fromJson(Map<String, dynamic>.from(e)))
            .toList();
      }
      final rawFavs = _prefs.getString(_favoritesKey);
      if (rawFavs != null) {
        favorites = (jsonDecode(rawFavs) as List)
            .map((e) => Track.fromJson(Map<String, dynamic>.from(e)))
            .toList();
        _favoriteIds
          ..clear()
          ..addEntries(
            favorites
                .where((t) => t.entryId != null)
                .map((t) => MapEntry(t.id, t.entryId!)),
          );
      }
      final rawPlaylists = _prefs.getString(_playlistsKey);
      if (rawPlaylists != null) {
        playlists = (jsonDecode(rawPlaylists) as List)
            .map((e) => Playlist.fromJson(Map<String, dynamic>.from(e)))
            .toList();
      }
      recentSearches = _prefs.getStringList(_searchKey) ?? [];
    } catch (_) {}
  }

  void _persistLibrary() {
    try {
      _prefs.setString(
        _favoritesKey,
        jsonEncode(favorites.map((t) => t.toJson()).toList()),
      );
      _prefs.setString(
        _playlistsKey,
        jsonEncode(playlists.map((p) => p.toJson()).toList()),
      );
    } catch (_) {}
  }

  Future<void> refresh() {
    if (_api.token == null) return Future.value();
    return _refreshInFlight ??= _doRefresh().whenComplete(() {
      _refreshInFlight = null;
    });
  }

  Future<void> _doRefresh() async {
    final version = _sessionVersion;
    loading = true;
    error = null;
    notifyListeners();
    try {
      String? fetchError;
      List<Track>? fetchedFavs;
      List<Playlist>? fetchedPlaylists;
      List<Track>? fetchedHistory;

      await Future.wait([
        () async {
          try {
            fetchedFavs = await _api.favorites();
          } catch (e) {
            fetchError ??= e.toString();
          }
        }(),
        () async {
          try {
            fetchedPlaylists = await _api.playlists();
          } catch (e) {
            fetchError ??= e.toString();
          }
        }(),
        () async {
          try {
            fetchedHistory = await _api.history();
          } catch (_) {}
        }(),
      ]);

      if (version != _sessionVersion) return;

      if (fetchedFavs != null) {
        favorites = fetchedFavs!;
        _favoriteIds
          ..clear()
          ..addEntries(
            favorites
                .where((t) => t.entryId != null)
                .map((t) => MapEntry(t.id, t.entryId!)),
          );
      }
      if (fetchedPlaylists != null) {
        playlists = fetchedPlaylists!;
      }
      if (fetchedHistory != null && fetchedHistory!.isNotEmpty) {
        final merged = <Track>[...fetchedHistory!];
        for (final local in recentlyPlayed) {
          if (!merged.any((t) => t.id == local.id)) {
            merged.add(local);
          }
        }
        recentlyPlayed = merged.take(40).toList();
        _prefs.setString(
          _recentKey,
          jsonEncode(recentlyPlayed.map((t) => t.toJson()).toList()),
        );
      }

      if (fetchedFavs != null || fetchedPlaylists != null) {
        loaded = true;
        _persistLibrary();
      } else if (fetchError != null) {
        error = fetchError;
      }
    } catch (e) {
      if (version == _sessionVersion) error = e.toString();
    } finally {
      if (version == _sessionVersion) {
        loading = false;
        notifyListeners();
      }
    }
  }

  void clear() {
    _sessionVersion++;
    favorites = [];
    playlists = [];
    recentlyPlayed = [];
    _favoriteIds.clear();
    _pendingFavorites.clear();
    _prefs.remove(_favoritesKey);
    _prefs.remove(_playlistsKey);
    _prefs.remove(_recentKey);
    loaded = false;
    loading = false;
    error = null;
    notifyListeners();
  }

  /// Optimistic toggle: UI flips immediately, rolls back on failure.
  /// Returns the new favorite state.
  Future<bool> toggleFavorite(Track track) async {
    final version = _sessionVersion;
    final existingId = _favoriteIds[track.id];
    if (existingId != null) {
      final removed = favorites.where((t) => t.id == track.id).toList();
      _favoriteIds.remove(track.id);
      favorites.removeWhere((t) => t.id == track.id);
      _persistLibrary();
      notifyListeners();
      try {
        await _api.removeFavorite(existingId);
        return false;
      } catch (e) {
        if (version != _sessionVersion) rethrow;
        _favoriteIds[track.id] = existingId;
        favorites.insertAll(0, removed);
        _persistLibrary();
        notifyListeners();
        rethrow;
      }
    } else {
      _pendingFavorites.add(track.id);
      notifyListeners();
      try {
        final saved = await _api.addFavorite(track);
        if (version != _sessionVersion) return false;
        if (saved.entryId != null) _favoriteIds[track.id] = saved.entryId!;
        favorites.insert(0, saved);
        _persistLibrary();
        return true;
      } on ApiException catch (e) {
        if (version != _sessionVersion) rethrow;
        // Already favorited on the server → resync.
        if (e.statusCode == 400) {
          await refresh();
          return true;
        }
        rethrow;
      } finally {
        if (version == _sessionVersion) {
          _pendingFavorites.remove(track.id);
          notifyListeners();
        }
      }
    }
  }

  // ───────────── Playlists ─────────────

  Future<Playlist> createPlaylist(
    String name, {
    String description = '',
  }) async {
    final version = _sessionVersion;
    final p = await _api.createPlaylist(name, description: description);
    if (version == _sessionVersion) {
      playlists.insert(0, p);
      _persistLibrary();
      notifyListeners();
    }
    return p;
  }

  Future<void> addToPlaylist(String playlistId, Track track) async {
    final version = _sessionVersion;
    final updated = await _api.addToPlaylist(playlistId, track);
    if (version == _sessionVersion) _replace(updated);
  }

  Future<Playlist> removeFromPlaylist(String playlistId, Track track) async {
    if (track.entryId == null) throw ApiException('Missing playlist entry id');
    final version = _sessionVersion;
    final updated = await _api.removeFromPlaylist(playlistId, track.entryId!);
    if (version == _sessionVersion) _replace(updated);
    return updated;
  }

  Future<Playlist> updatePlaylist(
    String id, {
    String? name,
    String? description,
  }) async {
    final version = _sessionVersion;
    final updated = await _api.updatePlaylist(
      id,
      name: name,
      description: description,
    );
    if (version == _sessionVersion) _replace(updated);
    return updated;
  }

  Future<void> deletePlaylist(String id) async {
    final version = _sessionVersion;
    await _api.deletePlaylist(id);
    if (version != _sessionVersion) return;
    playlists.removeWhere((p) => p.id == id);
    _persistLibrary();
    notifyListeners();
  }

  Future<Playlist> fetchPlaylist(String id) async {
    final version = _sessionVersion;
    final p = await _api.playlist(id);
    if (version == _sessionVersion) _replace(p);
    return p;
  }

  Playlist? playlistById(String id) {
    for (final p in playlists) {
      if (p.id == id) return p;
    }
    return null;
  }

  void _replace(Playlist updated) {
    final i = playlists.indexWhere((p) => p.id == updated.id);
    if (i >= 0) {
      playlists[i] = updated;
    } else {
      playlists.insert(0, updated);
    }
    _persistLibrary();
    notifyListeners();
  }

  // ───────────── Local & Synced history ─────────────

  void addRecentlyPlayed(Track track) {
    recentlyPlayed.removeWhere((t) => t.id == track.id);
    recentlyPlayed.insert(0, track);
    if (recentlyPlayed.length > 40) {
      recentlyPlayed = recentlyPlayed.sublist(0, 40);
    }
    _prefs.setString(
      _recentKey,
      jsonEncode(recentlyPlayed.map((t) => t.toJson()).toList()),
    );
    if (_api.token != null) {
      _api.addHistory(track).ignore();
    }
    notifyListeners();
  }

  void clearRecentlyPlayed() {
    recentlyPlayed = [];
    _prefs.remove(_recentKey);
    if (_api.token != null) {
      _api.clearHistory().ignore();
    }
    notifyListeners();
  }

  void addRecentSearch(String q) {
    final query = q.trim();
    if (query.isEmpty) return;
    recentSearches.removeWhere((s) => s.toLowerCase() == query.toLowerCase());
    recentSearches.insert(0, query);
    if (recentSearches.length > 12) {
      recentSearches = recentSearches.sublist(0, 12);
    }
    _prefs.setStringList(_searchKey, recentSearches);
    notifyListeners();
  }

  void removeRecentSearch(String q) {
    recentSearches.remove(q);
    _prefs.setStringList(_searchKey, recentSearches);
    notifyListeners();
  }

  void clearRecentSearches() {
    recentSearches = [];
    _prefs.remove(_searchKey);
    notifyListeners();
  }
}
