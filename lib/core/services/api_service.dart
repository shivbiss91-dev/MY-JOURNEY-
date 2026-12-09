import 'dart:convert';
import 'package:http/http.dart' as http;
import '../constants/app_constants.dart';
import 'mock_data_service.dart';

class ApiService {
  static final ApiService _instance = ApiService._internal();
  factory ApiService() => _instance;
  ApiService._internal();

  final String _baseUrl = AppConstants.defaultApiUrl;

  Future<Map<String, dynamic>> sendChatMessage({
    required String message,
    required String agentType,
    required Map<String, dynamic> userContext,
    String? preferredProvider,
  }) async {
    try {
      final response = await http
          .post(
            Uri.parse('$_baseUrl/ai/chat'),
            headers: {'Content-Type': 'application/json'},
            body: jsonEncode({
              'message': message,
              'agent_type': agentType,
              'user_context': userContext,
              'preferred_provider': preferredProvider,
            }),
          )
          .timeout(const Duration(seconds: 18));

      if (response.statusCode == 200) {
        return jsonDecode(response.body);
      }
    } catch (_) {
      // Local fallback heuristic response if backend is offline
    }

    return _generateOfflineResponse(message, agentType);
  }

  Future<List<Map<String, dynamic>>> getProviderStatuses() async {
    try {
      final response = await http
          .get(Uri.parse('$_baseUrl/providers/status'))
          .timeout(const Duration(seconds: 4));
      if (response.statusCode == 200) {
        final List<dynamic> data = jsonDecode(response.body);
        return data.cast<Map<String, dynamic>>();
      }
    } catch (_) {}

    return [
      {'name': 'gemini', 'is_configured': true, 'is_enabled': true, 'model': 'gemini-3.5-flash-lite', 'is_primary': true},
      {'name': 'openai', 'is_configured': true, 'is_enabled': true, 'model': 'gpt-4o-mini', 'is_primary': false},
      {'name': 'claude', 'is_configured': true, 'is_enabled': true, 'model': 'claude-3-5-haiku-20241022', 'is_primary': false},
      {'name': 'nvidia', 'is_configured': true, 'is_enabled': true, 'model': 'meta/llama-3.1-8b-instruct', 'is_primary': false},
    ];
  }

  Future<Map<String, dynamic>> getBudgetSummary() async {
    try {
      final response = await http
          .get(Uri.parse('$_baseUrl/providers/budget'))
          .timeout(const Duration(seconds: 4));
      if (response.statusCode == 200) {
        return jsonDecode(response.body);
      }
    } catch (_) {}

    return {
      'monthly_budget_inr': 0.0,
      'allow_paid_providers': false,
      'total_spend_inr': 0.0,
      'requests_by_provider': {'gemini': 1, 'local_fallback': 0},
    };
  }

  Future<Map<String, dynamic>> generateAdaptiveRoadmap({
    required String careerName,
    required String experienceLevel,
    required String goal,
  }) async {
    try {
      final response = await http
          .post(
            Uri.parse('$_baseUrl/roadmap/generate'),
            headers: {'Content-Type': 'application/json'},
            body: jsonEncode({
              'career_name': careerName,
              'experience_level': experienceLevel,
              'goal': goal,
            }),
          )
          .timeout(const Duration(seconds: 4));

      if (response.statusCode == 200) {
        return jsonDecode(response.body);
      }
    } catch (_) {}

    return MockDataService.getSoftwareEngineeringRoadmap();
  }

  Map<String, dynamic> _generateOfflineResponse(String query, String agentType) {
    return {
      'response_text':
          'Welcome to MY JOURNEY! I am your AI Companion. "Your Life. Your Goals. Your Journey. Don\'t just discover your future. Build it every day." How can I guide you today with your career, fitness, or daily organization?',
      'provider_name': 'local_fallback_service',
      'model_name': 'heuristic_companion_v1',
      'fallback_used': true,
      'usage_information': {'latency_ms': 0.5, 'tokens': 0},
      'suggestions': [
        'How do I balance learning and fitness?',
        'Recommend best free tech courses',
        'Help me organize my daily timetable',
      ],
    };
  }
}
