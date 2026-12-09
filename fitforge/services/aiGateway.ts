import { Platform } from 'react-native';
import type { BudgetSummaryInfo, ProviderStatusInfo } from '@/types/fitforge';

function getApiBaseUrl(): string {
  if (Platform.OS === 'android') {
    return 'http://10.0.2.2:8000/api';
  }
  return 'http://127.0.0.1:8000/api';
}

export interface ChatGatewayResponse {
  response_text: string;
  provider_name: string;
  model_name: string;
  request_id: string;
  usage_information: {
    latency_ms?: number;
    prompt_tokens?: number;
    completion_tokens?: number;
  };
  success_status: boolean;
  fallback_used: boolean;
  suggestions: string[];
}

export async function sendAiGatewayChat(params: {
  message: string;
  agentType: string;
  userContext: Record<string, unknown>;
  preferredProvider?: string | null;
}): Promise<ChatGatewayResponse> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 16000);

  try {
    const res = await fetch(`${getApiBaseUrl()}/ai/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: params.message,
        agent_type: params.agentType,
        user_context: params.userContext,
        preferred_provider: params.preferredProvider ?? null,
      }),
      signal: controller.signal,
    });

    clearTimeout(timer);
    if (res.ok) {
      return (await res.json()) as ChatGatewayResponse;
    }
  } catch {
    clearTimeout(timer);
  }

  return buildLocalOfflineFallback(params.message, params.agentType);
}

export async function fetchProviderStatuses(): Promise<{
  providers: ProviderStatusInfo[];
  online: boolean;
}> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3500);
    const res = await fetch(`${getApiBaseUrl()}/providers/status`, {
      signal: controller.signal,
    });
    clearTimeout(timer);
    if (res.ok) {
      const data = (await res.json()) as ProviderStatusInfo[];
      return { providers: data, online: true };
    }
  } catch {
    // Offline fallback preview
  }

  return {
    online: false,
    providers: [
      {
        name: 'gemini',
        is_configured: true,
        is_enabled: true,
        is_available: true,
        model: 'gemini-3.5-flash-lite',
        failure_count: 0,
        is_primary: true,
      },
      {
        name: 'nvidia',
        is_configured: true,
        is_enabled: true,
        is_available: true,
        model: 'minimaxai/minimax-m3.1-flash',
        failure_count: 0,
        is_primary: false,
      },
      {
        name: 'openai',
        is_configured: true,
        is_enabled: false,
        is_available: true,
        model: 'gpt-4o-mini',
        failure_count: 0,
        is_primary: false,
      },
      {
        name: 'claude',
        is_configured: true,
        is_enabled: false,
        is_available: true,
        model: 'claude-3-5-haiku-20241022',
        failure_count: 0,
        is_primary: false,
      },
    ],
  };
}

export async function fetchBudgetSummary(): Promise<BudgetSummaryInfo> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3500);
    const res = await fetch(`${getApiBaseUrl()}/providers/budget`, {
      signal: controller.signal,
    });
    clearTimeout(timer);
    if (res.ok) {
      return (await res.json()) as BudgetSummaryInfo;
    }
  } catch {
    // Offline fallback
  }

  return {
    monthly_budget_inr: 0,
    allow_paid_providers: false,
    total_spend_inr: 0,
    requests_by_provider: { gemini: 0, nvidia: 0, local_fallback: 0 },
  };
}

function buildLocalOfflineFallback(message: string, agentType: string): ChatGatewayResponse {
  const lower = message.toLowerCase();

  if (lower.includes('protein') || lower.includes('calorie') || lower.includes('macro')) {
    return {
      response_text:
        'Local Macro Engine (0 cloud tokens): For Lean Hypertrophy at ~75 kg, target ~150g protein, ~2,400 kcal, and 3.0 L hydration daily.',
      provider_name: 'local_code_engine',
      model_name: 'deterministic_rules_v1',
      request_id: `local_${Date.now()}`,
      usage_information: { latency_ms: 1, prompt_tokens: 0, completion_tokens: 0 },
      success_status: true,
      fallback_used: true,
      suggestions: ['Add a high-protein meal', 'Check My Life Nutrition tab'],
    };
  }

  const byAgent: Record<string, string> = {
    'Career Agent':
      'Focus on Stage 2 Programming Fundamentals and ship 2 verified portfolio projects before chasing certificates. Use SWAYAM/NPTEL and freeCodeCamp for free.',
    'Fitness Agent':
      'Prioritize controlled eccentrics on Push Day (Bench, Incline DB, Overhead Press). Track reps cleanly and leave 1–2 reps in reserve on compound lifts.',
    'Planning Agent':
      'Your morning deep-work coding block (8:30 AM) and evening Push workout (5:30 PM) are cleanly separated with zero overlap.',
  };

  return {
    response_text:
      byAgent[agentType] ??
      'Local Offline Mode: The FastAPI AI Gateway on port 8000 is currently unreachable, so MY JOURNEY × FitForge is using local guidance. Start `python main.py` in `backend/` for live Gemini/NVIDIA responses.',
    provider_name: 'local_fallback_service',
    model_name: 'offline_companion_v1',
    request_id: `local_${Date.now()}`,
    usage_information: { latency_ms: 1, prompt_tokens: 0, completion_tokens: 0 },
    success_status: true,
    fallback_used: true,
    suggestions: [
      'Calculate my daily protein and calorie totals',
      'How should I balance coding and Push Day?',
      'Recommend free software engineering courses',
    ],
  };
}
