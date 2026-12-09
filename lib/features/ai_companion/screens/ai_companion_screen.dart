import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../../core/constants/app_colors.dart';
import '../../../core/constants/app_typography.dart';
import '../../../core/widgets/glass_container.dart';
import '../../../shared/utils/responsive_layout.dart';
import '../providers/ai_companion_provider.dart';

class AiCompanionScreen extends StatefulWidget {
  const AiCompanionScreen({super.key});

  @override
  State<AiCompanionScreen> createState() => _AiCompanionScreenState();
}

class _AiCompanionScreenState extends State<AiCompanionScreen> {
  final _inputCtrl = TextEditingController();
  final _scrollCtrl = ScrollController();

  @override
  void dispose() {
    _inputCtrl.dispose();
    _scrollCtrl.dispose();
    super.dispose();
  }

  void _scrollToBottom() {
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (_scrollCtrl.hasClients) {
        _scrollCtrl.animateTo(
          _scrollCtrl.position.maxScrollExtent,
          duration: const Duration(milliseconds: 250),
          curve: Curves.easeOut,
        );
      }
    });
  }

  @override
  Widget build(BuildContext context) {
    final ai = context.watch<AiCompanionProvider>();

    return Padding(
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
                  Text('AUTOMATIC MULTI-PROVIDER AI GATEWAY', style: AppTypography.badge),
                  const SizedBox(height: 4),
                  Text('AI Companion', style: AppTypography.heroTitle.copyWith(fontSize: 28)),
                ],
              ),
              Row(
                children: [
                  Container(
                    padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
                    decoration: BoxDecoration(
                      color: AppColors.success.withValues(alpha: 0.15),
                      borderRadius: BorderRadius.circular(10),
                      border: Border.all(color: AppColors.success.withValues(alpha: 0.3)),
                    ),
                    child: Row(
                      children: [
                        const Icon(Icons.bolt, size: 14, color: AppColors.glowCyan),
                        const SizedBox(width: 4),
                        Text(
                          'Router: Auto (₹0 Budget)',
                          style: AppTypography.caption.copyWith(color: AppColors.glowCyan, fontWeight: FontWeight.bold),
                        ),
                      ],
                    ),
                  ),
                  const SizedBox(width: 8),
                  IconButton(
                    icon: const Icon(Icons.delete_outline, color: AppColors.secondaryText),
                    tooltip: 'Clear Chat History',
                    onPressed: () => ai.clearConversation(),
                  ),
                ],
              ),
            ],
          ),
          const SizedBox(height: 14),
          // Agent Pill Selector
          SingleChildScrollView(
            scrollDirection: Axis.horizontal,
            child: Row(
              children: ai.availableAgents.map((agent) {
                final isSel = ai.activeAgent == agent;
                return Padding(
                  padding: const EdgeInsets.only(right: 8),
                  child: FilterChip(
                    label: Text(agent),
                    selected: isSel,
                    onSelected: (_) => ai.selectAgent(agent),
                    selectedColor: AppColors.primaryPurple,
                    backgroundColor: AppColors.secondaryBackground,
                    labelStyle: AppTypography.caption.copyWith(
                      color: isSel ? AppColors.white : AppColors.secondaryText,
                      fontWeight: isSel ? FontWeight.bold : FontWeight.normal,
                    ),
                  ),
                );
              }).toList(),
            ),
          ),
          const SizedBox(height: 16),
          // Messages ListView
          Expanded(
            child: ListView.builder(
              controller: _scrollCtrl,
              itemCount: ai.messages.length,
              itemBuilder: (context, idx) {
                final msg = ai.messages[idx];
                final isUser = msg.isUser;

                return Align(
                  alignment: isUser ? Alignment.centerRight : Alignment.centerLeft,
                  child: Container(
                    margin: const EdgeInsets.only(bottom: 14),
                    constraints: const BoxConstraints(maxWidth: 680),
                    child: Column(
                      crossAxisAlignment:
                          isUser ? CrossAxisAlignment.end : CrossAxisAlignment.start,
                      children: [
                        if (!isUser) ...[
                          Row(
                            mainAxisSize: MainAxisSize.min,
                            children: [
                              const Icon(Icons.smart_toy, size: 14, color: AppColors.glowCyan),
                              const SizedBox(width: 6),
                              Text(
                                msg.agentType,
                                style: AppTypography.caption.copyWith(
                                  color: AppColors.glowCyan,
                                  fontWeight: FontWeight.bold,
                                ),
                              ),
                              const SizedBox(width: 8),
                              Container(
                                padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
                                decoration: BoxDecoration(
                                  color: AppColors.secondaryBackground,
                                  borderRadius: BorderRadius.circular(6),
                                  border: Border.all(color: AppColors.glassBorder),
                                ),
                                child: Text(
                                  '${msg.providerName.toUpperCase()} • ${msg.latencyMs.toInt()}ms',
                                  style: AppTypography.caption.copyWith(
                                    fontSize: 10,
                                    color: msg.fallbackUsed ? AppColors.warning : AppColors.lightViolet,
                                  ),
                                ),
                              ),
                            ],
                          ),
                          const SizedBox(height: 6),
                        ],
                        GlassContainer(
                          padding: const EdgeInsets.all(16),
                          backgroundColor: isUser
                              ? AppColors.primaryPurple.withValues(alpha: 0.3)
                              : AppColors.darkCard.withValues(alpha: 0.75),
                          borderColor: isUser ? AppColors.primaryPurple : AppColors.glassBorder,
                          child: Text(
                            msg.text,
                            style: AppTypography.bodyPrimary,
                          ),
                        ),
                        if (msg.suggestions.isNotEmpty) ...[
                          const SizedBox(height: 8),
                          Wrap(
                            spacing: 8,
                            runSpacing: 6,
                            children: msg.suggestions.map((sug) {
                              return ActionChip(
                                label: Text(sug),
                                backgroundColor: AppColors.secondaryBackground,
                                side: const BorderSide(color: AppColors.glassBorder),
                                labelStyle: AppTypography.caption.copyWith(color: AppColors.lightViolet),
                                onPressed: () {
                                  ai.sendMessage(sug);
                                  _scrollToBottom();
                                },
                              );
                            }).toList(),
                          ),
                        ],
                      ],
                    ),
                  ),
                );
              },
            ),
          ),
          if (ai.isTyping) ...[
            Padding(
              padding: const EdgeInsets.symmetric(vertical: 8),
              child: Row(
                children: [
                  const SizedBox(
                    width: 14,
                    height: 14,
                    child: CircularProgressIndicator(strokeWidth: 2, color: AppColors.glowCyan),
                  ),
                  const SizedBox(width: 8),
                  Text(
                    '${ai.activeAgent} is synthesizing recommendations via Auto Router...',
                    style: AppTypography.caption.copyWith(color: AppColors.glowCyan),
                  ),
                ],
              ),
            ),
          ],
          // Input Bar
          Row(
            children: [
              Expanded(
                child: TextField(
                  controller: _inputCtrl,
                  onSubmitted: (text) {
                    if (text.isNotEmpty) {
                      ai.sendMessage(text);
                      _inputCtrl.clear();
                      _scrollToBottom();
                    }
                  },
                  decoration: InputDecoration(
                    hintText: 'Ask ${ai.activeAgent}... (Auto-routed across Gemini, OpenAI, Claude & NVIDIA)',
                    suffixIcon: IconButton(
                      icon: const Icon(Icons.send, color: AppColors.glowCyan),
                      onPressed: () {
                        if (_inputCtrl.text.isNotEmpty) {
                          ai.sendMessage(_inputCtrl.text);
                          _inputCtrl.clear();
                          _scrollToBottom();
                        }
                      },
                    ),
                  ),
                ),
              ),
            ],
          ),
        ],
      ),
    );
  }
}
