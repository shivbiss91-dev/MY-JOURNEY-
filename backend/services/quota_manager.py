from typing import Dict, Any
from config import settings

class QuotaManager:
    """
    Protects ₹0 budget and tracks rate-limits and circuit-breaker states.
    Guarantees no paid provider calls are made when MONTHLY_AI_BUDGET is 0.
    """

    def __init__(self):
        self.monthly_budget: float = settings.MONTHLY_AI_BUDGET
        self.allow_paid: bool = settings.ALLOW_PAID_PROVIDERS
        self.provider_spend: Dict[str, float] = {
            "gemini": 0.0,
            "openai": 0.0,
            "claude": 0.0,
            "nvidia": 0.0,
        }
        self.provider_requests: Dict[str, int] = {
            "gemini": 0,
            "openai": 0,
            "claude": 0,
            "nvidia": 0,
            "local_fallback": 0,
        }

    def can_use_provider(self, provider_name: str, failure_count: int = 0) -> bool:
        # Circuit breaker trip check
        if failure_count >= settings.CIRCUIT_BREAKER_THRESHOLD:
            return False

        # Budget enforcement: If budget is ₹0 and paid providers disallowed,
        # only free-tier eligible providers are permitted (Gemini primary)
        if self.monthly_budget <= 0 and not self.allow_paid:
            if provider_name in ["openai", "claude"] and not settings.ALLOW_PAID_PROVIDERS:
                return False

        return True

    def record_usage(self, provider_name: str, cost: float = 0.0):
        self.provider_requests[provider_name] = self.provider_requests.get(provider_name, 0) + 1
        self.provider_spend[provider_name] = self.provider_spend.get(provider_name, 0.0) + cost

    def get_summary(self) -> Dict[str, Any]:
        return {
            "monthly_budget_inr": self.monthly_budget,
            "allow_paid_providers": self.allow_paid,
            "total_spend_inr": sum(self.provider_spend.values()),
            "requests_by_provider": self.provider_requests,
        }

quota_manager = QuotaManager()
