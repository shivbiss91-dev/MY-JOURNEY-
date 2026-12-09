import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../../core/constants/app_colors.dart';
import '../../../core/constants/app_typography.dart';
import '../../../core/services/mock_data_service.dart';
import '../../../core/widgets/animated_particles.dart';
import '../../../core/widgets/glass_container.dart';
import '../../../core/widgets/glow_button.dart';
import '../../dashboard/screens/main_navigation_shell.dart';
import '../providers/onboarding_provider.dart';

class OnboardingFlowScreen extends StatefulWidget {
  const OnboardingFlowScreen({super.key});

  @override
  State<OnboardingFlowScreen> createState() => _OnboardingFlowScreenState();
}

class _OnboardingFlowScreenState extends State<OnboardingFlowScreen> {
  final _nameCtrl = TextEditingController(text: 'Explorer');
  final _ageCtrl = TextEditingController(text: '22');
  final _eduCtrl = TextEditingController(text: 'Bachelor of Technology');
  final _occCtrl = TextEditingController(text: 'Student / Aspiring Engineer');
  final _searchCtrl = TextEditingController();

  @override
  void dispose() {
    _nameCtrl.dispose();
    _ageCtrl.dispose();
    _eduCtrl.dispose();
    _occCtrl.dispose();
    _searchCtrl.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final onboarding = context.watch<OnboardingProvider>();
    final step = onboarding.currentStep;

    return Scaffold(
      body: AnimatedParticlesBackground(
        child: SafeArea(
          child: Column(
            children: [
              // Header & Progress
              Padding(
                padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 16),
                child: Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text('DISCOVERY & SETUP', style: AppTypography.badge),
                        const SizedBox(height: 4),
                        Text(
                          _getStepTitle(step),
                          style: AppTypography.cardTitle.copyWith(fontSize: 20),
                        ),
                      ],
                    ),
                    Text(
                      'Step ${step + 1} of 4',
                      style: AppTypography.caption.copyWith(color: AppColors.glowCyan),
                    ),
                  ],
                ),
              ),
              // Progress Bar
              Padding(
                padding: const EdgeInsets.symmetric(horizontal: 24),
                child: ClipRRect(
                  borderRadius: BorderRadius.circular(6),
                  child: LinearProgressIndicator(
                    value: (step + 1) / 4,
                    backgroundColor: AppColors.secondaryBackground,
                    valueColor: const AlwaysStoppedAnimation<Color>(AppColors.primaryPurple),
                    minHeight: 6,
                  ),
                ),
              ),
              const SizedBox(height: 12),
              // Step Content
              Expanded(
                child: SingleChildScrollView(
                  padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 12),
                  child: Center(
                    child: ConstrainedBox(
                      constraints: const BoxConstraints(maxWidth: 800),
                      child: _buildCurrentStep(step, onboarding),
                    ),
                  ),
                ),
              ),
              // Bottom Action Bar
              Padding(
                padding: const EdgeInsets.all(24),
                child: ConstrainedBox(
                  constraints: const BoxConstraints(maxWidth: 800),
                  child: Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      if (step > 0)
                        OutlinedButton(
                          onPressed: () => onboarding.previousStep(),
                          style: OutlinedButton.styleFrom(
                            side: const BorderSide(color: AppColors.glassBorder),
                            padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 14),
                            shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
                          ),
                          child: Text('Back', style: AppTypography.buttonText),
                        )
                      else
                        const SizedBox.shrink(),
                      GlowButton(
                        text: step == 3 ? 'Launch My Journey ✦' : 'Continue ➔',
                        onPressed: () async {
                          if (step == 0) {
                            onboarding.updateBasicInfo(
                              name: _nameCtrl.text,
                              age: int.tryParse(_ageCtrl.text) ?? 22,
                              education: _eduCtrl.text,
                              occupation: _occCtrl.text,
                            );
                            onboarding.nextStep();
                          } else if (step < 3) {
                            onboarding.nextStep();
                          } else {
                            await onboarding.completeOnboarding();
                            if (!mounted) return;
                            Navigator.of(context).pushReplacement(
                              MaterialPageRoute(builder: (_) => const MainNavigationShell()),
                            );
                          }
                        },
                      ),
                    ],
                  ),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }

  String _getStepTitle(int step) {
    switch (step) {
      case 0:
        return 'Personal Background';
      case 1:
        return 'Experience & Available Hours';
      case 2:
        return 'Career & Field Discovery';
      case 3:
        return 'Goals & Fitness Ambition';
      default:
        return '';
    }
  }

  Widget _buildCurrentStep(int step, OnboardingProvider onboarding) {
    switch (step) {
      case 0:
        return _buildStep1Profile();
      case 1:
        return _buildStep2Experience(onboarding);
      case 2:
        return _buildStep3Careers(onboarding);
      case 3:
        return _buildStep4Goals(onboarding);
      default:
        return const SizedBox.shrink();
    }
  }

  Widget _buildStep1Profile() {
    return GlassContainer(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text('Tell us about yourself', style: AppTypography.cardTitle),
          const SizedBox(height: 6),
          Text(
            'This allows our AI to personalize your daily pace and recommendations.',
            style: AppTypography.bodySecondary,
          ),
          const SizedBox(height: 20),
          TextField(
            controller: _nameCtrl,
            decoration: const InputDecoration(labelText: 'Full Name'),
          ),
          const SizedBox(height: 16),
          TextField(
            controller: _ageCtrl,
            keyboardType: TextInputType.number,
            decoration: const InputDecoration(labelText: 'Age'),
          ),
          const SizedBox(height: 16),
          TextField(
            controller: _eduCtrl,
            decoration: const InputDecoration(labelText: 'Educational Background'),
          ),
          const SizedBox(height: 16),
          TextField(
            controller: _occCtrl,
            decoration: const InputDecoration(labelText: 'Current Occupation / Status'),
          ),
        ],
      ),
    );
  }

  Widget _buildStep2Experience(OnboardingProvider onboarding) {
    final levels = ['Beginner', 'Intermediate', 'Advanced', 'Career Pivot'];
    final hours = [1.0, 2.0, 3.0, 4.0, 5.0];

    return GlassContainer(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text('Skill Level & Daily Investment', style: AppTypography.cardTitle),
          const SizedBox(height: 6),
          Text(
            'How much time can you consistently dedicate to skill acquisition daily?',
            style: AppTypography.bodySecondary,
          ),
          const SizedBox(height: 24),
          Text('CURRENT EXPERIENCE LEVEL', style: AppTypography.badge),
          const SizedBox(height: 12),
          Wrap(
            spacing: 12,
            runSpacing: 12,
            children: levels.map((lvl) {
              final isSel = onboarding.profile.experienceLevel == lvl;
              return ChoiceChip(
                label: Text(lvl),
                selected: isSel,
                onSelected: (_) => onboarding.updateExperience(
                  level: lvl,
                  hours: onboarding.profile.dailyLearningHours,
                ),
                selectedColor: AppColors.primaryPurple,
                backgroundColor: AppColors.secondaryBackground,
                labelStyle: AppTypography.caption.copyWith(
                  color: isSel ? AppColors.white : AppColors.secondaryText,
                  fontWeight: FontWeight.bold,
                ),
              );
            }).toList(),
          ),
          const SizedBox(height: 28),
          Text('DAILY LEARNING TIME', style: AppTypography.badge),
          const SizedBox(height: 12),
          Wrap(
            spacing: 12,
            runSpacing: 12,
            children: hours.map((h) {
              final isSel = onboarding.profile.dailyLearningHours == h;
              return ChoiceChip(
                label: Text('$h ${h == 1 ? 'Hour' : 'Hours'} / day'),
                selected: isSel,
                onSelected: (_) => onboarding.updateExperience(
                  level: onboarding.profile.experienceLevel,
                  hours: h,
                ),
                selectedColor: AppColors.glowCyan.withValues(alpha: 0.3),
                backgroundColor: AppColors.secondaryBackground,
                labelStyle: AppTypography.caption.copyWith(
                  color: isSel ? AppColors.glowCyan : AppColors.secondaryText,
                  fontWeight: FontWeight.bold,
                ),
              );
            }).toList(),
          ),
        ],
      ),
    );
  }

  Widget _buildStep3Careers(OnboardingProvider onboarding) {
    final query = _searchCtrl.text.toLowerCase();
    const categories = MockDataService.careerCategories;

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        TextField(
          controller: _searchCtrl,
          onChanged: (val) => setState(() {}),
          decoration: InputDecoration(
            hintText: 'Search 50+ career fields (AI, Doctor, Pilot, Design, Law...)',
            prefixIcon: const Icon(Icons.search, color: AppColors.lightViolet),
            suffixIcon: _searchCtrl.text.isNotEmpty
                ? IconButton(
                    icon: const Icon(Icons.clear, color: AppColors.secondaryText),
                    onPressed: () {
                      _searchCtrl.clear();
                      setState(() {});
                    },
                  )
                : null,
          ),
        ),
        const SizedBox(height: 16),
        ...categories.map((cat) {
          final careers = (cat['careers'] as List<String>).where((c) {
            if (query.isEmpty) return true;
            return c.toLowerCase().contains(query) ||
                (cat['name'] as String).toLowerCase().contains(query);
          }).toList();

          if (careers.isEmpty) return const SizedBox.shrink();

          return Padding(
            padding: const EdgeInsets.only(bottom: 20),
            child: GlassContainer(
              padding: const EdgeInsets.all(16),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    children: [
                      const Icon(Icons.stars, color: AppColors.glowCyan, size: 18),
                      const SizedBox(width: 8),
                      Text(cat['name'], style: AppTypography.cardTitle.copyWith(fontSize: 16)),
                    ],
                  ),
                  const SizedBox(height: 12),
                  Wrap(
                    spacing: 8,
                    runSpacing: 8,
                    children: careers.map((car) {
                      final isSelected = onboarding.profile.selectedInterests.contains(car);
                      final isPrimary = onboarding.profile.primaryCareer == car;

                      return FilterChip(
                        label: Row(
                          mainAxisSize: MainAxisSize.min,
                          children: [
                            Text(car),
                            if (isPrimary) ...[
                              const SizedBox(width: 4),
                              const Icon(Icons.check_circle, size: 14, color: AppColors.glowCyan),
                            ],
                          ],
                        ),
                        selected: isSelected,
                        onSelected: (_) {
                          onboarding.toggleInterest(car);
                          if (!isSelected) {
                            onboarding.setPrimaryCareer(car);
                          }
                        },
                        selectedColor: AppColors.primaryPurple.withValues(alpha: 0.5),
                        backgroundColor: AppColors.secondaryBackground,
                        side: BorderSide(
                          color: isPrimary ? AppColors.glowCyan : AppColors.glassBorder,
                          width: isPrimary ? 1.5 : 1,
                        ),
                        labelStyle: AppTypography.caption.copyWith(
                          color: isSelected ? AppColors.white : AppColors.secondaryText,
                          fontWeight: isPrimary ? FontWeight.bold : FontWeight.normal,
                        ),
                      );
                    }).toList(),
                  ),
                ],
              ),
            ),
          );
        }),
      ],
    );
  }

  Widget _buildStep4Goals(OnboardingProvider onboarding) {
    final fitnessOptions = [
      'Muscle Building',
      'Weight Loss & Leanness',
      'Strength & Powerlifting',
      'Endurance & Cardio',
      'General Mobility & Longevity',
    ];

    return GlassContainer(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text('Harmonize Life & Fitness Goals', style: AppTypography.cardTitle),
          const SizedBox(height: 6),
          Text(
            'The central coordinator integrates your career roadmap with your health and life routines.',
            style: AppTypography.bodySecondary,
          ),
          const SizedBox(height: 20),
          Text('PRIMARY FITNESS FOCUS', style: AppTypography.badge),
          const SizedBox(height: 12),
          Column(
            children: fitnessOptions.map((opt) {
              final isSel = onboarding.profile.fitnessGoal == opt;
              return Container(
                margin: const EdgeInsets.only(bottom: 8),
                decoration: BoxDecoration(
                  color: isSel
                      ? AppColors.primaryPurple.withValues(alpha: 0.25)
                      : AppColors.secondaryBackground,
                  borderRadius: BorderRadius.circular(12),
                  border: Border.all(
                    color: isSel ? AppColors.glowCyan : AppColors.glassBorder,
                  ),
                ),
                child: RadioListTile<String>(
                  value: opt,
                  groupValue: onboarding.profile.fitnessGoal,
                  onChanged: (val) {
                    if (val != null) onboarding.updateFitnessGoal(val);
                  },
                  activeColor: AppColors.glowCyan,
                  title: Text(opt, style: AppTypography.bodyPrimary),
                ),
              );
            }).toList(),
          ),
        ],
      ),
    );
  }
}
