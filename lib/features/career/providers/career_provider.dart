import 'package:flutter/material.dart';
import '../../../core/services/mock_data_service.dart';

class CareerProvider extends ChangeNotifier {
  String _activeCareer = 'Software Development';
  Map<String, dynamic> _roadmapData = MockDataService.getSoftwareEngineeringRoadmap();

  String get activeCareer => _activeCareer;
  Map<String, dynamic> get roadmapData => _roadmapData;
  List<dynamic> get stages => _roadmapData['stages'] ?? [];

  void setCareer(String career) {
    _activeCareer = career;
    // Adapt roadmap
    _roadmapData = MockDataService.getSoftwareEngineeringRoadmap();
    _roadmapData['career'] = career;
    notifyListeners();
  }

  void completeStage(int stageNumber) {
    for (var s in stages) {
      if (s['number'] == stageNumber) {
        s['status'] = 'completed';
      }
    }
    notifyListeners();
  }
}
