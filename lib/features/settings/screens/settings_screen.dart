import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../../core/constants/app_colors.dart';
import '../../../core/constants/app_constants.dart';
import '../../../core/constants/app_typography.dart';
import '../../../core/widgets/glass_container.dart';
import '../../../shared/utils/responsive_layout.dart';
import '../../authentication/providers/auth_provider.dart';
import '../../authentication/screens/welcome_screen.dart';

class SettingsScreen extends StatelessWidget {
  const SettingsScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final auth = context.watch<AuthProvider>();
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
                  Text('SYSTEM, AI ROUTER & PREFERENCES', style: AppTypography.badge),
                  const SizedBox(height: 4),
                  Text('Settings & Control Center', style: AppTypography.heroTitle.copyWith(fontSize: 28)),
                ],
              ),
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 8),
                decoration: BoxDecoration(
                  color: AppColors.success.withValues(alpha: 0.15),
                  borderRadius: BorderRadius.circular(12),
                  border: Border.all(color: AppColors.success.withValues(alpha: 0.4)),
                ),
                child: Row(
                  children: [
                    const Icon(Icons.sync, size: 14, color: AppColors.success),
                    const SizedBox(width: 6),
                    Text(
                      'Windows + Android Synced',
                      style: AppTypography.caption.copyWith(color: AppColors.success, fontWeight: FontWeight.bold),
                    ),
                  ],
                ),
              ),
            ],
          ),
          const SizedBox(height: 24),
          // AI Multi-Provider Control Center Card
          Text('AI PROVIDER CONTROL CENTER (AUTOMATIC ROUTER)', style: AppTypography.badge),
          const SizedBox(height: 12),
          GlassContainer(
            padding: const EdgeInsets.all(20),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Text('Router Status: AUTOMATIC', style: AppTypography.cardTitle),
                    Container(
                      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                      decoration: BoxDecoration(
                        color: AppColors.primaryPurple.withValues(alpha: 0.2),
                        borderRadius: BorderRadius.circular(8),
                      ),
                      child: Text('Monthly Budget: ₹0 (Protected)', style: AppTypography.caption.copyWith(color: AppColors.glowCyan)),
                    ),
                  ],
                ),
                const SizedBox(height: 8),
                Text(
                  'Every query is dynamically routed to exactly ONE suitable provider. Primary: Gemini. Fallback: NVIDIA NIM / OpenAI / Claude. Simple arithmetic runs locally with 0 tokens.',
                  style: AppTypography.bodySecondary,
                ),
                const SizedBox(height: 16),
                GridView.count(
                  crossAxisCount: isDesktop ? 4 : 2,
                  shrinkWrap: true,
                  physics: const NeverScrollableScrollPhysics(),
                  crossAxisSpacing: 10,
                  mainAxisSpacing: 10,
                  childAspectRatio: isDesktop ? 2.0 : 1.6,
                  children: [
                    _buildProviderStatusCard('Google Gemini', 'Primary • Active', 'gemini-3.5-flash-lite', true, true),
                    _buildProviderStatusCard('OpenAI', 'Connected • Standby', 'gpt-4o-mini', true, false),
                    _buildProviderStatusCard('Anthropic Claude', 'Connected • Standby', 'claude-3-5-haiku', true, false),
                    _buildProviderStatusCard('NVIDIA NIM', 'Connected • Standby', 'llama-3.1-8b', true, false),
                  ],
                ),
              ],
            ),
          ),
          const SizedBox(height: 24),
          // User Profile Card
          GlassContainer(
            padding: const EdgeInsets.all(20),
            child: Row(
              children: [
                CircleAvatar(
                  radius: 30,
                  backgroundColor: AppColors.primaryPurple,
                  child: Text(
                    auth.currentUser?.name.substring(0, 1).toUpperCase() ?? 'E',
                    style: AppTypography.cardTitle.copyWith(fontSize: 24),
                  ),
                ),
                const SizedBox(width: 16),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(auth.currentUser?.name ?? 'Explorer', style: AppTypography.cardTitle),
                      const SizedBox(height: 2),
                      Text(auth.currentUser?.email ?? 'offline_user@myjourney.app', style: AppTypography.caption),
                    ],
                  ),
                ),
              ],
            ),
          ),
          const SizedBox(height: 24),
          Text('SYSTEM CONFIGURATION', style: AppTypography.badge),
          const SizedBox(height: 12),
          GlassContainer(
            padding: const EdgeInsets.all(16),
            child: Column(
              children: [
                ListTile(
                  leading: const Icon(Icons.dns, color: AppColors.glowCyan),
                  title: Text('FastAPI AI Gateway URL', style: AppTypography.bodyPrimary),
                  subtitle: Text(AppConstants.defaultApiUrl, style: AppTypography.caption),
                  trailing: const Icon(Icons.check_circle, color: AppColors.success, size: 20),
                ),
                const Divider(color: AppColors.glassBorder),
                ListTile(
                  leading: const Icon(Icons.cloud_done, color: AppColors.success),
                  title: Text('Offline Caching & State Persistence', style: AppTypography.bodyPrimary),
                  subtitle: Text('Enabled (SharedPreferences + Memory Cache)', style: AppTypography.caption),
                  trailing: const Icon(Icons.check, color: AppColors.success),
                ),
                const Divider(color: AppColors.glassBorder),
                ListTile(
                  leading: const Icon(Icons.palette, color: AppColors.lightViolet),
                  title: Text('Theme & 3D Shaders', style: AppTypography.bodyPrimary),
                  subtitle: Text('Futuristic Dark 3D (Active)', style: AppTypography.caption),
                  trailing: const Icon(Icons.check, color: AppColors.lightViolet),
                ),
              ],
            ),
          ),
          const SizedBox(height: 24),
          Text('ACCOUNT ACTIONS', style: AppTypography.badge),
          const SizedBox(height: 12),
          GlassContainer(
            padding: const EdgeInsets.all(16),
            child: Column(
              children: [
                ListTile(
                  leading: const Icon(Icons.logout, color: AppColors.warning),
                  title: Text('Sign Out', style: AppTypography.bodyPrimary),
                  onTap: () async {
                    await auth.logout();
                    if (context.mounted) {
                      Navigator.of(context).pushAndRemoveUntil(
                        MaterialPageRoute(builder: (_) => const WelcomeScreen()),
                        (route) => false,
                      );
                    }
                  },
                ),
                const Divider(color: AppColors.glassBorder),
                ListTile(
                  leading: const Icon(Icons.delete_forever, color: AppColors.error),
                  title: Text('Delete Account & Data', style: AppTypography.bodyPrimary.copyWith(color: AppColors.error)),
                  onTap: () async {
                    await auth.deleteAccount();
                    if (context.mounted) {
                      Navigator.of(context).pushAndRemoveUntil(
                        MaterialPageRoute(builder: (_) => const WelcomeScreen()),
                        (route) => false,
                      );
                    }
                  },
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildProviderStatusCard(String name, String status, String model, bool isConfigured, bool isPrimary) {
    return Container(
      padding: const EdgeInsets.all(12),
      decoration: BoxDecoration(
        color: AppColors.secondaryBackground,
        borderRadius: BorderRadius.circular(12),
        border: Border.all(
          color: isPrimary ? AppColors.glowCyan : AppColors.glassBorder,
          width: isPrimary ? 1.5 : 1.0,
        ),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Text(name, style: AppTypography.caption.copyWith(fontWeight: FontWeight.bold, color: AppColors.white)),
              Icon(
                isConfigured ? Icons.check_circle : Icons.radio_button_unchecked,
                size: 14,
                color: isPrimary ? AppColors.glowCyan : AppColors.success,
              ),
            ],
          ),
          Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(status, style: AppTypography.caption.copyWith(fontSize: 10, color: isPrimary ? AppColors.glowCyan : AppColors.secondaryText)),
              Text(model, style: AppTypography.caption.copyWith(fontSize: 9, color: AppColors.lightViolet)),
            ],
          ),
        ],
      ),
    );
  }
}
