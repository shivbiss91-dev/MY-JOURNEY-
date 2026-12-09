import 'package:flutter/material.dart';

class MealItem {
  final String id;
  final String name;
  final String category; // Breakfast, Lunch, Dinner, Snack
  final int calories;
  final double proteinGrams;
  final double carbGrams;
  final double fatGrams;

  MealItem({
    required this.id,
    required this.name,
    required this.category,
    required this.calories,
    required this.proteinGrams,
    required this.carbGrams,
    required this.fatGrams,
  });
}

class NutritionProvider extends ChangeNotifier {
  final int _targetCalories = 2400;
  final double _targetProtein = 160.0;
  final double _targetCarbs = 260.0;
  final double _targetFat = 65.0;
  double _waterLiters = 2.5;

  final List<MealItem> _meals = [
    MealItem(id: 'm1', name: 'Oats with Whey, Berries & Chia', category: 'Breakfast', calories: 520, proteinGrams: 42, carbGrams: 64, fatGrams: 10),
    MealItem(id: 'm2', name: 'Grilled Chicken Breast, Brown Rice & Broccoli', category: 'Lunch', calories: 680, proteinGrams: 58, carbGrams: 75, fatGrams: 14),
    MealItem(id: 'm3', name: 'Greek Yogurt with Almonds', category: 'Snack', calories: 250, proteinGrams: 22, carbGrams: 15, fatGrams: 9),
  ];

  int get targetCalories => _targetCalories;
  double get targetProtein => _targetProtein;
  double get targetCarbs => _targetCarbs;
  double get targetFat => _targetFat;
  double get waterLiters => _waterLiters;
  List<MealItem> get meals => _meals;

  int get totalCalories => _meals.fold(0, (acc, m) => acc + m.calories);
  double get totalProtein => _meals.fold(0.0, (acc, m) => acc + m.proteinGrams);
  double get totalCarbs => _meals.fold(0.0, (acc, m) => acc + m.carbGrams);
  double get totalFat => _meals.fold(0.0, (acc, m) => acc + m.fatGrams);

  void addMeal(MealItem meal) {
    _meals.add(meal);
    notifyListeners();
  }

  void addWater(double liters) {
    _waterLiters = (_waterLiters + liters).clamp(0.0, 6.0);
    notifyListeners();
  }
}
