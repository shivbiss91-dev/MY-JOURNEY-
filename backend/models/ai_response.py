from typing import Any, Dict, List, Optional
from pydantic import BaseModel, Field

class AIResponse(BaseModel):
    response_text: str = Field(..., description="Generated message content")
    provider_name: str = Field(..., description="Provider that fulfilled the request (gemini, openai, claude, nvidia, local_fallback)")
    model_name: str = Field(..., description="Exact model utilized")
    request_id: str = Field(..., description="Unique UUID for request correlation")
    usage_information: Dict[str, Any] = Field(default_factory=dict, description="Token counts, latency, and quota metadata")
    success_status: bool = Field(default=True, description="Whether the request succeeded via an AI provider")
    fallback_used: bool = Field(default=False, description="True if local fallback or heuristic rules fulfilled the request")
    suggestions: List[str] = Field(default_factory=list, description="Follow-up interactive button prompts for the UI")
