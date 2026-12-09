import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../../core/constants/app_colors.dart';
import '../../../core/constants/app_typography.dart';
import '../../../core/widgets/animated_particles.dart';
import '../../../core/widgets/glass_container.dart';
import '../../../core/widgets/glow_button.dart';
import '../../onboarding/screens/onboarding_flow_screen.dart';
import '../providers/auth_provider.dart';
import 'otp_verification_screen.dart';
import 'register_screen.dart';

class LoginScreen extends StatefulWidget {
  const LoginScreen({super.key});

  @override
  State<LoginScreen> createState() => _LoginScreenState();
}

class _LoginScreenState extends State<LoginScreen> {
  int _selectedTab = 0; // 0 = Email, 1 = Phone
  final _emailCtrl = TextEditingController();
  final _passCtrl = TextEditingController();
  final _phoneCtrl = TextEditingController();
  bool _obscurePassword = true;

  @override
  void dispose() {
    _emailCtrl.dispose();
    _passCtrl.dispose();
    _phoneCtrl.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final auth = context.watch<AuthProvider>();

    return Scaffold(
      body: AnimatedParticlesBackground(
        child: SafeArea(
          child: Center(
            child: SingleChildScrollView(
              padding: const EdgeInsets.all(24),
              child: ConstrainedBox(
                constraints: const BoxConstraints(maxWidth: 460),
                child: GlassContainer(
                  padding: const EdgeInsets.all(32),
                  child: Column(
                    mainAxisSize: MainAxisSize.min,
                    crossAxisAlignment: CrossAxisAlignment.stretch,
                    children: [
                      Row(
                        mainAxisAlignment: MainAxisAlignment.spaceBetween,
                        children: [
                          IconButton(
                            icon: const Icon(Icons.arrow_back, color: AppColors.white),
                            onPressed: () => Navigator.of(context).pop(),
                          ),
                          Text('MY JOURNEY', style: AppTypography.badge),
                          const SizedBox(width: 48),
                        ],
                      ),
                      const SizedBox(height: 16),
                      Text(
                        'Welcome Back',
                        style: AppTypography.sectionTitle,
                        textAlign: TextAlign.center,
                      ),
                      const SizedBox(height: 6),
                      Text(
                        'Continue building your goals and your future.',
                        style: AppTypography.bodySecondary,
                        textAlign: TextAlign.center,
                      ),
                      const SizedBox(height: 24),
                      // Tab Selector
                      Row(
                        children: [
                          Expanded(
                            child: _buildTabButton(0, 'Email & Password'),
                          ),
                          const SizedBox(width: 8),
                          Expanded(
                            child: _buildTabButton(1, 'Phone (OTP)'),
                          ),
                        ],
                      ),
                      const SizedBox(height: 24),
                      if (auth.errorMessage != null) ...[
                        Container(
                          padding: const EdgeInsets.all(12),
                          decoration: BoxDecoration(
                            color: AppColors.error.withValues(alpha: 0.15),
                            borderRadius: BorderRadius.circular(10),
                            border: Border.all(color: AppColors.error.withValues(alpha: 0.4)),
                          ),
                          child: Text(
                            auth.errorMessage!,
                            style: AppTypography.caption.copyWith(color: AppColors.error),
                          ),
                        ),
                        const SizedBox(height: 16),
                      ],
                      if (_selectedTab == 0) ...[
                        TextField(
                          controller: _emailCtrl,
                          keyboardType: TextInputType.emailAddress,
                          decoration: const InputDecoration(
                            labelText: 'Email Address',
                            prefixIcon: Icon(Icons.email_outlined, color: AppColors.secondaryText),
                          ),
                        ),
                        const SizedBox(height: 16),
                        TextField(
                          controller: _passCtrl,
                          obscureText: _obscurePassword,
                          decoration: InputDecoration(
                            labelText: 'Password',
                            prefixIcon: const Icon(Icons.lock_outline, color: AppColors.secondaryText),
                            suffixIcon: IconButton(
                              icon: Icon(
                                _obscurePassword ? Icons.visibility_off : Icons.visibility,
                                color: AppColors.secondaryText,
                              ),
                              onPressed: () => setState(() => _obscurePassword = !_obscurePassword),
                            ),
                          ),
                        ),
                        const SizedBox(height: 24),
                        GlowButton(
                          text: 'Sign In',
                          isLoading: auth.isLoading,
                          onPressed: () async {
                            final success = await auth.loginWithEmail(
                              _emailCtrl.text,
                              _passCtrl.text,
                            );
                            if (!mounted) return;
                            if (success) {
                              Navigator.of(context).pushReplacement(
                                MaterialPageRoute(builder: (_) => const OnboardingFlowScreen()),
                              );
                            }
                          },
                        ),
                      ] else ...[
                        TextField(
                          controller: _phoneCtrl,
                          keyboardType: TextInputType.phone,
                          decoration: const InputDecoration(
                            labelText: 'Mobile Number',
                            prefixIcon: Icon(Icons.phone_android, color: AppColors.secondaryText),
                            hintText: '+1 234 567 8900',
                          ),
                        ),
                        const SizedBox(height: 24),
                        GlowButton(
                          text: 'Send Verification Code',
                          isLoading: auth.isLoading,
                          onPressed: () {
                            if (_phoneCtrl.text.trim().length >= 10) {
                              Navigator.of(context).push(
                                MaterialPageRoute(
                                  builder: (_) => OtpVerificationScreen(
                                    phoneNumber: _phoneCtrl.text.trim(),
                                  ),
                                ),
                              );
                            }
                          },
                        ),
                      ],
                      const SizedBox(height: 20),
                      Row(
                        children: [
                          const Expanded(child: Divider(color: AppColors.glassBorder)),
                          Padding(
                            padding: const EdgeInsets.symmetric(horizontal: 12),
                            child: Text('OR', style: AppTypography.caption),
                          ),
                          const Expanded(child: Divider(color: AppColors.glassBorder)),
                        ],
                      ),
                      const SizedBox(height: 20),
                      OutlinedButton.icon(
                        icon: const Icon(Icons.g_mobiledata, size: 28, color: AppColors.white),
                        label: Text('Continue with Google', style: AppTypography.buttonText),
                        style: OutlinedButton.styleFrom(
                          side: const BorderSide(color: AppColors.glassBorder),
                          padding: const EdgeInsets.symmetric(vertical: 14),
                          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
                        ),
                        onPressed: () async {
                          final success = await auth.loginWithGoogle();
                          if (!mounted) return;
                          if (success) {
                            Navigator.of(context).pushReplacement(
                              MaterialPageRoute(builder: (_) => const OnboardingFlowScreen()),
                            );
                          }
                        },
                      ),
                      const SizedBox(height: 24),
                      Row(
                        mainAxisAlignment: MainAxisAlignment.center,
                        children: [
                          Text("Don't have an account?", style: AppTypography.caption),
                          TextButton(
                            onPressed: () {
                              Navigator.of(context).pushReplacement(
                                MaterialPageRoute(builder: (_) => const RegisterScreen()),
                              );
                            },
                            child: Text(
                              'Register',
                              style: AppTypography.caption.copyWith(
                                color: AppColors.lightViolet,
                                fontWeight: FontWeight.bold,
                              ),
                            ),
                          ),
                        ],
                      ),
                    ],
                  ),
                ),
              ),
            ),
          ),
        ),
      ),
    );
  }

  Widget _buildTabButton(int index, String title) {
    final isSelected = _selectedTab == index;
    return InkWell(
      onTap: () => setState(() => _selectedTab = index),
      borderRadius: BorderRadius.circular(10),
      child: AnimatedContainer(
        duration: const Duration(milliseconds: 200),
        padding: const EdgeInsets.symmetric(vertical: 10),
        decoration: BoxDecoration(
          color: isSelected ? AppColors.primaryPurple : AppColors.secondaryBackground,
          borderRadius: BorderRadius.circular(10),
          border: Border.all(
            color: isSelected ? AppColors.lightViolet : AppColors.glassBorder,
          ),
        ),
        child: Text(
          title,
          textAlign: TextAlign.center,
          style: AppTypography.caption.copyWith(
            color: isSelected ? AppColors.white : AppColors.secondaryText,
            fontWeight: FontWeight.bold,
          ),
        ),
      ),
    );
  }
}
