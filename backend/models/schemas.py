from typing import Any, Dict, List, Optional
from pydantic import BaseModel, Field

class ChatRequest(BaseModel):
    message: str
    agent_type: str = "Coordinator"
    user_context: Optional[Dict[str, Any]] = Field(default_factory=dict)

class ChatResponse(BaseModel):
    agent_type: str
    reply: str
    suggestions: List[str] = Field(default_factory=list)

class RoadmapRequest(BaseModel):
    career_name: str
    experience_level: str = "Beginner"
    goal: Optional[str] = None

class StageItem(BaseModel):
    number: int
    title: str
    description: str
    status: str
    estimatedWeeks: int

class RoadmapResponse(BaseModel):
    career: str
    overview: str
    stages: List[StageItem]

class HarmonizeScheduleRequest(BaseModel):
    career_hours: float
    fitness_split: str
    personal_goals: List[str]

class HarmonizeScheduleResponse(BaseModel):
    status: str
    summary: str
    optimized_schedule: List[Dict[str, str]]
