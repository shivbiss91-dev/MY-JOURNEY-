import 'package:flutter/material.dart';
import '../../../core/services/mock_data_service.dart';

class LearningProvider extends ChangeNotifier {
  final List<Map<String, dynamic>> _allResources = MockDataService.verifiedFreeResources;
  String _selectedCategory = 'All';
  String _selectedLevel = 'All';
  String _searchQuery = '';

  List<Map<String, dynamic>> get resources {
    return _allResources.where((r) {
      final matchesCategory =
          _selectedCategory == 'All' || r['category'] == _selectedCategory;
      final matchesLevel = _selectedLevel == 'All' || r['level'] == _selectedLevel;
      final matchesQuery = _searchQuery.isEmpty ||
          r['title'].toLowerCase().contains(_searchQuery.toLowerCase()) ||
          r['provider'].toLowerCase().contains(_searchQuery.toLowerCase());
      return matchesCategory && matchesLevel && matchesQuery;
    }).toList();
  }

  String get selectedCategory => _selectedCategory;
  String get selectedLevel => _selectedLevel;

  void setCategory(String category) {
    _selectedCategory = category;
    notifyListeners();
  }

  void setLevel(String level) {
    _selectedLevel = level;
    notifyListeners();
  }

  void setSearchQuery(String query) {
    _searchQuery = query;
    notifyListeners();
  }
}
