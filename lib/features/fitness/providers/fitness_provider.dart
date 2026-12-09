import 'package:flutter/material.dart';
import '../../../core/services/mock_data_service.dart';

class FitnessProvider extends ChangeNotifier {
  String _selectedMuscle = 'Chest';
  String _selectedSplit = 'Push/Pull/Legs';

  final List<Map<String, dynamic>> _exercises = MockDataService.exercisesCatalog;

  String get selectedMuscle => _selectedMuscle;
  String get selectedSplit => _selectedSplit;

  List<Map<String, dynamic>> get filteredExercises {
    return _exercises.where((e) {
      return (e['muscle'] as String).toLowerCase() == _selectedMuscle.toLowerCase();
    }).toList();
  }

  void selectMuscle(String muscle) {
    _selectedMuscle = muscle;
    notifyListeners();
  }

  void selectSplit(String split) {
    _selectedSplit = split;
    notifyListeners();
  }
}
