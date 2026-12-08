import '../core/formatters.dart';

List<dynamic> _asList(dynamic v) {
  if (v is List) return v;
  if (v is Map && v['items'] is List) return v['items'] as List;
  return const [];
}

String _firstImage(dynamic images) {
  final list = _asList(images);
  for (final img in list) {
    if (img is Map && (img['url'] ?? '').toString().isNotEmpty) {
      return img['url'].toString();
    }
  }
  return '';
}

/// A playable song. Backed by a YouTube video id.
class Track {
  final String id;
  final String title;
  final String artist;
  final String? artistId;
  final String album;
  final String artworkUrl;
  final int durationMs;

  /// `_id` of the backing document (favorite or playlist entry), if any.
  final String? entryId;

  /// Optional AI explanation for why this track was recommended.
  final String? reason;

  const Track({
    required this.id,
    required this.title,
    required this.artist,
    this.artistId,
    this.album = 'Single',
    this.artworkUrl = '',
    this.durationMs = 0,
    this.entryId,
    this.reason,
  });

  /// Small, clean 16:9 thumbnail (fast to decode in lists).
  String get thumbSmall => id.length == 11 ? YtThumb.small(id) : artworkUrl;

  /// Best quality artwork for the player / detail headers.
  String get thumbLarge => id.length == 11 ? YtThumb.large(id) : artworkUrl;

  /// Parses every track shape the backend returns:
  ///  • YouTube-mapped track `{id, name, artists[], album{images[]}, duration_ms}`
  ///  • DB favorite / playlist entry `{_id, youtubeVideoId, title, artist, coverArt}`
  ///  • AI resolved track `{id, youtubeVideoId, title, artist, coverArt, reason}`
  factory Track.fromApi(Map<String, dynamic> json) {
    final videoId =
        (json['youtube_video_id'] ?? json['youtubeVideoId'] ?? json['id'] ?? '')
            .toString();
    final artists = _asList(json['artists']);
    final rawArtist = artists.isNotEmpty
        ? artists
              .whereType<Map>()
              .map((a) => (a['name'] ?? '').toString())
              .where((n) => n.isNotEmpty)
              .join(', ')
        : (json['artist'] ?? 'Unknown artist').toString();
    final artistId = artists.isNotEmpty && artists.first is Map
        ? artists.first['id']?.toString()
        : null;
    final rawTitle = (json['name'] ?? json['title'] ?? 'Untitled').toString();
    final cleaned = Fmt.cleanTrack(rawTitle, rawArtist);

    final albumField = json['album'];
    String albumName = 'Single';
    String art = '';
    if (albumField is Map) {
      albumName = (albumField['name'] ?? 'Single').toString();
      art = _firstImage(albumField['images']);
    } else if (albumField is String && albumField.isNotEmpty) {
      albumName = albumField;
    }
    if (art.isEmpty) art = (json['coverArt'] ?? '').toString();
    if (albumName == 'YouTube') albumName = 'Single';

    return Track(
      id: videoId,
      title: cleaned.title,
      artist: cleaned.artist,
      artistId: artistId ?? json['artistId']?.toString(),
      album: albumName,
      artworkUrl: art,
      durationMs: (json['duration_ms'] ?? json['durationMs'] ?? 0) is num
          ? ((json['duration_ms'] ?? json['durationMs'] ?? 0) as num).toInt()
          : 0,
      entryId: json['_id']?.toString(),
      reason: json['reason']?.toString(),
    );
  }

  factory Track.fromJson(Map<String, dynamic> json) => Track(
    id: (json['id'] ?? '').toString(),
    title: (json['title'] ?? 'Untitled').toString(),
    artist: (json['artist'] ?? 'Unknown artist').toString(),
    artistId: json['artistId'] as String?,
    album: (json['album'] as String?) ?? 'Single',
    artworkUrl: (json['artworkUrl'] as String?) ?? '',
    durationMs: (json['durationMs'] as num?)?.toInt() ?? 0,
    entryId: json['entryId'] as String?,
  );

