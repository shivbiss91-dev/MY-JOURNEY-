import 'package:flutter/material.dart';
import '../../../core/services/api_service.dart';
import '../models/chat_message_model.dart';

class AiCompanionProvider extends ChangeNotifier {
  final ApiService _apiService = ApiService();
  String _activeAgent = 'Coordinator';
  String? _preferredProvider; // null = automatic router selection
  bool _isTyping = false;
  List<Map<String, dynamic>> _providerStatuses = [];

  final List<String> availableAgents = const [
    'Coordinator',
    'Career Agent',
    'Learning Agent',
    'Practice Agent',
    'Fitness Agent',
    'Nutrition Agent',
    'Emotional Support Agent',
    'Planning Agent',
    'Progress Analysis Agent',
  ];

  final List<ChatMessage> _messages = [
    ChatMessage(
      id: 'm0',
      text:
          'Welcome to MY JOURNEY! I am your AI Coordinator. I harmonize your career roadmaps, fitness routines, nutrition macros, and daily timetable so you progress consistently without burnout.\n\n"Your Life. Your Goals. Your Journey. Build it every day."',
      isUser: false,
      timestamp: DateTime.now().subtract(const Duration(minutes: 5)),
      agentType: 'Coordinator',
      providerName: 'gemini',
      modelName: 'gemini-3.5-flash-lite',
      suggestions: [
        'How should I structure my day?',
        'Suggest best free programming courses',
        'Calculate my daily protein and calorie totals',
      ],
    ),
  ];

  String get activeAgent => _activeAgent;
  String? get preferredProvider => _preferredProvider;
  bool get isTyping => _isTyping;
  List<ChatMessage> get messages => _messages;
  List<Map<String, dynamic>> get providerStatuses => _providerStatuses;

  AiCompanionProvider() {
    refreshProviderStatuses();
  }

  Future<void> refreshProviderStatuses() async {
    _providerStatuses = await _apiService.getProviderStatuses();
    notifyListeners();
  }

  void selectAgent(String agent) {
    _activeAgent = agent;
    notifyListeners();
  }

  void setPreferredProvider(String? provider) {
    _preferredProvider = provider;
    notifyListeners();
  }

  Future<void> sendMessage(String text, {Map<String, dynamic>? userContext}) async {
    if (text.trim().isEmpty) return;

    final userMsg = ChatMessage(
      id: 'usr_${DateTime.now().millisecondsSinceEpoch}',
      text: text.trim(),
      isUser: true,
      timestamp: DateTime.now(),
      agentType: _activeAgent,
    );
    _messages.add(userMsg);
    _isTyping = true;
    notifyListeners();

    try {
      final res = await _apiService.sendChatMessage(
        message: text.trim(),
        agentType: _activeAgent,
        userContext: userContext ?? {},
        preferredProvider: _preferredProvider,
      );

      final replyText = (res['response_text'] ?? res['reply']) as String? ??
          'I am processing your journey goals. Continue focusing on consistent daily practice!';
      final suggestions = List<String>.from(res['suggestions'] ?? []);
      final provName = res['provider_name'] as String? ?? 'gemini';
      final modelName = res['model_name'] as String? ?? '';
      final fallbackUsed = res['fallback_used'] as bool? ?? false;
      final usage = res['usage_information'] as Map<String, dynamic>? ?? {};
      final latency = (usage['latency_ms'] as num?)?.toDouble() ?? 0.0;

      _messages.add(
        ChatMessage(
          id: 'ai_${DateTime.now().millisecondsSinceEpoch}',
          text: replyText,
          isUser: false,
          timestamp: DateTime.now(),
          agentType: _activeAgent,
          providerName: provName,
          modelName: modelName,
          latencyMs: latency,
          fallbackUsed: fallbackUsed,
          suggestions: suggestions,
        ),
      );
    } catch (_) {
      _messages.add(
        ChatMessage(
          id: 'ai_fallback',
          text: 'I am here to support you. What goal are we tackling next?',
          isUser: false,
          timestamp: DateTime.now(),
          agentType: _activeAgent,
          fallbackUsed: true,
        ),
      );
    } finally {
      _isTyping = false;
      notifyListeners();
    }
  }

  void clearConversation() {
    _messages.clear();
    notifyListeners();
  }
}
