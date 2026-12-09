from typing import Any, Dict, List, Optional
from pydantic import BaseModel, Field

class AIRequest(BaseModel):
    message: str = Field(..., description="User query or command")
    agent_type: str = Field(default="Coordinator", description="Target agent persona")
    user_id: Optional[str] = Field(default="guest_user", description="Identifier of the user")
    conversation_id: Optional[str] = Field(default=None, description="Active conversation thread ID")
    user_context: Optional[Dict[str, Any]] = Field(default_factory=dict, description="User goals, roadmaps, and profile stats")
    preferred_provider: Optional[str] = Field(default=None, description="Optional override provider (e.g. gemini, openai, claude, nvidia)")
