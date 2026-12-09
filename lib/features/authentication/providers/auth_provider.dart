import 'package:flutter/material.dart';
import '../../../core/constants/app_constants.dart';
import '../../../core/services/storage_service.dart';
import '../models/user_model.dart';

class AuthProvider extends ChangeNotifier {
  final StorageService _storage = StorageService();
  UserModel? _currentUser;
  bool _isLoading = false;
  String? _errorMessage;

  UserModel? get currentUser => _currentUser;
  bool get isAuthenticated => _currentUser != null;
  bool get isLoading => _isLoading;
  String? get errorMessage => _errorMessage;

  AuthProvider() {
    _loadPersistedSession();
  }

  void _loadPersistedSession() {
    final data = _storage.getJson(AppConstants.keyUserSession);
    if (data != null) {
      _currentUser = UserModel.fromJson(data);
      notifyListeners();
    }
  }

  Future<bool> loginWithEmail(String email, String password) async {
    _isLoading = true;
    _errorMessage = null;
    notifyListeners();

    await Future.delayed(const Duration(milliseconds: 600));

    if (email.trim().isEmpty || !email.contains('@')) {
      _errorMessage = 'Please provide a valid email address.';
      _isLoading = false;
      notifyListeners();
      return false;
    }
    if (password.length < 6) {
      _errorMessage = 'Password must be at least 6 characters.';
      _isLoading = false;
      notifyListeners();
      return false;
    }

    _currentUser = UserModel(
      id: 'usr_${DateTime.now().millisecondsSinceEpoch}',
      name: email.split('@').first.toUpperCase(),
      email: email.trim(),
      createdAt: DateTime.now(),
    );

    await _storage.setJson(AppConstants.keyUserSession, _currentUser!.toJson());
    _isLoading = false;
    notifyListeners();
    return true;
  }

  Future<bool> loginWithPhone(String phone) async {
    _isLoading = true;
    _errorMessage = null;
    notifyListeners();

    await Future.delayed(const Duration(milliseconds: 600));

    if (phone.trim().length < 10) {
      _errorMessage = 'Please enter a valid phone number.';
      _isLoading = false;
      notifyListeners();
      return false;
    }

    _currentUser = UserModel(
      id: 'usr_phone_${DateTime.now().millisecondsSinceEpoch}',
      name: 'Explorer ${phone.substring(phone.length - 4)}',
      email: '$phone@myjourney.app',
      phone: phone.trim(),
      createdAt: DateTime.now(),
    );

    await _storage.setJson(AppConstants.keyUserSession, _currentUser!.toJson());
    _isLoading = false;
    notifyListeners();
    return true;
  }

  Future<bool> loginWithGoogle() async {
    _isLoading = true;
    _errorMessage = null;
    notifyListeners();

    await Future.delayed(const Duration(milliseconds: 700));

    _currentUser = UserModel(
      id: 'usr_google_10293847',
      name: 'Google Explorer',
      email: 'user@gmail.com',
      createdAt: DateTime.now(),
    );

    await _storage.setJson(AppConstants.keyUserSession, _currentUser!.toJson());
    _isLoading = false;
    notifyListeners();
    return true;
  }

  Future<bool> register({
    required String name,
    required String email,
    required String password,
  }) async {
    _isLoading = true;
    _errorMessage = null;
    notifyListeners();

    await Future.delayed(const Duration(milliseconds: 600));

    if (name.trim().isEmpty) {
      _errorMessage = 'Name cannot be empty.';
      _isLoading = false;
      notifyListeners();
      return false;
    }

    _currentUser = UserModel(
      id: 'usr_${DateTime.now().millisecondsSinceEpoch}',
      name: name.trim(),
      email: email.trim(),
      createdAt: DateTime.now(),
    );

    await _storage.setJson(AppConstants.keyUserSession, _currentUser!.toJson());
    _isLoading = false;
    notifyListeners();
    return true;
  }

  Future<void> logout() async {
    _currentUser = null;
    await _storage.remove(AppConstants.keyUserSession);
    notifyListeners();
  }

  Future<void> deleteAccount() async {
    _currentUser = null;
    await _storage.clearAll();
    notifyListeners();
  }
}
