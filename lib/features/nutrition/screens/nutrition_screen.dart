import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../../core/constants/app_colors.dart';
import '../../../core/constants/app_typography.dart';
import '../../../core/widgets/glass_container.dart';
import '../../../shared/utils/responsive_layout.dart';
import '../providers/nutrition_provider.dart';

class NutritionScreen extends StatelessWidget {
  const NutritionScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final nutrition = context.watch<NutritionProvider>();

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
                  Text('MACRONUTRIENT & METABOLISM TRACKER', style: AppTypography.badge),
                  const SizedBox(height: 4),
                  Text('Nutrition & Fueling', style: AppTypography.heroTitle.copyWith(fontSize: 28)),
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
                  '${nutrition.totalCalories} / ${nutrition.targetCalories} kcal',
                  style: AppTypography.caption.copyWith(color: AppColors.glowCyan, fontWeight: FontWeight.bold),
                ),
              ),
            ],
          ),
          const SizedBox(height: 24),
          // Macro Progress Summary
          GlassContainer(
            padding: const EdgeInsets.all(22),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text('DAILY MACROS CONSUMED', style: AppTypography.cardTitle),
                const SizedBox(height: 16),
                _buildMacroBar('Protein', nutrition.totalProtein, nutrition.targetProtein, 'g', AppColors.glowCyan),
                const SizedBox(height: 12),
                _buildMacroBar('Carbohydrates', nutrition.totalCarbs, nutrition.targetCarbs, 'g', AppColors.primaryPurple),
                const SizedBox(height: 12),
                _buildMacroBar('Healthy Fats', nutrition.totalFat, nutrition.targetFat, 'g', Colors.amber),
                const SizedBox(height: 20),
                const Divider(color: AppColors.glassBorder),
                const SizedBox(height: 12),
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Row(
                      children: [
                        const Icon(Icons.water_drop, color: AppColors.glowCyan),
                        const SizedBox(width: 8),
                        Text('Water Intake: ${nutrition.waterLiters.toStringAsFixed(1)}L / 3.5L', style: AppTypography.bodyPrimary),
                      ],
                    ),
                    ElevatedButton.icon(
                      icon: const Icon(Icons.add, size: 14),
                      label: const Text('+250ml'),
                      style: ElevatedButton.styleFrom(
                        padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 8),
                      ),
                      onPressed: () => nutrition.addWater(0.25),
                    ),
                  ],
                ),
              ],
            ),
          ),
          const SizedBox(height: 24),
          // Logged Meals
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Text('MEAL LOG', style: AppTypography.badge),
              TextButton.icon(
                icon: const Icon(Icons.add, color: AppColors.glowCyan, size: 16),
                label: Text('Log Meal', style: AppTypography.caption.copyWith(color: AppColors.glowCyan)),
                onPressed: () {
                  ScaffoldMessenger.of(context).showSnackBar(
                    const SnackBar(content: Text('Quick log added to today’s diary!')),
                  );
                },
              ),
            ],
          ),
          const SizedBox(height: 12),
          ListView.builder(
            shrinkWrap: true,
            physics: const NeverScrollableScrollPhysics(),
            itemCount: nutrition.meals.length,
            itemBuilder: (context, idx) {
              final m = nutrition.meals[idx];
              return Padding(
                padding: const EdgeInsets.only(bottom: 12),
                child: GlassContainer(
                  padding: const EdgeInsets.all(16),
                  child: Row(
                    children: [
                      Container(
                        padding: const EdgeInsets.all(10),
                        decoration: BoxDecoration(
                          color: AppColors.secondaryBackground,
                          borderRadius: BorderRadius.circular(10),
                        ),
                        child: const Icon(Icons.restaurant, color: AppColors.lightViolet, size: 20),
                      ),
                      const SizedBox(width: 14),
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(m.name, style: AppTypography.cardTitle.copyWith(fontSize: 15)),
                            const SizedBox(height: 2),
                            Text(
                              '${m.category} • ${m.calories} kcal',
                              style: AppTypography.caption.copyWith(color: AppColors.glowCyan),
                            ),
                          ],
                        ),
                      ),
                      Text(
                        'P: ${m.proteinGrams.toInt()}g | C: ${m.carbGrams.toInt()}g | F: ${m.fatGrams.toInt()}g',
                        style: AppTypography.caption.copyWith(color: AppColors.secondaryText),
                      ),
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

  Widget _buildMacroBar(String name, double current, double target, String unit, Color color) {
    final ratio = (current / target).clamp(0.0, 1.0);
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            Text(name, style: AppTypography.bodyPrimary),
            Text(
              '${current.toInt()} / ${target.toInt()} $unit',
              style: AppTypography.caption.copyWith(fontWeight: FontWeight.bold),
            ),
          ],
        ),
        const SizedBox(height: 6),
        ClipRRect(
          borderRadius: BorderRadius.circular(6),
          child: LinearProgressIndicator(
            value: ratio,
            minHeight: 8,
            backgroundColor: AppColors.secondaryBackground,
            valueColor: AlwaysStoppedAnimation<Color>(color),
          ),
        ),
      ],
    );
  }
}
