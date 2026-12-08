import 'dart:async';
import 'dart:ui' as ui;

import 'package:cached_network_image/cached_network_image.dart';
import 'package:material_ui/material_ui.dart';

/// Colors extracted from a piece of artwork.
class ArtPalette {
  final Color primary;
  final Color secondary;
  final Color dark;

  const ArtPalette(this.primary, this.secondary, this.dark);

  static const fallback = ArtPalette(
    Color(0xFF1DB954),
    Color(0xFF116B34),
    Color(0xFF101A13),
  );

  /// Readable text color on top of [primary].
  bool get isLight => primary.computeLuminance() > 0.55;

  static ArtPalette lerp(ArtPalette a, ArtPalette b, double t) => ArtPalette(
    Color.lerp(a.primary, b.primary, t)!,
    Color.lerp(a.secondary, b.secondary, t)!,
    Color.lerp(a.dark, b.dark, t)!,
  );
}

/// Lightweight dominant-color extractor (no extra packages).
///
/// The image is decoded at 24×24, pixels are bucketed and the most
/// populous / most vibrant buckets are chosen. Results are memoised.
class PaletteService {
  PaletteService._();

  static final Map<String, ArtPalette> _cache = {};
  static final Map<String, Future<ArtPalette>> _inflight = {};

  static ArtPalette? cached(String url) => _cache[url];

  static Future<ArtPalette> of(String url) {
    if (url.isEmpty) return Future.value(ArtPalette.fallback);
    final hit = _cache[url];
    if (hit != null) return Future.value(hit);
    return _inflight[url] ??= _extract(url)
        .then((p) {
          _cache[url] = p;
          if (_cache.length > 200) _cache.remove(_cache.keys.first);
          return p;
        })
        .catchError((_) => ArtPalette.fallback)
        .whenComplete(() => _inflight.remove(url));
  }

  static Future<ArtPalette> _extract(String url) async {
    final provider = ResizeImage(
      CachedNetworkImageProvider(url),
      width: 24,
      height: 24,
    );
    final completer = Completer<ui.Image>();
    final stream = provider.resolve(ImageConfiguration.empty);
    late ImageStreamListener listener;
    listener = ImageStreamListener(
      (info, _) {
        if (!completer.isCompleted) completer.complete(info.image);
        stream.removeListener(listener);
      },
      onError: (e, _) {
        if (!completer.isCompleted) completer.completeError(e);
        stream.removeListener(listener);
      },
    );
    stream.addListener(listener);

    final image = await completer.future.timeout(const Duration(seconds: 10));
    final data = await image.toByteData(format: ui.ImageByteFormat.rawRgba);
    if (data == null) return ArtPalette.fallback;

    final buckets = <int, _Bucket>{};
    final bytes = data.buffer.asUint8List();
    for (var i = 0; i + 3 < bytes.length; i += 4) {
      final r = bytes[i], g = bytes[i + 1], b = bytes[i + 2], a = bytes[i + 3];
      if (a < 128) continue;
      final key = ((r >> 4) << 8) | ((g >> 4) << 4) | (b >> 4);
      (buckets[key] ??= _Bucket()).add(r, g, b);
    }
    if (buckets.isEmpty) return ArtPalette.fallback;

    final colors = buckets.values.toList();
    // Skip near-black / near-white (letterbox bars, blank backgrounds) when possible.
    final usable = colors.where((c) {
      final hsl = HSLColor.fromColor(c.color);
      return hsl.lightness > 0.12 && hsl.lightness < 0.92;
    }).toList();
    final pool = usable.isNotEmpty ? usable : colors;

    pool.sort((a, b) => b.count.compareTo(a.count));
    final dominant = pool.first.color;

    double vibrancy(_Bucket b) {
      final hsl = HSLColor.fromColor(b.color);
      final lightnessScore = 1 - (hsl.lightness - 0.5).abs() * 2;
      return hsl.saturation * 0.7 +
          lightnessScore * 0.3 +
          (b.count / 576) * 0.4;
    }

    final vibrantPool = [...pool]
      ..sort((a, b) => vibrancy(b).compareTo(vibrancy(a)));
    var vibrant = vibrantPool.first.color;
    if (_distance(vibrant, dominant) < 40 && vibrantPool.length > 1) {
      vibrant = vibrantPool[1].color;
    }

    final hsl = HSLColor.fromColor(dominant);
    final primary = hsl
        .withSaturation((hsl.saturation * 1.1).clamp(0.0, 1.0))
        .withLightness(hsl.lightness.clamp(0.22, 0.6))
        .toColor();
    final dark = hsl
        .withLightness((hsl.lightness * 0.35).clamp(0.05, 0.16))
        .toColor();
    final vHsl = HSLColor.fromColor(vibrant);
    final secondary = vHsl
        .withSaturation((vHsl.saturation * 1.15).clamp(0.0, 1.0))
        .withLightness(vHsl.lightness.clamp(0.3, 0.65))
        .toColor();

    return ArtPalette(primary, secondary, dark);
  }

  static double _distance(Color a, Color b) {
    final dr = (a.r - b.r) * 255,
        dg = (a.g - b.g) * 255,
        db = (a.b - b.b) * 255;
    return dr.abs() + dg.abs() + db.abs();
  }
}

class _Bucket {
  int count = 0, r = 0, g = 0, b = 0;
  void add(int rr, int gg, int bb) {
    count++;
    r += rr;
    g += gg;
    b += bb;
  }

  Color get color => Color.fromARGB(255, r ~/ count, g ~/ count, b ~/ count);
}
