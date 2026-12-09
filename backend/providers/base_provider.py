from abc import ABC, abstractmethod
from typing import Any, Dict, Optional
import uuid
import time
from models.ai_response import AIResponse

class BaseProvider(ABC):
    """
    Abstract Base Class for all AI model providers (Gemini, OpenAI, Claude, NVIDIA).
    Ensures that regardless of underlying API differences, a uniform interface is exposed
    to the AI Coordinator and Router.
    """

    def __init__(self, name: str, model: str, api_key: str):
        self.name = name
        self.model = model
        self.api_key = api_key
        self.failure_count = 0
        self.last_failure_reason: Optional[str] = None
        self.last_latency_ms: Optional[float] = None

    @abstractmethod
    def validate_configuration(self) -> bool:
        """Returns True if the provider has all necessary API keys and settings configured."""
        pass

    @abstractmethod
    async def check_availability(self) -> bool:
        """Pings or verifies that the provider endpoint is healthy and responding."""
        pass

    @abstractmethod
    def get_model_info(self) -> Dict[str, Any]:
        """Returns metadata about the active model, max context, and provider type."""
        pass

    @abstractmethod
    async def generate_response(
        self,
        prompt: str,
        system_prompt: str,
        user_context: Optional[Dict[str, Any]] = None,
        **kwargs
    ) -> Dict[str, Any]:
        """
        Executes generation against provider API.
        Must return raw dict with keys: text, prompt_tokens, completion_tokens, latency_ms.
        """
        pass

    def normalize_response(
        self,
        raw_result: Dict[str, Any],
        suggestions: Optional[list] = None
    ) -> AIResponse:
        """Converts raw provider result into the standard MY JOURNEY AIResponse format."""
        return AIResponse(
            response_text=raw_result.get("text", ""),
            provider_name=self.name,
            model_name=self.model,
            request_id=f"req_{uuid.uuid4().hex[:12]}",
            usage_information={
                "prompt_tokens": raw_result.get("prompt_tokens", 0),
                "completion_tokens": raw_result.get("completion_tokens", 0),
                "latency_ms": raw_result.get("latency_ms", self.last_latency_ms or 0),
            },
            success_status=True,
            fallback_used=False,
            suggestions=suggestions or [],
        )

    def handle_provider_error(self, error: Exception) -> Dict[str, Any]:
        """Tracks consecutive failures for circuit breaker pattern."""
        self.failure_count += 1
        self.last_failure_reason = str(error)
        return {
            "error": True,
            "provider": self.name,
            "message": str(error),
            "failure_count": self.failure_count,
        }

    def reset_failures(self):
        """Resets the failure counter on successful request."""
        self.failure_count = 0
        self.last_failure_reason = None
