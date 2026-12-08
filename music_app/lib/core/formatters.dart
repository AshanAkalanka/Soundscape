/// Text / number helpers shared across the app.
class Fmt {
  Fmt._();

  static final _entityRe = RegExp(r'&(#x?[0-9a-fA-F]+|[a-zA-Z]+);');
  static const _named = {
    'amp': '&',
    'quot': '"',
    'apos': "'",
    'lt': '<',
    'gt': '>',
    'nbsp': ' ',
  };

  /// YouTube search snippets come HTML-escaped (e.g. `&#39;`, `&amp;`).
  static String unescape(String input) {
    if (!input.contains('&')) return input;
    return input.replaceAllMapped(_entityRe, (m) {
      final code = m.group(1)!;
      if (code.startsWith('#x') || code.startsWith('#X')) {
        final v = int.tryParse(code.substring(2), radix: 16);
        return v == null ? m.group(0)! : String.fromCharCode(v);
      }
      if (code.startsWith('#')) {
        final v = int.tryParse(code.substring(1));
        return v == null ? m.group(0)! : String.fromCharCode(v);
      }
      return _named[code.toLowerCase()] ?? m.group(0)!;
    });
  }

  static final _noiseRe = RegExp(
    r'\s*[\(\[\{][^\)\]\}]*(official|video|audio|lyric|lyrics|visuali[sz]er|hd|4k|mv|m/v|music video|clip|live performance)[^\)\]\}]*[\)\]\}]',
    caseSensitive: false,
  );
  static final _pipeRe = RegExp(r'\s*[|｜].*$');
  static final _channelNoiseRe = RegExp(
    r'(vevo|\s*-\s*topic|official|music|records|tv)$',
    caseSensitive: false,
  );

  static String _norm(String s) =>
      s.toLowerCase().replaceAll(RegExp(r'[^a-z0-9]'), '');

  /// Turns "The Weeknd - Blinding Lights (Official Video)" + "TheWeekndVEVO"
  /// into title "Blinding Lights" and artist "The Weeknd".
  static ({String title, String artist}) cleanTrack(
    String rawTitle,
    String rawArtist,
  ) {
    var title = unescape(rawTitle)
        .replaceAll(_noiseRe, '')
        .replaceAll(_pipeRe, '')
        .trim();
    var artist = unescape(rawArtist).trim();
    final channelCore = _norm(artist.replaceAll(_channelNoiseRe, ''));

    final dash = RegExp(r'\s+[-–—]\s+').firstMatch(title);
    if (dash != null) {
      final left = title.substring(0, dash.start).trim();
      final right = title.substring(dash.end).trim();
      final leftNorm = _norm(left);
      final looksLikeLabel = RegExp(
        r'vevo|topic|records|music|official|entertainment',
        caseSensitive: false,
      ).hasMatch(artist);
      final matches =
          channelCore.isNotEmpty &&
          (leftNorm.contains(channelCore) || channelCore.contains(leftNorm));
      if (right.isNotEmpty && (matches || looksLikeLabel)) {
        title = right;
        artist = left;
      }
    }

    artist = artist
        .replaceAll(RegExp(r'\s*-\s*Topic$', caseSensitive: false), '')
        .replaceAll(RegExp(r'VEVO$'), '')
        .trim();
    if (title.isEmpty) title = unescape(rawTitle);
    if (artist.isEmpty) artist = 'Unknown artist';
    return (title: title, artist: artist);
  }

  static String duration(Duration d) {
    final totalSeconds = d.inSeconds.abs();
    final h = totalSeconds ~/ 3600;
    final m = (totalSeconds % 3600) ~/ 60;
    final s = totalSeconds % 60;
    final ss = s.toString().padLeft(2, '0');
    if (h > 0) return '$h:${m.toString().padLeft(2, '0')}:$ss';
    return '$m:$ss';
  }

  static String durationMs(int ms) => duration(Duration(milliseconds: ms));

  static String totalLength(int ms) {
    final minutes = (ms / 60000).round();
    if (minutes < 60) return '$minutes minute${minutes == 1 ? '' : 's'}';
    final h = minutes ~/ 60;
    final m = minutes % 60;
    return '$h hr${h == 1 ? '' : 's'} $m min';
  }

  static String compact(num n) {
    if (n >= 1e9) return '${(n / 1e9).toStringAsFixed(1)}B';
    if (n >= 1e6) return '${(n / 1e6).toStringAsFixed(1)}M';
    if (n >= 1e3) return '${(n / 1e3).toStringAsFixed(1)}K';
    return n.toString();
  }

  static String initials(String name) {
    final parts = name
        .trim()
        .split(RegExp(r'\s+'))
        .where((p) => p.isNotEmpty)
        .toList();
    if (parts.isEmpty) return '?';
    if (parts.length == 1) return parts.first.substring(0, 1).toUpperCase();
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }

  static String greeting() {
    final h = DateTime.now().hour;
    if (h < 12) return 'Good Morning';
    if (h < 17) return 'Good Afternoon';
    return 'Good Evening';
  }
}

/// YouTube thumbnail helpers.
///
/// `hqdefault` / `sddefault` / `default` are 4:3 with black letterbox bars;
/// `mqdefault` and `maxresdefault` are clean 16:9.
class YtThumb {
  YtThumb._();

  static final _videoRe = RegExp(r'i\.ytimg\.com/vi(?:_webp)?/([\w-]{11})/');

  static String? videoIdFromUrl(String url) =>
      _videoRe.firstMatch(url)?.group(1);

  static String small(String videoId) =>
      'https://i.ytimg.com/vi/$videoId/mqdefault.jpg';
  static String large(String videoId) =>
      'https://i.ytimg.com/vi/$videoId/maxresdefault.jpg';
  static String fallback(String videoId) =>
      'https://i.ytimg.com/vi/$videoId/hqdefault.jpg';

  static bool isLetterboxed(String url) =>
      url.contains('hqdefault') ||
      url.contains('sddefault') ||
      url.endsWith('/default.jpg');
}
