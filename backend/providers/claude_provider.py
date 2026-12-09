import time
from typing import Any, Dict, Optional
import httpx
from providers.base_provider import BaseProvider
from config import settings

class ClaudeProvider(BaseProvider):
    """
    Anthropic Claude Adapter (Claude 3.5 Haiku / Sonnet).
    Connects to Anthropic Messages REST API.
    """

    def __init__(self):
        super().__init__(
            name="claude",
            model=settings.ANTHROPIC_MODEL,
            api_key=settings.ANTHROPIC_API_KEY,
        )
        self.endpoint = "https://api.anthropic.com/v1/messages"

    def validate_configuration(self) -> bool:
        return bool(self.api_key and self.api_key.startswith("sk-ant-"))

    async def check_availability(self) -> bool:
        if not self.validate_configuration():
            return False
        try:
            async with httpx.AsyncClient(timeout=10.0) as client:
                res = await client.get(
                    "https://api.anthropic.com/v1/models",
                    headers={
                        "x-api-key": self.api_key,
                        "anthropic-version": "2023-06-01",
                    }
                )
                return res.status_code == 200
        except Exception as e:
            self.handle_provider_error(e)
            return False

    def get_model_info(self) -> Dict[str, Any]:
        return {
            "provider": "Anthropic Claude",
            "model": self.model,
            "tier": "Pay-as-you-go / Build Tier",
            "context_window": "200k tokens",
            "is_primary": False,
        }

    async def generate_response(
        self,
        prompt: str,
        system_prompt: str,
        user_context: Optional[Dict[str, Any]] = None,
        **kwargs
    ) -> Dict[str, Any]:
        if not self.validate_configuration():
            raise ValueError("Anthropic API key is missing or unconfigured.")

        headers = {
            "x-api-key": self.api_key,
            "anthropic-version": "2023-06-01",
            "Content-Type": "application/json",
        }

        payload = {
            "model": self.model,
            "system": f"{system_prompt}\nUser Context: {user_context or {}}",
            "messages": [
                {"role": "user", "content": prompt}
            ],
            "max_tokens": 1024,
            "temperature": 0.7,
        }

        start_time = time.time()
        try:
            async with httpx.AsyncClient(timeout=settings.TIMEOUT_SECONDS) as client:
                response = await client.post(self.endpoint, headers=headers, json=payload)
        except httpx.HTTPError as exc:
            self.last_latency_ms = (time.time() - start_time) * 1000
            self.handle_provider_error(exc)
            raise RuntimeError(f"Claude request failed: {exc}") from exc

        latency_ms = (time.time() - start_time) * 1000
        self.last_latency_ms = latency_ms

        if response.status_code == 200:
            self.reset_failures()
            data = response.json()
            text = "".join([c.get("text", "") for c in data.get("content", [])])
            usage = data.get("usage", {})
            return {
                "text": text,
                "prompt_tokens": usage.get("input_tokens", 0),
                "completion_tokens": usage.get("output_tokens", 0),
                "latency_ms": round(latency_ms, 2),
            }
        err_msg = f"Anthropic Claude API Error {response.status_code}: {response.text}"
        self.handle_provider_error(Exception(err_msg))
        raise RuntimeError(err_msg)
