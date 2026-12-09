import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../../core/constants/app_colors.dart';
import '../../../core/constants/app_constants.dart';
import '../../../core/constants/app_typography.dart';
import '../../../core/widgets/glass_container.dart';
import '../../../core/widgets/three_d_sphere.dart';
import '../../../shared/utils/responsive_layout.dart';
import '../../onboarding/providers/onboarding_provider.dart';
import '../providers/dashboard_provider.dart';

class HomeDashboardScreen extends StatelessWidget {
  const HomeDashboardScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final onboarding = context.watch<OnboardingProvider>();
    final dashboard = context.watch<DashboardProvider>();
    final isDesktop = ResponsiveLayout.isDesktop(context);

    return SingleChildScrollView(
      padding: EdgeInsets.symmetric(
        horizontal: ResponsiveLayout.horizontalPadding(context),
        vertical: 24,
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          // Top Greeting & XP Status
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text('WELCOME BACK', style: AppTypography.badge),
                  const SizedBox(height: 4),
                  Text(
                    '${onboarding.profile.name.isNotEmpty ? onboarding.profile.name : 'Explorer'} ✦',
                    style: AppTypography.heroTitle.copyWith(fontSize: 28),
                  ),
                ],
              ),
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
                decoration: BoxDecoration(
                  color: AppColors.primaryPurple.withValues(alpha: 0.2),
                  borderRadius: BorderRadius.circular(16),
                  border: Border.all(color: AppColors.glassBorder),
                ),
                child: Row(
                  children: [
                    const Icon(Icons.local_fire_department, color: Colors.orange, size: 20),
                    const SizedBox(width: 6),
                    Text(
                      '${dashboard.streakDays} Day Streak',
                      style: AppTypography.caption.copyWith(
                        color: Colors.orangeAccent,
                        fontWeight: FontWeight.bold,
                      ),
                    ),
                  ],
                ),
              ),
            ],
          ),
          const SizedBox(height: 24),
          // 3D Hero Focus Card
          GlassContainer(
            padding: const EdgeInsets.all(24),
            child: Row(
              children: [
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Container(
                        padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                        decoration: BoxDecoration(
                          color: AppColors.glowCyan.withValues(alpha: 0.15),
                          borderRadius: BorderRadius.circular(8),
                        ),
                        child: Text(
                          'ACTIVE CAREER PATH: ${onboarding.profile.primaryCareer.toUpperCase()}',
                          style: AppTypography.badge.copyWith(color: AppColors.glowCyan),
                        ),
                      ),
                      const SizedBox(height: 12),
                      Text(
                        'Stage 2: Programming Fundamentals',
                        style: AppTypography.sectionTitle.copyWith(fontSize: 22),
                      ),
                      const SizedBox(height: 8),
                      Text(
                        'Today: Solve 3 Algorithm Challenges & complete your Push workout.',
                        style: AppTypography.bodySecondary,
                      ),
                      const SizedBox(height: 16),
                      ClipRRect(
                        borderRadius: BorderRadius.circular(8),
                        child: LinearProgressIndicator(
                          value: dashboard.tasksDoneToday / dashboard.totalTasksToday,
                          minHeight: 8,
                          backgroundColor: AppColors.secondaryBackground,
                          valueColor: const AlwaysStoppedAnimation<Color>(AppColors.glowCyan),
                        ),
                      ),
                      const SizedBox(height: 6),
                      Text(
                        '${dashboard.tasksDoneToday} of ${dashboard.totalTasksToday} core activities completed today',
                        style: AppTypography.caption,
                      ),
                    ],
                  ),
                ),
                if (isDesktop) ...[
                  const SizedBox(width: 32),
                  const SizedBox(
                    width: 140,
                    height: 140,
                    child: ThreeDSphere(radius: 55, pointCount: 80, interactive: false),
                  ),
                ],
              ],
            ),
          ),
          const SizedBox(height: 24),
          // Quick Stats Grid
          Text('TODAY AT A GLANCE', style: AppTypography.badge),
          const SizedBox(height: 12),
          GridView.count(
            crossAxisCount: isDesktop ? 4 : 2,
            shrinkWrap: true,
            physics: const NeverScrollableScrollPhysics(),
            crossAxisSpacing: 14,
            mainAxisSpacing: 14,
            childAspectRatio: isDesktop ? 1.4 : 1.2,
            children: [
              _buildStatCard(
                title: 'Daily Practice',
                value: '${dashboard.tasksDoneToday}/${dashboard.totalTasksToday}',
                subtitle: 'Tasks finished',
                icon: Icons.checklist_rtl,
                color: AppColors.primaryPurple,
              ),
              _buildStatCard(
                title: 'Workout Split',
                value: 'Push Day',
                subtitle: 'Chest & Shoulders',
                icon: Icons.fitness_center,
                color: AppColors.glowCyan,
              ),
              _buildStatCard(
                title: 'Calories Logged',
                value: '1,850 kcal',
                subtitle: 'Target: 2,400 kcal',
                icon: Icons.bolt,
                color: AppColors.warning,
              ),
              _buildStatCard(
                title: 'AI Companion',
                value: 'Synchronized',
                subtitle: 'No schedule conflicts',
                icon: Icons.auto_awesome,
                color: AppColors.success,
              ),
            ],
          ),
          const SizedBox(height: 24),
          // Philosophy Banner
          Container(
            padding: const EdgeInsets.all(20),
            decoration: BoxDecoration(
              gradient: LinearGradient(
                colors: [
                  AppColors.primaryPurple.withValues(alpha: 0.25),
                  AppColors.glowCyan.withValues(alpha: 0.1),
                ],
              ),
              borderRadius: BorderRadius.circular(18),
              border: Border.all(color: AppColors.glassBorder),
            ),
            child: Row(
              children: [
                const Icon(Icons.lightbulb_outline, color: AppColors.glowCyan, size: 28),
                const SizedBox(width: 16),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        AppConstants.appTagline,
                        style: AppTypography.cardTitle.copyWith(color: AppColors.white),
                      ),
                      const SizedBox(height: 4),
                      Text(
                        AppConstants.appSubtagline,
                        style: AppTypography.caption.copyWith(color: AppColors.lightViolet),
                      ),
                    ],
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildStatCard({
    required String title,
    required String value,
    required String subtitle,
    required IconData icon,
    required Color color,
  }) {
    return GlassContainer(
      padding: const EdgeInsets.all(16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Text(title, style: AppTypography.caption),
              Icon(icon, color: color, size: 20),
            ],
          ),
          Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                value,
                style: AppTypography.cardTitle.copyWith(fontSize: 18, fontWeight: FontWeight.bold),
              ),
              const SizedBox(height: 2),
              Text(subtitle, style: AppTypography.caption.copyWith(color: AppColors.secondaryText)),
            ],
          ),
        ],
      ),
    );
  }
}
