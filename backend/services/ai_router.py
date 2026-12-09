from typing import Dict, Any, List, Optional
import uuid
from config import settings
from models.ai_request import AIRequest
from models.ai_response import AIResponse
from models.provider_config import ProviderStatus
from providers.base_provider import BaseProvider
from providers.gemini_provider import GeminiProvider
from providers.openai_provider import OpenAIProvider
from providers.claude_provider import ClaudeProvider
from providers.nvidia_provider import NvidiaProvider
from services.quota_manager import quota_manager
from services.fallback_service import fallback_service

class AIRouter:
    """
    Automatic Multi-Provider AI Router.
    Routes each incoming request to exactly ONE optimal provider.
    Handles rate-limits (429), timeouts, circuit breakers, and automatic fallbacks.
    """

    def __init__(self):
        self.providers: Dict[str, BaseProvider] = {
            "gemini": GeminiProvider(),
            "openai": OpenAIProvider(),
            "claude": ClaudeProvider(),
            "nvidia": NvidiaProvider(),
        }

    def get_provider_statuses(self) -> List[ProviderStatus]:
        statuses = []
        for name, prov in self.providers.items():
            is_configured = prov.validate_configuration()
            statuses.append(
                ProviderStatus(
                    name=name,
                    is_configured=is_configured,
                    is_enabled=is_configured and quota_manager.can_use_provider(name, prov.failure_count),
                    is_available=prov.failure_count < settings.CIRCUIT_BREAKER_THRESHOLD,
                    model=prov.model,
                    failure_count=prov.failure_count,
                    last_error=prov.last_failure_reason,
                    last_latency_ms=prov.last_latency_ms,
                    is_primary=(name == settings.DEFAULT_AI_PROVIDER),
                )
            )
        return statuses

    async def route_and_generate(self, req: AIRequest) -> AIResponse:
        system_prompt = (
            f"You are the {req.agent_type} inside MY JOURNEY, an AI-powered 3D personal development ecosystem. "
            "Your philosophy: 'Your Life. Your Goals. Your Journey. Don't just discover your future. Build it every day.' "
            "Provide empowering, direct, empathetic, and actionable guidance."
        )

        # Rule 1: Check if the request is a simple arithmetic or state query (Local Code; No AI)
        if fallback_service.is_local_task(req.message):
            local_res = fallback_service.handle_local_task(req.message, req.user_context or {})
            quota_manager.record_usage("local_fallback", cost=0.0)
            return AIResponse(
                response_text=local_res["text"],
                provider_name="local_code_engine",
                model_name="deterministic_rules_v1",
                request_id=f"req_{uuid.uuid4().hex[:12]}",
                usage_information={"latency_ms": 1.2, "tokens": 0, "cost_inr": 0.0},
                success_status=True,
                fallback_used=True,
                suggestions=local_res.get("suggestions", []),
            )

        # Rule 2: Determine Candidate Providers in Priority Order
        candidate_order: List[str] = []

        if req.preferred_provider and req.preferred_provider in self.providers:
            candidate_order.append(req.preferred_provider)

        # Primary provider comes first
        primary = settings.DEFAULT_AI_PROVIDER
        if primary in self.providers and primary not in candidate_order:
            candidate_order.append(primary)

        # Fallback providers (OpenAI, Claude, NVIDIA)
        for name in ["nvidia", "openai", "claude"]:
            if name in self.providers and name not in candidate_order:
                candidate_order.append(name)

        # Rule 3: Attempt dispatch to eligible candidate provider
        last_exception: Optional[Exception] = None

        for provider_name in candidate_order:
            provider = self.providers[provider_name]

            # Validate configuration & budget allowance
            if not provider.validate_configuration():
                continue

            if not quota_manager.can_use_provider(provider_name, provider.failure_count):
                continue

            try:
                # Dispatch request to this ONE provider
                raw_result = await provider.generate_response(
                    prompt=req.message,
                    system_prompt=system_prompt,
                    user_context=req.user_context,
                )

                quota_manager.record_usage(provider_name, cost=0.0)

                suggestions = [
                    "View roadmap milestone",
                    "Add activity to timetable",
                    "Review 3D anatomy cues",
                ]

                return provider.normalize_response(raw_result, suggestions=suggestions)

            except Exception as e:
                last_exception = e
                # Fallback to the next provider in candidate list

        # Rule 4: If all cloud providers fail or are unconfigured, use intelligent local fallback
        offline_res = fallback_service.generate_offline_guidance(req.message, req.agent_type)
        quota_manager.record_usage("local_fallback", cost=0.0)

        return AIResponse(
            response_text=offline_res["text"],
            provider_name="local_fallback_service",
            model_name="heuristic_companion_v1",
            request_id=f"req_{uuid.uuid4().hex[:12]}",
            usage_information={"latency_ms": 0.5, "tokens": 0, "fallback_cause": str(last_exception)},
            success_status=True,
            fallback_used=True,
            suggestions=offline_res.get("suggestions", []),
        )

ai_router = AIRouter()
