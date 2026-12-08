import 'package:flutter/foundation.dart';
import 'package:shared_preferences/shared_preferences.dart';

/// Resolves the backend base URL.
///
/// Priority:
///  1. A URL saved in-app (Server settings on the login / profile screens)
///  2. `--dart-define=API_BASE_URL=http://192.168.1.10:5000/api`
///  3. Platform default (Android emulator uses 10.0.2.2 to reach the host).
class AppConfig {
  AppConfig._();

  static const _prefsKey = 'api_base_url';
  static const _defineUrl = String.fromEnvironment('API_BASE_URL');

  static String _baseUrl = defaultBaseUrl;

  static String get baseUrl => _baseUrl;

  static String get defaultBaseUrl {
    if (_defineUrl.isNotEmpty) return _defineUrl;
    if (!kIsWeb && defaultTargetPlatform == TargetPlatform.android) {
      return 'http://10.0.2.2:5000/api';
    }
    return 'http://127.0.0.1:5000/api';
  }

  static Future<void> load(SharedPreferences prefs) async {
    final saved = prefs.getString(_prefsKey);
    _baseUrl = (saved != null && saved.trim().isNotEmpty)
        ? saved
        : defaultBaseUrl;
  }

  static Future<void> save(SharedPreferences prefs, String url) async {
    var clean = url.trim();
    while (clean.endsWith('/')) {
      clean = clean.substring(0, clean.length - 1);
    }
    if (clean.isEmpty) {
      await prefs.remove(_prefsKey);
      _baseUrl = defaultBaseUrl;
      return;
    }
    if (!clean.startsWith('http')) clean = 'http://$clean';
    await prefs.setString(_prefsKey, clean);
    _baseUrl = clean;
  }
}
