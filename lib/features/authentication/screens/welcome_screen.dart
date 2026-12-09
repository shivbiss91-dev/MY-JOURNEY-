import 'package:flutter/material.dart';
import '../../../core/constants/app_colors.dart';
import '../../../core/constants/app_constants.dart';
import '../../../core/constants/app_typography.dart';
import '../../../core/widgets/animated_particles.dart';
import '../../../core/widgets/glow_button.dart';
import '../../../core/widgets/three_d_sphere.dart';
import '../../../shared/utils/responsive_layout.dart';
import 'login_screen.dart';
import 'register_screen.dart';

class WelcomeScreen extends StatelessWidget {
  const WelcomeScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final isDesktop = ResponsiveLayout.isDesktop(context);

    return Scaffold(
      body: AnimatedParticlesBackground(
        child: SafeArea(
          child: Center(
            child: SingleChildScrollView(
              padding: EdgeInsets.symmetric(
                horizontal: ResponsiveLayout.horizontalPadding(context),
                vertical: 24,
              ),
              child: ConstrainedBox(
                constraints: const BoxConstraints(maxWidth: 1200),
                child: isDesktop
                    ? Row(
                        children: [
                          Expanded(child: _buildHeroText(context)),
                          const SizedBox(width: 48),
                          Expanded(child: _build3DHeroSphere()),
                        ],
                      )
                    : Column(
                        mainAxisAlignment: MainAxisAlignment.center,
                        children: [
                          _build3DHeroSphere(),
                          const SizedBox(height: 32),
                          _buildHeroText(context),
                        ],
                      ),
              ),
            ),
          ),
        ),
      ),
    );
  }

  Widget _build3DHeroSphere() {
    return Center(
      child: Column(
        mainAxisSize: MainAxisSize.min,
        children: [
          const ThreeDSphere(radius: 125, pointCount: 135),
          const SizedBox(height: 16),
          Container(
            padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 6),
            decoration: BoxDecoration(
              color: AppColors.darkCard.withValues(alpha: 0.8),
              borderRadius: BorderRadius.circular(20),
              border: Border.all(color: AppColors.glassBorder),
            ),
            child: Row(
              mainAxisSize: MainAxisSize.min,
              children: [
                const Icon(Icons.touch_app, size: 14, color: AppColors.glowCyan),
                const SizedBox(width: 6),
                Text(
                  'Drag to rotate 3D Growth Sphere',
                  style: AppTypography.caption.copyWith(color: AppColors.glowCyan),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildHeroText(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      mainAxisSize: MainAxisSize.min,
      children: [
        Container(
          padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
          decoration: BoxDecoration(
            color: AppColors.primaryPurple.withValues(alpha: 0.2),
            borderRadius: BorderRadius.circular(20),
            border: Border.all(color: AppColors.lightViolet.withValues(alpha: 0.4)),
          ),
          child: Text(
            '✦ AI-POWERED 3D ECOSYSTEM',
            style: AppTypography.badge,
          ),
        ),
        const SizedBox(height: 16),
        Text(
          AppConstants.appName,
          style: AppTypography.heroTitle.copyWith(
            fontSize: 44,
            foreground: Paint()
              ..shader = AppColors.primaryGradient.createShader(
                const Rect.fromLTWH(0, 0, 300, 70),
              ),
          ),
        ),
        const SizedBox(height: 12),
        Text(
          AppConstants.welcomeHeroHeading,
          style: AppTypography.sectionTitle.copyWith(fontSize: 28),
        ),
        const SizedBox(height: 16),
        Text(
          AppConstants.welcomeHeroDesc,
          style: AppTypography.bodyPrimary.copyWith(
            color: AppColors.secondaryText,
            fontSize: 16,
          ),
        ),
        const SizedBox(height: 12),
        Container(
          padding: const EdgeInsets.all(12),
          decoration: BoxDecoration(
            color: AppColors.secondaryBackground.withValues(alpha: 0.6),
            borderRadius: BorderRadius.circular(12),
            border: Border.all(color: AppColors.glassBorder.withValues(alpha: 0.5)),
          ),
          child: Text(
            '"${AppConstants.appTagline}\n${AppConstants.appSubtagline}"',
            style: AppTypography.caption.copyWith(
              color: AppColors.lightViolet,
              fontStyle: FontStyle.italic,
              height: 1.4,
            ),
          ),
        ),
        const SizedBox(height: 32),
        Wrap(
          spacing: 16,
          runSpacing: 16,
          children: [
            GlowButton(
              text: 'Get Started',
              icon: Icons.rocket_launch,
              onPressed: () {
                Navigator.of(context).push(
                  MaterialPageRoute(builder: (_) => const RegisterScreen()),
                );
              },
            ),
            OutlinedButton(
              onPressed: () {
                Navigator.of(context).push(
                  MaterialPageRoute(builder: (_) => const LoginScreen()),
                );
              },
              style: OutlinedButton.styleFrom(
                foregroundColor: AppColors.white,
                side: const BorderSide(color: AppColors.glassBorder, width: 1.5),
                padding: const EdgeInsets.symmetric(horizontal: 28, vertical: 16),
                shape: RoundedRectangleBorder(
                  borderRadius: BorderRadius.circular(14),
                ),
              ),
              child: Text('Sign In', style: AppTypography.buttonText),
            ),
          ],
        ),
      ],
    );
  }
}
