import 'package:flutter/material.dart';
import '../../../core/constants/app_constants.dart';
import '../../../core/services/storage_service.dart';
import '../models/onboarding_model.dart';

class OnboardingProvider extends ChangeNotifier {
  final StorageService _storage = StorageService();
  OnboardingProfile _profile = OnboardingProfile();
  int _currentStep = 0;
  String _searchQuery = '';

  OnboardingProfile get profile => _profile;
  int get currentStep => _currentStep;
  String get searchQuery => _searchQuery;

  OnboardingProvider() {
    _loadPersistedProfile();
  }

  void _loadPersistedProfile() {
    final data = _storage.getJson(AppConstants.keyOnboardingComplete);
    if (data != null && data is Map<String, dynamic>) {
      _profile = OnboardingProfile.fromJson(data);
      notifyListeners();
    }
  }

  void setStep(int step) {
    _currentStep = step;
    notifyListeners();
  }

  void nextStep() {
    if (_currentStep < 3) {
      _currentStep++;
      notifyListeners();
    }
  }

  void previousStep() {
    if (_currentStep > 0) {
      _currentStep--;
      notifyListeners();
    }
  }

  void updateBasicInfo({
    required String name,
    required int age,
    required String education,
    required String occupation,
  }) {
    _profile.name = name;
    _profile.age = age;
    _profile.education = education;
    _profile.currentOccupation = occupation;
    notifyListeners();
  }

  void updateExperience({
    required String level,
    required double hours,
  }) {
    _profile.experienceLevel = level;
    _profile.dailyLearningHours = hours;
    notifyListeners();
  }

  void toggleInterest(String career) {
    if (_profile.selectedInterests.contains(career)) {
      if (_profile.selectedInterests.length > 1) {
        _profile.selectedInterests.remove(career);
      }
    } else {
      _profile.selectedInterests.add(career);
    }
    if (!_profile.selectedInterests.contains(_profile.primaryCareer) &&
        _profile.selectedInterests.isNotEmpty) {
      _profile.primaryCareer = _profile.selectedInterests.first;
    }
    notifyListeners();
  }

  void setPrimaryCareer(String career) {
    _profile.primaryCareer = career;
    if (!_profile.selectedInterests.contains(career)) {
      _profile.selectedInterests.add(career);
    }
    notifyListeners();
  }

  void updateFitnessGoal(String goal) {
    _profile.fitnessGoal = goal;
    notifyListeners();
  }

  void setSearchQuery(String query) {
    _searchQuery = query;
    notifyListeners();
  }

  Future<void> completeOnboarding() async {
    await _storage.setJson(AppConstants.keyOnboardingComplete, _profile.toJson());
    await _storage.setString(AppConstants.keySelectedCareer, _profile.primaryCareer);
    notifyListeners();
  }
}
