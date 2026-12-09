import 'package:flutter/material.dart';

class DashboardProvider extends ChangeNotifier {
  int _xpPoints = 1240;
  final int _streakDays = 14;
  int _tasksDoneToday = 3;
  final int _totalTasksToday = 5;

  int get xpPoints => _xpPoints;
  int get streakDays => _streakDays;
  int get tasksDoneToday => _tasksDoneToday;
  int get totalTasksToday => _totalTasksToday;

  void addXp(int points) {
    _xpPoints += points;
    notifyListeners();
  }

  void completeTask() {
    if (_tasksDoneToday < _totalTasksToday) {
      _tasksDoneToday++;
      _xpPoints += 50;
      notifyListeners();
    }
  }
}
