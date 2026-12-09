import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'core/theme/app_theme.dart';
import 'features/ai_companion/providers/ai_companion_provider.dart';
import 'features/authentication/providers/auth_provider.dart';
import 'features/authentication/screens/welcome_screen.dart';
import 'features/career/providers/career_provider.dart';
import 'features/dashboard/providers/dashboard_provider.dart';
import 'features/dashboard/screens/main_navigation_shell.dart';
import 'features/fitness/providers/fitness_provider.dart';
import 'features/learning/providers/learning_provider.dart';
import 'features/nutrition/providers/nutrition_provider.dart';
import 'features/onboarding/providers/onboarding_provider.dart';
import 'features/personal_life/providers/life_provider.dart';
import 'features/practice/providers/practice_provider.dart';

class MyJourneyApp extends StatelessWidget {
  const MyJourneyApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MultiProvider(
      providers: [
        ChangeNotifierProvider(create: (_) => AuthProvider()),
        ChangeNotifierProvider(create: (_) => OnboardingProvider()),
        ChangeNotifierProvider(create: (_) => DashboardProvider()),
        ChangeNotifierProvider(create: (_) => CareerProvider()),
        ChangeNotifierProvider(create: (_) => LearningProvider()),
        ChangeNotifierProvider(create: (_) => PracticeProvider()),
        ChangeNotifierProvider(create: (_) => LifeProvider()),
        ChangeNotifierProvider(create: (_) => FitnessProvider()),
        ChangeNotifierProvider(create: (_) => NutritionProvider()),
        ChangeNotifierProvider(create: (_) => AiCompanionProvider()),
      ],
      child: MaterialApp(
        title: 'MY JOURNEY',
        debugShowCheckedModeBanner: false,
        theme: AppTheme.darkTheme,
        home: const _RootNavigator(),
      ),
    );
  }
}

class _RootNavigator extends StatelessWidget {
  const _RootNavigator();

  @override
  Widget build(BuildContext context) {
    final auth = context.watch<AuthProvider>();
    if (auth.isAuthenticated) {
      return const MainNavigationShell();
    }
    return const WelcomeScreen();
  }
}
