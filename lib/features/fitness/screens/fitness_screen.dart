import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../../core/constants/app_colors.dart';
import '../../../core/constants/app_typography.dart';
import '../../../core/widgets/glass_container.dart';
import '../../../core/widgets/interactive_anatomy.dart';
import '../../../shared/utils/responsive_layout.dart';
import '../providers/fitness_provider.dart';

class FitnessScreen extends StatelessWidget {
  const FitnessScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final fitness = context.watch<FitnessProvider>();
    final isDesktop = ResponsiveLayout.isDesktop(context);
    final exercises = fitness.filteredExercises;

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
                  Text('BIOMECHANICS & HYPERTROPHY', style: AppTypography.badge),
                  const SizedBox(height: 4),
                  Text('3D Anatomy & Fitness', style: AppTypography.heroTitle.copyWith(fontSize: 28)),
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
                  'Active Split: ${fitness.selectedSplit}',
                  style: AppTypography.caption.copyWith(color: AppColors.glowCyan),
                ),
              ),
            ],
          ),
          const SizedBox(height: 12),
          Text(
            'Interactive muscle targeting. Tap any muscle group on the 3D model to examine form cues, common biomechanical mistakes, and compound alternatives.',
            style: AppTypography.bodySecondary,
          ),
          const SizedBox(height: 24),
          // Desktop 2-column or Mobile stack
          if (isDesktop)
            Row(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                SizedBox(
                  width: 320,
                  child: InteractiveAnatomy(
                    selectedMuscle: fitness.selectedMuscle,
                    onMuscleSelected: (m) => fitness.selectMuscle(m),
                  ),
                ),
                const SizedBox(width: 24),
                Expanded(child: _buildExerciseList(context, fitness, exercises)),
              ],
            )
          else
            Column(
              children: [
                InteractiveAnatomy(
                  selectedMuscle: fitness.selectedMuscle,
                  onMuscleSelected: (m) => fitness.selectMuscle(m),
                ),
                const SizedBox(height: 24),
                _buildExerciseList(context, fitness, exercises),
              ],
            ),
        ],
      ),
    );
  }

  Widget _buildExerciseList(
    BuildContext context,
    FitnessProvider fitness,
    List<Map<String, dynamic>> exercises,
  ) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            Text(
              'TARGETED EXERCISES: ${fitness.selectedMuscle.toUpperCase()}',
              style: AppTypography.badge.copyWith(color: AppColors.glowCyan),
            ),
            Text(
              '${exercises.length} Exercises found',
              style: AppTypography.caption,
            ),
          ],
        ),
        const SizedBox(height: 14),
        if (exercises.isEmpty)
          GlassContainer(
            padding: const EdgeInsets.all(24),
            child: Text(
              'Select another muscle group or view full PPL routine.',
              style: AppTypography.bodySecondary,
            ),
          )
        else
          ...exercises.map((e) {
            return Padding(
              padding: const EdgeInsets.only(bottom: 14),
              child: GlassContainer(
                padding: const EdgeInsets.all(20),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        Text(e['name'], style: AppTypography.cardTitle.copyWith(fontSize: 18)),
                        Container(
                          padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                          decoration: BoxDecoration(
                            color: AppColors.primaryPurple.withValues(alpha: 0.2),
                            borderRadius: BorderRadius.circular(8),
                          ),
                          child: Text(
                            '${e['sets']} Sets × ${e['reps']} • Rest ${e['rest']}',
                            style: AppTypography.caption.copyWith(color: AppColors.lightViolet),
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 10),
                    Text(
                      'Form Cue: ${e['instructions']}',
                      style: AppTypography.bodySecondary.copyWith(color: AppColors.white),
                    ),
                    const SizedBox(height: 8),
                    Container(
                      padding: const EdgeInsets.all(10),
                      decoration: BoxDecoration(
                        color: AppColors.error.withValues(alpha: 0.1),
                        borderRadius: BorderRadius.circular(8),
                      ),
                      child: Row(
                        children: [
                          const Icon(Icons.warning_amber, size: 16, color: AppColors.warning),
                          const SizedBox(width: 8),
                          Expanded(
                            child: Text(
                              'Avoid: ${e['mistakes']}',
                              style: AppTypography.caption.copyWith(color: AppColors.warning),
                            ),
                          ),
                        ],
                      ),
                    ),
                    const SizedBox(height: 8),
                    Text(
                      'Alternative: ${e['alternative']}',
                      style: AppTypography.caption.copyWith(color: AppColors.secondaryText),
                    ),
                  ],
                ),
              ),
            );
          }),
      ],
    );
  }
}
