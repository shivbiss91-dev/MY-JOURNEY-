import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../../core/constants/app_colors.dart';
import '../../../core/constants/app_typography.dart';
import '../../../core/widgets/glass_container.dart';
import '../../../shared/utils/responsive_layout.dart';
import '../providers/career_provider.dart';

class CareerRoadmapScreen extends StatelessWidget {
  const CareerRoadmapScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final careerProv = context.watch<CareerProvider>();
    final stages = careerProv.stages;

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
                  Text('CAREER ROADMAP & EVOLUTION', style: AppTypography.badge),
                  const SizedBox(height: 4),
                  Text(
                    careerProv.activeCareer,
                    style: AppTypography.heroTitle.copyWith(fontSize: 28),
                  ),
                ],
              ),
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 8),
                decoration: BoxDecoration(
                  color: AppColors.secondaryBackground,
                  borderRadius: BorderRadius.circular(12),
                  border: Border.all(color: AppColors.glassBorder),
                ),
                child: Text(
                  '9 Progressive Stages',
                  style: AppTypography.caption.copyWith(color: AppColors.glowCyan),
                ),
              ),
            ],
          ),
          const SizedBox(height: 12),
          Text(
            careerProv.roadmapData['overview'] ?? '',
            style: AppTypography.bodySecondary,
          ),
          const SizedBox(height: 28),
          // Constellation Timeline Stages
          ListView.builder(
            shrinkWrap: true,
            physics: const NeverScrollableScrollPhysics(),
            itemCount: stages.length,
            itemBuilder: (context, idx) {
              final stage = stages[idx];
              final isCompleted = stage['status'] == 'completed';
              final isInProgress = stage['status'] == 'in_progress';

              return Padding(
                padding: const EdgeInsets.only(bottom: 20),
                child: Row(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    // Constellation node indicator
                    Column(
                      children: [
                        Container(
                          width: 36,
                          height: 36,
                          decoration: BoxDecoration(
                            shape: BoxShape.circle,
                            color: isCompleted
                                ? AppColors.success
                                : isInProgress
                                    ? AppColors.glowCyan
                                    : AppColors.secondaryBackground,
                            border: Border.all(
                              color: isInProgress ? AppColors.white : AppColors.glassBorder,
                              width: isInProgress ? 2 : 1,
                            ),
                            boxShadow: [
                              if (isInProgress)
                                BoxShadow(
                                  color: AppColors.glowCyan.withValues(alpha: 0.6),
                                  blurRadius: 14,
                                ),
                            ],
                          ),
                          child: Center(
                            child: isCompleted
                                ? const Icon(Icons.check, size: 18, color: Colors.black)
                                : Text(
                                    '${stage['number']}',
                                    style: AppTypography.caption.copyWith(
                                      fontWeight: FontWeight.bold,
                                      color: isInProgress ? Colors.black : AppColors.white,
                                    ),
                                  ),
                          ),
                        ),
                        if (idx < stages.length - 1)
                          Container(
                            width: 2,
                            height: 60,
                            color: isCompleted
                                ? AppColors.success.withValues(alpha: 0.5)
                                : AppColors.glassBorder,
                          ),
                      ],
                    ),
                    const SizedBox(width: 16),
                    // Stage details card
                    Expanded(
                      child: GlassContainer(
                        padding: const EdgeInsets.all(18),
                        borderColor: isInProgress ? AppColors.glowCyan.withValues(alpha: 0.6) : null,
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Row(
                              mainAxisAlignment: MainAxisAlignment.spaceBetween,
                              children: [
                                Expanded(
                                  child: Text(
                                    stage['title'],
                                    style: AppTypography.cardTitle.copyWith(fontSize: 17),
                                  ),
                                ),
                                Container(
                                  padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                                  decoration: BoxDecoration(
                                    color: isCompleted
                                        ? AppColors.success.withValues(alpha: 0.2)
                                        : isInProgress
                                            ? AppColors.glowCyan.withValues(alpha: 0.2)
                                            : AppColors.secondaryBackground,
                                    borderRadius: BorderRadius.circular(8),
                                  ),
                                  child: Text(
                                    isCompleted
                                        ? 'COMPLETED'
                                        : isInProgress
                                            ? 'CURRENT STAGE'
                                            : 'UPCOMING',
                                    style: AppTypography.badge.copyWith(
                                      fontSize: 10,
                                      color: isCompleted
                                          ? AppColors.success
                                          : isInProgress
                                              ? AppColors.glowCyan
                                              : AppColors.secondaryText,
                                    ),
                                  ),
                                ),
                              ],
                            ),
                            const SizedBox(height: 8),
                            Text(
                              stage['description'],
                              style: AppTypography.bodySecondary,
                            ),
                            const SizedBox(height: 12),
                            Row(
                              children: [
                                const Icon(Icons.schedule, size: 14, color: AppColors.lightViolet),
                                const SizedBox(width: 4),
                                Text(
                                  'Est. Duration: ${stage['estimatedWeeks']} Weeks',
                                  style: AppTypography.caption.copyWith(color: AppColors.lightViolet),
                                ),
                              ],
                            ),
                          ],
                        ),
                      ),
                    ),
                  ],
                ),
              );
            },
          ),
        ],
      ),
    );
  }
}
