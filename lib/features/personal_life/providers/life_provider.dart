import 'package:flutter/material.dart';

class TimetableItem {
  final String id;
  final String time;
  final String title;
  final String category;
  bool isCompleted;

  TimetableItem({
    required this.id,
    required this.time,
    required this.title,
    required this.category,
    this.isCompleted = false,
  });
}

class LifeGoal {
  final String id;
  final String title;
  final int totalSubtasks;
  int completedSubtasks;

  LifeGoal({
    required this.id,
    required this.title,
    required this.totalSubtasks,
    this.completedSubtasks = 0,
  });

  double get progress => totalSubtasks > 0 ? completedSubtasks / totalSubtasks : 0.0;
}

class Habit {
  final String id;
  final String name;
  final IconData icon;
  int currentStreak;
  bool isDoneToday;

  Habit({
    required this.id,
    required this.name,
    required this.icon,
    this.currentStreak = 0,
    this.isDoneToday = false,
  });
}

class JournalEntry {
  final String id;
  final DateTime date;
  final String title;
  final String content;

  JournalEntry({
    required this.id,
    required this.date,
    required this.title,
    required this.content,
  });
}

class LifeProvider extends ChangeNotifier {
  final List<TimetableItem> _timetable = [
    TimetableItem(id: 't1', time: '07:00 AM', title: 'Morning Hydration & Sunlight', category: 'Health', isCompleted: true),
    TimetableItem(id: 't2', time: '08:30 AM', title: 'Career Skill Deep Work (Algorithms)', category: 'Career', isCompleted: true),
    TimetableItem(id: 't3', time: '01:00 PM', title: 'Nutritious High-Protein Lunch', category: 'Nutrition', isCompleted: true),
    TimetableItem(id: 't4', time: '05:30 PM', title: 'Push Hypertrophy Workout', category: 'Fitness', isCompleted: false),
    TimetableItem(id: 't5', time: '09:00 PM', title: 'Read 20 pages of Book & Journaling', category: 'Growth', isCompleted: false),
  ];

  final List<LifeGoal> _goals = [
    LifeGoal(id: 'g1', title: 'Read 12 Personal Growth & Tech Books', totalSubtasks: 12, completedSubtasks: 4),
    LifeGoal(id: 'g2', title: 'Build Full-Stack Microservices Architecture', totalSubtasks: 8, completedSubtasks: 3),
    LifeGoal(id: 'g3', title: 'Achieve 15% Bodyfat & 100kg Bench Press', totalSubtasks: 10, completedSubtasks: 6),
    LifeGoal(id: 'g4', title: 'Save Emergency Fund & Invest Monthly', totalSubtasks: 6, completedSubtasks: 4),
  ];

  final List<Habit> _habits = [
    Habit(id: 'h1', name: '3.5L Water Intake', icon: Icons.water_drop, currentStreak: 18, isDoneToday: true),
    Habit(id: 'h2', name: 'Daily Exercise', icon: Icons.fitness_center, currentStreak: 12, isDoneToday: false),
    Habit(id: 'h3', name: '30 Mins Reading', icon: Icons.book, currentStreak: 9, isDoneToday: false),
    Habit(id: 'h4', name: 'Meditation & Breathwork', icon: Icons.self_improvement, currentStreak: 14, isDoneToday: true),
    Habit(id: 'h5', name: '7.5 Hours Sleep', icon: Icons.bedtime, currentStreak: 21, isDoneToday: true),
  ];

  final List<JournalEntry> _journal = [
    JournalEntry(
      id: 'j1',
      date: DateTime.now().subtract(const Duration(days: 1)),
      title: 'Breakthrough on Dynamic Programming & Recovery',
      content: 'Solved the Knapsack problem with bottom-up memoization. Felt energized after solid 8 hours sleep.',
    ),
  ];

  List<TimetableItem> get timetable => _timetable;
  List<LifeGoal> get goals => _goals;
  List<Habit> get habits => _habits;
  List<JournalEntry> get journal => _journal;

  void toggleTimetableItem(String id) {
    final idx = _timetable.indexWhere((i) => i.id == id);
    if (idx != -1) {
      _timetable[idx].isCompleted = !_timetable[idx].isCompleted;
      notifyListeners();
    }
  }

  void toggleHabit(String id) {
    final idx = _habits.indexWhere((h) => h.id == id);
    if (idx != -1) {
      _habits[idx].isDoneToday = !_habits[idx].isDoneToday;
      if (_habits[idx].isDoneToday) {
        _habits[idx].currentStreak++;
      } else {
        _habits[idx].currentStreak--;
      }
      notifyListeners();
    }
  }

  void addJournalEntry(String title, String content) {
    _journal.insert(
      0,
      JournalEntry(
        id: 'j_${DateTime.now().millisecondsSinceEpoch}',
        date: DateTime.now(),
        title: title,
        content: content,
      ),
    );
    notifyListeners();
  }
}
