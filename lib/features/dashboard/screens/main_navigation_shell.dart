import 'package:flutter/material.dart';
import '../../../core/constants/app_colors.dart';
import '../../../core/constants/app_typography.dart';
import '../../../core/widgets/animated_particles.dart';
import '../../../shared/utils/responsive_layout.dart';
import '../../ai_companion/screens/ai_companion_screen.dart';
import '../../analytics/screens/analytics_dashboard_screen.dart';
import '../../career/screens/career_roadmap_screen.dart';
import '../../fitness/screens/fitness_screen.dart';
import '../../learning/screens/learning_hub_screen.dart';
import '../../nutrition/screens/nutrition_screen.dart';
import '../../personal_life/screens/my_life_screen.dart';
import '../../practice/screens/daily_practice_screen.dart';
import '../../settings/screens/settings_screen.dart';
import 'home_dashboard_screen.dart';

class MainNavigationShell extends StatefulWidget {
  const MainNavigationShell({super.key});

  @override
  State<MainNavigationShell> createState() => _MainNavigationShellState();
}

class _MainNavigationShellState extends State<MainNavigationShell> {
  int _currentIndex = 0;

  final List<Widget> _pages = const [
    HomeDashboardScreen(),
    CareerRoadmapScreen(),
    LearningHubScreen(),
    DailyPracticeScreen(),
    MyLifeScreen(),
    FitnessScreen(),
    NutritionScreen(),
    AiCompanionScreen(),
    AnalyticsDashboardScreen(),
    SettingsScreen(),
  ];

  final List<Map<String, dynamic>> _navItems = const [
    {'title': 'Overview', 'icon': Icons.dashboard_outlined, 'activeIcon': Icons.dashboard},
    {'title': 'Career Roadmap', 'icon': Icons.map_outlined, 'activeIcon': Icons.map},
    {'title': 'Learning Hub', 'icon': Icons.menu_book_outlined, 'activeIcon': Icons.menu_book},
    {'title': 'Daily Practice', 'icon': Icons.task_alt_outlined, 'activeIcon': Icons.task_alt},
    {'title': 'My Life', 'icon': Icons.calendar_month_outlined, 'activeIcon': Icons.calendar_month},
    {'title': 'Fitness & 3D', 'icon': Icons.fitness_center_outlined, 'activeIcon': Icons.fitness_center},
    {'title': 'Nutrition', 'icon': Icons.restaurant_outlined, 'activeIcon': Icons.restaurant},
    {'title': 'AI Companion', 'icon': Icons.smart_toy_outlined, 'activeIcon': Icons.smart_toy},
    {'title': 'Analytics', 'icon': Icons.analytics_outlined, 'activeIcon': Icons.analytics},
    {'title': 'Settings', 'icon': Icons.settings_outlined, 'activeIcon': Icons.settings},
  ];

  @override
  Widget build(BuildContext context) {
    final isDesktop = ResponsiveLayout.isDesktop(context);

    return Scaffold(
      body: AnimatedParticlesBackground(
        child: SafeArea(
          child: Row(
            children: [
              if (isDesktop) _buildDesktopSidebar(),
              Expanded(
                child: IndexedStack(
                  index: _currentIndex,
                  children: _pages,
                ),
              ),
            ],
          ),
        ),
      ),
      bottomNavigationBar: isDesktop ? null : _buildMobileBottomBar(),
    );
  }

