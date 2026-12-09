import time
from typing import Any, Dict, Optional
import httpx
from providers.base_provider import BaseProvider
from config import settings

class NvidiaProvider(BaseProvider):
    """
    NVIDIA NIM Adapter (meta/llama-3.1-8b-instruct).
    Connects to NVIDIA NIM OpenAI-compatible API endpoint.
    """

    def __init__(self):
        super().__init__(
            name="nvidia",
            model=settings.NVIDIA_MODEL,
            api_key=settings.NVIDIA_API_KEY,
        )
        self.endpoint = f"{settings.NVIDIA_BASE_URL.rstrip('/')}/chat/completions"

    def validate_configuration(self) -> bool:
        return bool(self.api_key and self.api_key.startswith("nvapi-"))

    async def check_availability(self) -> bool:
        if not self.validate_configuration():
            return False
        try:
            async with httpx.AsyncClient(timeout=10.0) as client:
                res = await client.get(
                    f"{settings.NVIDIA_BASE_URL.rstrip('/')}/models",
                    headers={"Authorization": f"Bearer {self.api_key}"}
                )
                return res.status_code == 200
        except Exception as e:
            self.handle_provider_error(e)
            return False

    def get_model_info(self) -> Dict[str, Any]:
        return {
            "provider": "NVIDIA NIM",
            "model": self.model,
            "tier": "Developer Credits / Cloud NIM",
            "context_window": "128k tokens",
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
            raise ValueError("NVIDIA API key is missing or unconfigured.")

        headers = {
            "Authorization": f"Bearer {self.api_key}",
            "Content-Type": "application/json",
        }

        payload = {
            "model": self.model,
            "messages": [
                {"role": "system", "content": f"{system_prompt}\nUser Context: {user_context or {}}"},
                {"role": "user", "content": prompt},
            ],
            "temperature": 0.7,
            "max_tokens": 1024,
        }

        start_time = time.time()
        try:
            async with httpx.AsyncClient(timeout=settings.TIMEOUT_SECONDS) as client:
                response = await client.post(self.endpoint, headers=headers, json=payload)
        except httpx.HTTPError as exc:
            self.last_latency_ms = (time.time() - start_time) * 1000
            self.handle_provider_error(exc)
            raise RuntimeError(f"NVIDIA request failed: {exc}") from exc

        latency_ms = (time.time() - start_time) * 1000
        self.last_latency_ms = latency_ms

        if response.status_code == 200:
            self.reset_failures()
            data = response.json()
            text = data["choices"][0]["message"]["content"]
            usage = data.get("usage", {})
            return {
                "text": text,
                "prompt_tokens": usage.get("prompt_tokens", 0),
                "completion_tokens": usage.get("completion_tokens", 0),
                "latency_ms": round(latency_ms, 2),
            }
        err_msg = f"NVIDIA API Error {response.status_code}: {response.text}"
        self.handle_provider_error(Exception(err_msg))
        raise RuntimeError(err_msg)
