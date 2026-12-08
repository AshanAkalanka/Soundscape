import 'package:flutter/foundation.dart';
import 'package:shared_preferences/shared_preferences.dart';

class SettingsProvider extends ChangeNotifier {
  SettingsProvider(this._prefs) {
    _load();
  }

  final SharedPreferences _prefs;

  static const _keyGapless = 'setting_gapless';
  static const _keyCrossfade = 'setting_crossfade';
  static const _keyAutoplay = 'setting_autoplay';
  static const _keyAudioQuality = 'setting_audio_quality';
  static const _keyVideoQuality = 'setting_video_quality';
  static const _keyDefaultPlayMode = 'setting_default_play_mode';
  static const _keyReduceAnimations = 'setting_reduce_animations';

  bool _gaplessPlayback = true;
  int _crossfadeSeconds = 0;
  bool _autoplay = true;
  String _audioQuality = 'High';
  String _videoQuality = 'Auto';
  String _defaultPlayMode = 'Audio Only';
  bool _reduceAnimations = false;

  bool get gaplessPlayback => _gaplessPlayback;
  int get crossfadeSeconds => _crossfadeSeconds;
  bool get autoplay => _autoplay;
  String get audioQuality => _audioQuality;
  String get videoQuality => _videoQuality;
  String get defaultPlayMode => _defaultPlayMode;
  bool get reduceAnimations => _reduceAnimations;

  void _load() {
    _gaplessPlayback = _prefs.getBool(_keyGapless) ?? true;
    _crossfadeSeconds = _prefs.getInt(_keyCrossfade) ?? 0;
    _autoplay = _prefs.getBool(_keyAutoplay) ?? true;
    _audioQuality = _prefs.getString(_keyAudioQuality) ?? 'High';
    _videoQuality = _prefs.getString(_keyVideoQuality) ?? 'Auto';
    _defaultPlayMode = _prefs.getString(_keyDefaultPlayMode) ?? 'Audio Only';
    _reduceAnimations = _prefs.getBool(_keyReduceAnimations) ?? false;
  }

  Future<void> setGaplessPlayback(bool val) async {
    _gaplessPlayback = val;
    await _prefs.setBool(_keyGapless, val);
    notifyListeners();
  }

  Future<void> setCrossfadeSeconds(int seconds) async {
    _crossfadeSeconds = seconds;
    await _prefs.setInt(_keyCrossfade, seconds);
    notifyListeners();
  }

  Future<void> setAutoplay(bool val) async {
    _autoplay = val;
    await _prefs.setBool(_keyAutoplay, val);
    notifyListeners();
  }

  Future<void> setAudioQuality(String quality) async {
    _audioQuality = quality;
    await _prefs.setString(_keyAudioQuality, quality);
    notifyListeners();
  }

  Future<void> setVideoQuality(String quality) async {
    _videoQuality = quality;
    await _prefs.setString(_keyVideoQuality, quality);
    notifyListeners();
  }

  Future<void> setDefaultPlayMode(String mode) async {
    _defaultPlayMode = mode;
    await _prefs.setString(_keyDefaultPlayMode, mode);
    notifyListeners();
  }

  Future<void> setReduceAnimations(bool val) async {
    _reduceAnimations = val;
    await _prefs.setBool(_keyReduceAnimations, val);
    notifyListeners();
  }
}
