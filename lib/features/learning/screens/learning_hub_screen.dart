import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../../core/constants/app_colors.dart';
import '../../../core/constants/app_typography.dart';
import '../../../core/widgets/glass_container.dart';
import '../../../shared/utils/responsive_layout.dart';
import '../providers/learning_provider.dart';

class LearningHubScreen extends StatelessWidget {
  const LearningHubScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final learning = context.watch<LearningProvider>();
    final resources = learning.resources;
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
                  Text('LEGITIMATE & VERIFIED FREE EDUCATION', style: AppTypography.badge),
                  const SizedBox(height: 4),
                  Text('Learning Resource Hub', style: AppTypography.heroTitle.copyWith(fontSize: 28)),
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
                  '100% Free Legitimate Content',
                  style: AppTypography.caption.copyWith(color: AppColors.success, fontWeight: FontWeight.bold),
                ),
              ),
            ],
          ),
          const SizedBox(height: 8),
          Text(
            'Official educational courses from SWAYAM/NPTEL, Infosys Springboard, freeCodeCamp, Microsoft Learn, Cisco and Khan Academy. Never pay for predatory certificates.',
            style: AppTypography.bodySecondary,
          ),
          const SizedBox(height: 20),
          // Search Box
          TextField(
            onChanged: (val) => learning.setSearchQuery(val),
            decoration: const InputDecoration(
              hintText: 'Search courses by skill, language, or platform...',
              prefixIcon: Icon(Icons.search, color: AppColors.lightViolet),
            ),
          ),
          const SizedBox(height: 20),
          // Resource Cards Grid
          GridView.builder(
            shrinkWrap: true,
            physics: const NeverScrollableScrollPhysics(),
            itemCount: resources.length,
            gridDelegate: SliverGridDelegateWithFixedCrossAxisCount(
              crossAxisCount: isDesktop ? 2 : 1,
              crossAxisSpacing: 16,
              mainAxisSpacing: 16,
              childAspectRatio: isDesktop ? 1.8 : 1.35,
            ),
            itemBuilder: (context, idx) {
              final r = resources[idx];
              return GlassContainer(
                padding: const EdgeInsets.all(20),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Row(
                          mainAxisAlignment: MainAxisAlignment.spaceBetween,
                          children: [
                            Container(
                              padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                              decoration: BoxDecoration(
                                color: AppColors.primaryPurple.withValues(alpha: 0.2),
                                borderRadius: BorderRadius.circular(8),
                              ),
                              child: Text(
                                r['provider'],
                                style: AppTypography.badge.copyWith(color: AppColors.lightViolet),
                              ),
                            ),
                            if (r['hasCertificate'] == true)
                              Container(
                                padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                                decoration: BoxDecoration(
                                  color: AppColors.success.withValues(alpha: 0.15),
                                  borderRadius: BorderRadius.circular(6),
                                ),
                                child: Row(
                                  children: [
                                    const Icon(Icons.verified, size: 12, color: AppColors.success),
                                    const SizedBox(width: 4),
                                    Text(
                                      'Verified Certificate',
                                      style: AppTypography.caption.copyWith(
                                        color: AppColors.success,
                                        fontSize: 10,
                                      ),
                                    ),
                                  ],
                                ),
                              ),
                          ],
                        ),
                        const SizedBox(height: 12),
                        Text(r['title'], style: AppTypography.cardTitle.copyWith(fontSize: 16)),
                        const SizedBox(height: 8),
                        Text(
                          r['description'],
                          maxLines: 3,
                          overflow: TextOverflow.ellipsis,
                          style: AppTypography.bodySecondary.copyWith(fontSize: 13),
                        ),
                      ],
                    ),
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        Text(
                          '${r['level']} • ${r['duration']}',
                          style: AppTypography.caption.copyWith(color: AppColors.secondaryText),
                        ),
                        TextButton.icon(
                          icon: const Icon(Icons.open_in_new, size: 14, color: AppColors.glowCyan),
                          label: Text(
                            'Open Platform',
                            style: AppTypography.caption.copyWith(
                              color: AppColors.glowCyan,
                              fontWeight: FontWeight.bold,
                            ),
                          ),
                          onPressed: () {
                            ScaffoldMessenger.of(context).showSnackBar(
                              SnackBar(
                                content: Text('Direct portal URL: ${r['url']}'),
                                backgroundColor: AppColors.darkCard,
                              ),
                            );
                          },
                        ),
                      ],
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
