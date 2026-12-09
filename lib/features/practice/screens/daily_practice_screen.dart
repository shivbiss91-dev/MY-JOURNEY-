import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../../core/constants/app_colors.dart';
import '../../../core/constants/app_typography.dart';
import '../../../core/widgets/glass_container.dart';
import '../../../shared/utils/responsive_layout.dart';
import '../providers/practice_provider.dart';

class DailyPracticeScreen extends StatelessWidget {
  const DailyPracticeScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final practice = context.watch<PracticeProvider>();
    final tasks = practice.tasks;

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
                  Text('INTELLIGENT PRACTICE SYSTEM', style: AppTypography.badge),
                  const SizedBox(height: 4),
                  Text('Day ${practice.dayNumber} – Programming Mastery', style: AppTypography.heroTitle.copyWith(fontSize: 26)),
                ],
              ),
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 8),
                decoration: BoxDecoration(
                  color: Colors.orange.withValues(alpha: 0.15),
                  borderRadius: BorderRadius.circular(12),
                  border: Border.all(color: Colors.orange.withValues(alpha: 0.4)),
                ),
                child: Row(
                  children: [
                    const Icon(Icons.bolt, color: Colors.orange, size: 18),
                    const SizedBox(width: 4),
                    Text(
                      '${practice.streakDays} Day Streak 🔥',
                      style: AppTypography.caption.copyWith(color: Colors.orange, fontWeight: FontWeight.bold),
                    ),
                  ],
                ),
              ),
            ],
          ),
          const SizedBox(height: 8),
          Text(
            'Sustainable consistency beats unsustainable sprints. Missing a day is okay; the AI dynamically adapts your roadmap without guilt.',
            style: AppTypography.bodySecondary,
          ),
          const SizedBox(height: 24),
          // Progress Summary Banner
          GlassContainer(
            padding: const EdgeInsets.all(20),
            child: Row(
              children: [
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        '${practice.completedCount} of ${tasks.length} Daily Tasks Done',
                        style: AppTypography.cardTitle,
                      ),
                      const SizedBox(height: 8),
                      ClipRRect(
                        borderRadius: BorderRadius.circular(8),
                        child: LinearProgressIndicator(
                          value: practice.completedCount / tasks.length,
                          minHeight: 8,
                          backgroundColor: AppColors.secondaryBackground,
                          valueColor: const AlwaysStoppedAnimation<Color>(AppColors.glowCyan),
                        ),
                      ),
                    ],
                  ),
                ),
                const SizedBox(width: 24),
                Column(
                  children: [
                    Text('+300 XP', style: AppTypography.cardTitle.copyWith(color: AppColors.glowCyan)),
                    Text('On Day Completion', style: AppTypography.caption),
                  ],
                ),
              ],
            ),
          ),
          const SizedBox(height: 24),
          Text('TODAY\'S STRUCTURED ACTIVITIES', style: AppTypography.badge),
          const SizedBox(height: 12),
          ListView.builder(
            shrinkWrap: true,
            physics: const NeverScrollableScrollPhysics(),
            itemCount: tasks.length,
            itemBuilder: (context, idx) {
              final t = tasks[idx];
              return Container(
                margin: const EdgeInsets.only(bottom: 12),
                child: GlassContainer(
                  padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
                  borderColor: t.isCompleted ? AppColors.success.withValues(alpha: 0.5) : null,
                  child: Row(
                    children: [
                      Checkbox(
                        value: t.isCompleted,
                        activeColor: AppColors.success,
                        onChanged: (_) => practice.toggleTask(t.id),
                      ),
                      const SizedBox(width: 12),
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(
                              t.title,
                              style: AppTypography.bodyPrimary.copyWith(
                                decoration: t.isCompleted ? TextDecoration.lineThrough : null,
                                color: t.isCompleted ? AppColors.secondaryText : AppColors.white,
                              ),
                            ),
                            const SizedBox(height: 4),
                            Text(
                              '${t.category} • ${t.estimatedMinutes} mins',
                              style: AppTypography.caption.copyWith(color: AppColors.lightViolet),
                            ),
                          ],
                        ),
                      ),
                      if (t.isCompleted)
                        const Icon(Icons.check_circle, color: AppColors.success, size: 20),
                    ],
                  ),
                ),
              );
            },
          ),
        ],
      ),
    );
  }
}
