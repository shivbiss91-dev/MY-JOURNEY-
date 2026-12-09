from typing import Optional
from pydantic import BaseModel

class ProviderStatus(BaseModel):
    name: str
    is_configured: bool
    is_enabled: bool
    is_available: bool
    model: str
    failure_count: int = 0
    last_error: Optional[str] = None
    last_latency_ms: Optional[float] = None
    is_primary: bool = False