  Map<String, dynamic> toJson() => {
    'id': id,
    'title': title,
    'artist': artist,
    'artistId': artistId,
    'album': album,
    'artworkUrl': artworkUrl,
    'durationMs': durationMs,
    if (entryId != null) 'entryId': entryId,
  };

  /// Body for POST /favorites and POST /playlists/:id/add-song.
  Map<String, dynamic> toPayload() => {
    'youtubeVideoId': id,
    'title': title,
    'artist': artist,
    'album': album,
    'coverArt': artworkUrl.isNotEmpty ? artworkUrl : thumbSmall,
    'durationMs': durationMs,
  };

  @override
  bool operator ==(Object other) => other is Track && other.id == id;

  @override
  int get hashCode => id.hashCode;
}

/// A YouTube playlist presented as an album.
class Album {
  final String id;
  final String title;
  final String artist;
  final String? artistId;
  final String artworkUrl;
  final String releaseDate;
  final int totalTracks;
  final List<Track> tracks;

  const Album({
    required this.id,
    required this.title,
    required this.artist,
    this.artistId,
    this.artworkUrl = '',
    this.releaseDate = '',
    this.totalTracks = 0,
    this.tracks = const [],
  });

  String get year => releaseDate.length >= 4 ? releaseDate.substring(0, 4) : '';

  factory Album.fromApi(Map<String, dynamic> json) {
    final artists = _asList(json['artists']);
    final first = artists.isNotEmpty && artists.first is Map
        ? artists.first as Map
        : null;
    final tracks = _asList(json['tracks'])
        .whereType<Map>()
        .map((t) => Track.fromApi(Map<String, dynamic>.from(t)))
        .where((t) => t.id.isNotEmpty)
        .toList();
    return Album(
      id: (json['id'] ?? '').toString(),
      title: Fmt.unescape(
        (json['name'] ?? json['title'] ?? 'Untitled').toString(),
      ),
      artist: Fmt.unescape(
        (first?['name'] ?? json['artist'] ?? 'Various artists').toString(),
      ),
      artistId: first?['id']?.toString(),
      artworkUrl: _firstImage(json['images']).isNotEmpty
          ? _firstImage(json['images'])
          : (json['coverArt'] ?? '').toString(),
      releaseDate: (json['release_date'] ?? '').toString(),
      totalTracks: (json['total_tracks'] as num?)?.toInt() ?? tracks.length,
      tracks: tracks,
    );
  }
}

/// A YouTube channel presented as an artist.
class Artist {
  final String id;
  final String name;
  final String imageUrl;
  final int followers;

  const Artist({
    required this.id,
    required this.name,
    this.imageUrl = '',
    this.followers = 0,
  });

  factory Artist.fromApi(Map<String, dynamic> json) {
    final followers = json['followers'];
    return Artist(
      id: (json['id'] ?? '').toString(),
      name: Fmt.unescape((json['name'] ?? 'Unknown artist').toString())
          .replaceAll(RegExp(r'\s*-\s*Topic$', caseSensitive: false), '')
          .replaceAll(RegExp(r'VEVO$'), ''),
      imageUrl: _firstImage(json['images']),
      followers: followers is Map
          ? (followers['total'] as num?)?.toInt() ?? 0
          : (followers as num?)?.toInt() ?? 0,
    );
  }
}

/// A user-created playlist stored in MongoDB.
class Playlist {
  final String id;
  final String name;
  final String description;
  final bool isPublic;
  final List<Track> tracks;
  final DateTime? createdAt;

  const Playlist({
    required this.id,
    required this.name,
    this.description = '',
    this.isPublic = false,
    this.tracks = const [],
    this.createdAt,
  });

  int get totalMs => tracks.fold(0, (sum, t) => sum + t.durationMs);

  List<String> get coverUrls =>
      tracks.take(4).map((t) => t.thumbSmall).toList();

