class ChatMessage {
  final String id;
  final String text;
  final bool isUser;
  final DateTime timestamp;
  final String agentType;
  final String providerName;
  final String modelName;
  final double latencyMs;
  final bool fallbackUsed;
  final List<String> suggestions;

  ChatMessage({
    required this.id,
    required this.text,
    required this.isUser,
    required this.timestamp,
    required this.agentType,
    this.providerName = 'auto',
    this.modelName = '',
    this.latencyMs = 0.0,
    this.fallbackUsed = false,
    this.suggestions = const [],
  });
}
