import 'package:flutter/material.dart';

class DailyTask {
  final String id;
  final String title;
  final String category;
  final int estimatedMinutes;
  bool isCompleted;

  DailyTask({
    required this.id,
    required this.title,
    required this.category,
    required this.estimatedMinutes,
    this.isCompleted = false,
  });
}

class PracticeProvider extends ChangeNotifier {
  final int _dayNumber = 14;
  final int _streakDays = 14;
  int _xpTotal = 1240;

  final List<DailyTask> _tasks = [
    DailyTask(
      id: 'task_1',
      title: 'Watch System Design Foundations on YouTube / SWAYAM',
      category: 'Tutorial',
      estimatedMinutes: 25,
      isCompleted: true,
    ),
    DailyTask(
      id: 'task_2',
      title: 'Learn 5 Hash Table & Collision Resolution concepts',
      category: 'Concepts',
      estimatedMinutes: 20,
      isCompleted: true,
    ),
    DailyTask(
      id: 'task_3',
      title: 'Solve Two-Sum and Group Anagrams coding challenges',
      category: 'Coding',
      estimatedMinutes: 45,
      isCompleted: true,
    ),
    DailyTask(
      id: 'task_4',
      title: 'Practice 45 minutes of Flutter 3D Matrix4 transforms',
      category: 'Practice',
      estimatedMinutes: 45,
      isCompleted: false,
    ),
    DailyTask(
      id: 'task_5',
      title: 'Write a 3-bullet summary of your learnings today',
      category: 'Reflection',
      estimatedMinutes: 10,
      isCompleted: false,
    ),
  ];

  int get dayNumber => _dayNumber;
  int get streakDays => _streakDays;
  int get xpTotal => _xpTotal;
  List<DailyTask> get tasks => _tasks;

  int get completedCount => _tasks.where((t) => t.isCompleted).length;

  void toggleTask(String id) {
    final idx = _tasks.indexWhere((t) => t.id == id);
    if (idx != -1) {
      _tasks[idx].isCompleted = !_tasks[idx].isCompleted;
      if (_tasks[idx].isCompleted) {
        _xpTotal += 60;
      } else {
        _xpTotal -= 60;
      }
      notifyListeners();
    }
  }
}
