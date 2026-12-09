import time
from typing import Any, Dict, Optional
import httpx
from providers.base_provider import BaseProvider
from config import settings

class GeminiProvider(BaseProvider):
    """
    Primary Google Gemini Adapter.
    Uses Google Generative Language REST API with direct model targeting and latency measurement.
    """

    def __init__(self):
        super().__init__(
            name="gemini",
            model=settings.GEMINI_MODEL,
            api_key=settings.GEMINI_API_KEY,
        )
        self.base_url = "https://generativelanguage.googleapis.com/v1beta"

    def validate_configuration(self) -> bool:
        return bool(self.api_key and len(self.api_key.strip()) > 10)

    async def check_availability(self) -> bool:
        if not self.validate_configuration():
            return False
        try:
            url = f"{self.base_url}/models?key={self.api_key}"
            async with httpx.AsyncClient(timeout=10.0) as client:
                res = await client.get(url)
                return res.status_code == 200
        except Exception as e:
            self.handle_provider_error(e)
            return False

    def get_model_info(self) -> Dict[str, Any]:
        return {
            "provider": "Google Gemini",
            "model": self.model,
            "tier": "Free Tier Eligible",
            "context_window": "1M tokens",
            "is_primary": True,
        }

    async def generate_response(
        self,
        prompt: str,
        system_prompt: str,
        user_context: Optional[Dict[str, Any]] = None,
        **kwargs
    ) -> Dict[str, Any]:
        if not self.validate_configuration():
            raise ValueError("Gemini API key is missing or unconfigured.")

        url = f"{self.base_url}/models/{self.model}:generateContent?key={self.api_key}"

        full_prompt = f"{system_prompt}\n\nUser Context: {user_context or {}}\n\nUser: {prompt}"
        payload = {
            "contents": [
                {
                    "parts": [{"text": full_prompt}]
                }
            ],
            "generationConfig": {
                "temperature": 0.7,
                "maxOutputTokens": 1024,
            }
        }

        start_time = time.time()
        try:
            async with httpx.AsyncClient(timeout=settings.TIMEOUT_SECONDS) as client:
                response = await client.post(url, json=payload)
        except httpx.HTTPError as exc:
            self.last_latency_ms = (time.time() - start_time) * 1000
            self.handle_provider_error(exc)
            raise RuntimeError(f"Gemini request failed: {exc}") from exc

        latency_ms = (time.time() - start_time) * 1000
        self.last_latency_ms = latency_ms

        if response.status_code == 200:
            self.reset_failures()
            data = response.json()
            text = ""
            candidates = data.get("candidates", [])
            if candidates and "content" in candidates[0]:
                parts = candidates[0]["content"].get("parts", [])
                text = "".join([p.get("text", "") for p in parts])

            usage = data.get("usageMetadata", {})
            return {
                "text": text,
                "prompt_tokens": usage.get("promptTokenCount", 0),
                "completion_tokens": usage.get("candidatesTokenCount", 0),
                "latency_ms": round(latency_ms, 2),
            }
        err_msg = f"Gemini API Error {response.status_code}: {response.text}"
        self.handle_provider_error(Exception(err_msg))
        raise RuntimeError(err_msg)