  Widget _buildDesktopSidebar() {
    return Container(
      width: 260,
      margin: const EdgeInsets.all(12),
      decoration: BoxDecoration(
        color: AppColors.darkCard.withValues(alpha: 0.85),
        borderRadius: BorderRadius.circular(24),
        border: Border.all(color: AppColors.glassBorder),
        boxShadow: [
          BoxShadow(
            color: Colors.black.withValues(alpha: 0.4),
            blurRadius: 20,
            offset: const Offset(4, 0),
          ),
        ],
      ),
      child: Column(
        children: [
          // Logo & Branding
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 24),
            child: Row(
              children: [
                Container(
                  padding: const EdgeInsets.all(8),
                  decoration: BoxDecoration(
                    gradient: AppColors.primaryGradient,
                    borderRadius: BorderRadius.circular(12),
                  ),
                  child: const Icon(Icons.explore, color: AppColors.white, size: 22),
                ),
                const SizedBox(width: 12),
                Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text('MY JOURNEY', style: AppTypography.cardTitle.copyWith(letterSpacing: 1)),
                    Text('Level 5 • 1,240 XP', style: AppTypography.caption.copyWith(color: AppColors.glowCyan)),
                  ],
                ),
              ],
            ),
          ),
          const Divider(color: AppColors.glassBorder, height: 1),
          // Nav items
          Expanded(
            child: ListView.builder(
              padding: const EdgeInsets.symmetric(vertical: 12, horizontal: 10),
              itemCount: _navItems.length,
              itemBuilder: (context, idx) {
                final item = _navItems[idx];
                final isSelected = _currentIndex == idx;

                return Padding(
                  padding: const EdgeInsets.only(bottom: 4),
                  child: Material(
                    color: Colors.transparent,
                    child: InkWell(
                      borderRadius: BorderRadius.circular(14),
                      onTap: () => setState(() => _currentIndex = idx),
                      child: AnimatedContainer(
                        duration: const Duration(milliseconds: 200),
                        padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 12),
                        decoration: BoxDecoration(
                          color: isSelected
                              ? AppColors.primaryPurple.withValues(alpha: 0.25)
                              : Colors.transparent,
                          borderRadius: BorderRadius.circular(14),
                          border: Border.all(
                            color: isSelected ? AppColors.lightViolet : Colors.transparent,
                            width: 1,
                          ),
                        ),
                        child: Row(
                          children: [
                            Icon(
                              isSelected ? item['activeIcon'] : item['icon'],
                              color: isSelected ? AppColors.glowCyan : AppColors.secondaryText,
                              size: 20,
                            ),
                            const SizedBox(width: 12),
                            Expanded(
                              child: Text(
                                item['title'],
                                style: AppTypography.bodyPrimary.copyWith(
                                  color: isSelected ? AppColors.white : AppColors.secondaryText,
                                  fontWeight: isSelected ? FontWeight.w600 : FontWeight.w400,
                                  fontSize: 14,
                                ),
                              ),
                            ),
                            if (isSelected)
                              Container(
                                width: 6,
                                height: 6,
                                decoration: const BoxDecoration(
                                  color: AppColors.glowCyan,
                                  shape: BoxShape.circle,
                                ),
                              ),
                          ],
                        ),
                      ),
                    ),
                  ),
                );
              },
            ),
          ),
          // Footer Quote
          Container(
            padding: const EdgeInsets.all(14),
            margin: const EdgeInsets.all(12),
            decoration: BoxDecoration(
              color: AppColors.secondaryBackground.withValues(alpha: 0.7),
              borderRadius: BorderRadius.circular(14),
              border: Border.all(color: AppColors.glassBorder),
            ),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text('YOUR PHILOSOPHY', style: AppTypography.badge.copyWith(fontSize: 9)),
                const SizedBox(height: 4),
                Text(
                  '"Build your future every day."',
                  style: AppTypography.caption.copyWith(
                    color: AppColors.lightViolet,
                    fontStyle: FontStyle.italic,
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildMobileBottomBar() {
    return Container(
      decoration: BoxDecoration(
        color: AppColors.secondaryBackground.withValues(alpha: 0.95),
        border: const Border(top: BorderSide(color: AppColors.glassBorder)),
      ),
      child: BottomNavigationBar(
        currentIndex: _currentIndex.clamp(0, 4),
        onTap: (idx) {
          setState(() => _currentIndex = idx);
        },
        backgroundColor: Colors.transparent,
        elevation: 0,
        type: BottomNavigationBarType.fixed,
        selectedItemColor: AppColors.glowCyan,
        unselectedItemColor: AppColors.secondaryText,
        selectedLabelStyle: AppTypography.caption.copyWith(fontWeight: FontWeight.bold),
        unselectedLabelStyle: AppTypography.caption,
        items: const [
          BottomNavigationBarItem(icon: Icon(Icons.dashboard_outlined), activeIcon: Icon(Icons.dashboard), label: 'Home'),
          BottomNavigationBarItem(icon: Icon(Icons.map_outlined), activeIcon: Icon(Icons.map), label: 'Career'),
          BottomNavigationBarItem(icon: Icon(Icons.task_alt_outlined), activeIcon: Icon(Icons.task_alt), label: 'Practice'),
          BottomNavigationBarItem(icon: Icon(Icons.fitness_center_outlined), activeIcon: Icon(Icons.fitness_center), label: 'Fitness'),
          BottomNavigationBarItem(icon: Icon(Icons.smart_toy_outlined), activeIcon: Icon(Icons.smart_toy), label: 'AI'),
        ],
      ),
    );
  }
}
