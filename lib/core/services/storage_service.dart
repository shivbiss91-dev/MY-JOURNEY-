import 'dart:convert';
import 'package:shared_preferences/shared_preferences.dart';

class StorageService {
  static final StorageService _instance = StorageService._internal();
  factory StorageService() => _instance;
  StorageService._internal();

  SharedPreferences? _prefs;
  final Map<String, String> _memoryCache = {};

  Future<void> init() async {
    try {
      _prefs = await SharedPreferences.getInstance();
    } catch (e) {
      // In-memory fallback
    }
  }

  Future<void> setString(String key, String value) async {
    _memoryCache[key] = value;
    try {
      await _prefs?.setString(key, value);
    } catch (_) {}
  }

  String? getString(String key) {
    if (_memoryCache.containsKey(key)) return _memoryCache[key];
    try {
      final val = _prefs?.getString(key);
      if (val != null) _memoryCache[key] = val;
      return val;
    } catch (_) {
      return null;
    }
  }

  Future<void> setJson(String key, dynamic data) async {
    final encoded = jsonEncode(data);
    await setString(key, encoded);
  }

  dynamic getJson(String key) {
    final raw = getString(key);
    if (raw == null) return null;
    try {
      return jsonDecode(raw);
    } catch (_) {
      return null;
    }
  }

  Future<void> remove(String key) async {
    _memoryCache.remove(key);
    try {
      await _prefs?.remove(key);
    } catch (_) {}
  }

  Future<void> clearAll() async {
    _memoryCache.clear();
    try {
      await _prefs?.clear();
    } catch (_) {}
  }
}