  factory Playlist.fromApi(Map<String, dynamic> json) => Playlist(
    id: (json['_id'] ?? json['id'] ?? '').toString(),
    name: (json['name'] ?? 'Untitled playlist').toString(),
    description: (json['description'] ?? '').toString(),
    isPublic: json['isPublic'] == true,
    tracks: _asList(json['tracks'])
        .whereType<Map>()
        .map((t) => Track.fromApi(Map<String, dynamic>.from(t)))
        .toList(),
    createdAt: DateTime.tryParse((json['createdAt'] ?? '').toString()),
  );

  factory Playlist.fromJson(Map<String, dynamic> json) => Playlist(
    id: (json['id'] ?? json['_id'] ?? '').toString(),
    name: (json['name'] ?? 'Untitled playlist').toString(),
    description: (json['description'] ?? '').toString(),
    isPublic: json['isPublic'] == true,
    tracks: _asList(json['tracks'])
        .whereType<Map>()
        .map((t) => Track.fromJson(Map<String, dynamic>.from(t)))
        .toList(),
    createdAt: DateTime.tryParse((json['createdAt'] ?? '').toString()),
  );

  Map<String, dynamic> toJson() => {
    'id': id,
    'name': name,
    'description': description,
    'isPublic': isPublic,
    'tracks': tracks.map((t) => t.toJson()).toList(),
    if (createdAt != null) 'createdAt': createdAt!.toIso8601String(),
  };

  Playlist copyWith({String? name, String? description, List<Track>? tracks}) =>
      Playlist(
        id: id,
        name: name ?? this.name,
        description: description ?? this.description,
        isPublic: isPublic,
        tracks: tracks ?? this.tracks,
        createdAt: createdAt,
      );
}

class AppUser {
  final String id;
  final String name;
  final String email;
  final String profileImage;
  final List<String> favoriteGenres;

  const AppUser({
    required this.id,
    required this.name,
    required this.email,
    this.profileImage = '',
    this.favoriteGenres = const [],
  });

  factory AppUser.fromApi(Map<String, dynamic> json) => AppUser(
    id: (json['_id'] ?? json['id'] ?? '').toString(),
    name: (json['name'] ?? '').toString(),
    email: (json['email'] ?? '').toString(),
    profileImage: (json['profileImage'] ?? '').toString(),
    favoriteGenres: _asList(json['favoriteGenres'])
        .map((e) => e.toString())
        .toList(),
  );

  Map<String, dynamic> toJson() => {
    '_id': id,
    'name': name,
    'email': email,
    'profileImage': profileImage,
    'favoriteGenres': favoriteGenres,
  };

  AppUser copyWith({
    String? name,
    String? profileImage,
    List<String>? favoriteGenres,
  }) => AppUser(
    id: id,
    name: name ?? this.name,
    email: email,
    profileImage: profileImage ?? this.profileImage,
    favoriteGenres: favoriteGenres ?? this.favoriteGenres,
  );
}

class ChatMessage {
  final bool fromUser;
  final String text;
  final List<Track> tracks;
  final DateTime time;

  ChatMessage({
    required this.fromUser,
    required this.text,
    this.tracks = const [],
    DateTime? time,
  }) : time = time ?? DateTime.now();
}

/// Search results envelope.
class SearchResults {
  final List<Track> tracks;
  final List<Artist> artists;
  final List<Album> albums;

  const SearchResults({
    this.tracks = const [],
    this.artists = const [],
    this.albums = const [],
  });

  bool get isEmpty => tracks.isEmpty && artists.isEmpty && albums.isEmpty;

  factory SearchResults.fromApi(Map<String, dynamic> json) => SearchResults(
    tracks: _asList(json['tracks'])
        .whereType<Map>()
        .map((t) => Track.fromApi(Map<String, dynamic>.from(t)))
        .where((t) => t.id.isNotEmpty)
        .toList(),
    artists: _asList(json['artists'])
        .whereType<Map>()
        .map((a) => Artist.fromApi(Map<String, dynamic>.from(a)))
        .where((a) => a.id.isNotEmpty)
        .toList(),
    albums: _asList(json['albums'])
        .whereType<Map>()
        .map((a) => Album.fromApi(Map<String, dynamic>.from(a)))
        .where((a) => a.id.isNotEmpty)
        .toList(),
  );
}
