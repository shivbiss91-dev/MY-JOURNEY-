import 'package:flutter/material.dart';
import '../../../core/constants/app_colors.dart';
import '../../../core/constants/app_typography.dart';
import '../../../core/widgets/glass_container.dart';
import '../../../shared/utils/responsive_layout.dart';

class AnalyticsDashboardScreen extends StatelessWidget {
  const AnalyticsDashboardScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final isDesktop = ResponsiveLayout.isDesktop(context);

    return SingleChildScrollView(
      padding: EdgeInsets.symmetric(
        horizontal: ResponsiveLayout.horizontalPadding(context),
        vertical: 24,
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text('EVIDENCE-BASED PROGRESS VELOCITY', style: AppTypography.badge),
                  const SizedBox(height: 4),
                  Text('Progress Analytics', style: AppTypography.heroTitle.copyWith(fontSize: 28)),
                ],
              ),
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 8),
                decoration: BoxDecoration(
                  color: AppColors.success.withValues(alpha: 0.15),
                  borderRadius: BorderRadius.circular(12),
                  border: Border.all(color: AppColors.success.withValues(alpha: 0.4)),
                ),
                child: Text(
                  '+18% Consistency vs Last Month',
                  style: AppTypography.caption.copyWith(color: AppColors.success, fontWeight: FontWeight.bold),
                ),
              ),
            ],
          ),
          const SizedBox(height: 24),
          // Metric Cards Grid
          GridView.count(
            crossAxisCount: isDesktop ? 4 : 2,
            shrinkWrap: true,
            physics: const NeverScrollableScrollPhysics(),
            crossAxisSpacing: 14,
            mainAxisSpacing: 14,
            childAspectRatio: isDesktop ? 1.5 : 1.3,
            children: [
              _buildMetricCard('Total XP Earned', '1,240 XP', 'Level 5 Architect', AppColors.glowCyan),
              _buildMetricCard('Daily Streak', '14 Days', 'Personal Record', Colors.orange),
              _buildMetricCard('Learning Hours', '48.5 hrs', 'This month', AppColors.primaryPurple),
              _buildMetricCard('Tasks Finished', '84 Tasks', '92% completion rate', AppColors.success),
            ],
          ),
          const SizedBox(height: 24),
          // Weekly Activity Breakdown
          GlassContainer(
            padding: const EdgeInsets.all(22),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text('WEEKLY VELOCITY BREAKDOWN', style: AppTypography.cardTitle),
                const SizedBox(height: 8),
                Text(
                  'Recorded hours distributed across Career Coding, Fitness Biomechanics, and Habit Consistency.',
                  style: AppTypography.bodySecondary,
                ),
                const SizedBox(height: 20),
                _buildVelocityRow('Mon', 0.85, '3.2 hrs'),
                const SizedBox(height: 10),
                _buildVelocityRow('Tue', 0.95, '4.0 hrs'),
                const SizedBox(height: 10),
                _buildVelocityRow('Wed', 0.70, '2.5 hrs'),
                const SizedBox(height: 10),
                _buildVelocityRow('Thu', 0.90, '3.8 hrs'),
                const SizedBox(height: 10),
                _buildVelocityRow('Fri', 0.80, '3.0 hrs'),
                const SizedBox(height: 10),
                _buildVelocityRow('Sat', 1.0, '4.5 hrs (Peak)'),
                const SizedBox(height: 10),
                _buildVelocityRow('Sun', 0.65, '2.0 hrs (Active Recovery)'),
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildMetricCard(String title, String val, String subtitle, Color color) {
    return GlassContainer(
      padding: const EdgeInsets.all(16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Text(title, style: AppTypography.caption),
          Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(val, style: AppTypography.cardTitle.copyWith(fontSize: 22, color: color)),
              const SizedBox(height: 4),
              Text(subtitle, style: AppTypography.caption.copyWith(color: AppColors.secondaryText)),
            ],
          ),
        ],
      ),
    );
  }

  Widget _buildVelocityRow(String day, double ratio, String label) {
    return Row(
      children: [
        SizedBox(
          width: 38,
          child: Text(day, style: AppTypography.caption.copyWith(fontWeight: FontWeight.bold)),
        ),
        const SizedBox(width: 12),
        Expanded(
          child: ClipRRect(
            borderRadius: BorderRadius.circular(6),
            child: LinearProgressIndicator(
              value: ratio,
              minHeight: 10,
              backgroundColor: AppColors.secondaryBackground,
              valueColor: const AlwaysStoppedAnimation<Color>(AppColors.glowCyan),
            ),
          ),
        ),
        const SizedBox(width: 16),
        SizedBox(
          width: 140,
          child: Text(label, style: AppTypography.caption),
        ),
      ],
    );
  }
}
