import 'dart:convert';

import 'package:flutter/foundation.dart';
import 'package:shared_preferences/shared_preferences.dart';

import '../data/api_client.dart';
import '../data/models.dart';

enum AuthStatus { unknown, signedOut, signedIn }

class AuthProvider extends ChangeNotifier {
  AuthProvider(this._api, this._prefs, {this.onSignedIn, this.onSignedOut}) {
    _api.onUnauthorized = () {
      if (status == AuthStatus.signedIn) logout();
    };
  }

  final ApiClient _api;
  final SharedPreferences _prefs;
  final void Function()? onSignedIn;
  final void Function()? onSignedOut;

  static const _tokenKey = 'auth_token';
  static const _userKey = 'auth_user';

  AuthStatus status = AuthStatus.unknown;
  AppUser? user;

  String get firstName {
    final name = user?.name.trim() ?? '';
    return name.isEmpty ? 'there' : name.split(' ').first;
  }

  /// Restore the session instantly from disk, then refresh in background.
  Future<void> restore() async {
    final token = _prefs.getString(_tokenKey);
    final rawUser = _prefs.getString(_userKey);
    if (token == null || rawUser == null) {
      status = AuthStatus.signedOut;
      notifyListeners();
      return;
    }
    _api.token = token;
    try {
      user = AppUser.fromApi(jsonDecode(rawUser) as Map<String, dynamic>);
    } catch (_) {}
    status = AuthStatus.signedIn;
    notifyListeners();
    onSignedIn?.call();

    try {
      await refreshProfile();
    } on ApiException catch (e) {
      if (e.isUnauthorized) await logout();
    } catch (_) {}
  }

  Future<void> refreshProfile() async {
    if (_api.token == null) return;
    try {
      user = await _api.profile();
      await _persistUser();
      notifyListeners();
    } on ApiException catch (e) {
      if (e.isUnauthorized) await logout();
      rethrow;
    } catch (_) {}
  }

  Future<void> _handleAuthResponse(Map<String, dynamic> data) async {
    final token = data['token']?.toString();
    if (token == null) throw ApiException('Invalid response from server');
    _api.token = token;
    user = AppUser.fromApi(data);
    await _prefs.setString(_tokenKey, token);
    await _persistUser();
    status = AuthStatus.signedIn;
    notifyListeners();
    onSignedIn?.call();
  }

  Future<void> _persistUser() async {
    if (user != null) {
      await _prefs.setString(_userKey, jsonEncode(user!.toJson()));
    }
  }

  Future<void> login(String email, String password) async =>
      _handleAuthResponse(await _api.login(email.trim(), password));

  Future<void> register(String name, String email, String password) async =>
      _handleAuthResponse(
        await _api.register(name.trim(), email.trim(), password),
      );

  Future<void> updateProfile({
    String? name,
    List<String>? favoriteGenres,
    String? profileImage,
  }) async {
    final data = await _api.updateProfile(
      name: name,
      favoriteGenres: favoriteGenres,
      profileImage: profileImage,
    );
    if (data['token'] != null) {
      _api.token = data['token'].toString();
      await _prefs.setString(_tokenKey, _api.token!);
    }
    user = AppUser.fromApi({...?user?.toJson(), ...data});
    await _persistUser();
    notifyListeners();
  }

  Future<void> changePassword(String oldPassword, String newPassword) =>
      _api.changePassword(oldPassword, newPassword);

  Future<void> deleteAccount() async {
    await _api.deleteAccount();
    await logout();
  }

  Future<void> logout() async {
    _api.token = null;
    user = null;
    await _prefs.remove(_tokenKey);
    await _prefs.remove(_userKey);
    status = AuthStatus.signedOut;
    notifyListeners();
    onSignedOut?.call();
  }
}
