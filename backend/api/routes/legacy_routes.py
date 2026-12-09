from fastapi import APIRouter
from models.schemas import (
    ChatRequest,
    ChatResponse,
    RoadmapRequest,
    RoadmapResponse,
    StageItem,
    HarmonizeScheduleRequest,
    HarmonizeScheduleResponse,
)
from agents.coordinator import (
    CoordinatorAgent,
    CareerAgent,
    LearningAgent,
    PracticeAgent,
    FitnessAgent,
    NutritionAgent,
    EmotionalAgent,
    PlanningAgent,
    AnalyticsAgent,
)

router = APIRouter()

COORDINATOR = CoordinatorAgent()

AGENT_MAP = {
    "Coordinator": COORDINATOR,
    "Career Agent": CareerAgent(),
    "Learning Agent": LearningAgent(),
    "Practice Agent": PracticeAgent(),
    "Fitness Agent": FitnessAgent(),
    "Nutrition Agent": NutritionAgent(),
    "Emotional Support Agent": EmotionalAgent(),
    "Planning Agent": PlanningAgent(),
    "Progress Analysis Agent": AnalyticsAgent(),
}

@router.post("/chat", response_model=ChatResponse)
async def chat_endpoint(req: ChatRequest):
    agent = AGENT_MAP.get(req.agent_type, COORDINATOR)
    result = agent.process(req.message, req.user_context or {})
    return ChatResponse(
        agent_type=req.agent_type,
        reply=result["reply"],
        suggestions=result.get("suggestions", []),
    )

@router.post("/roadmap/generate", response_model=RoadmapResponse)
async def generate_roadmap(req: RoadmapRequest):
    stages = [
        StageItem(number=1, title="Core Fundamentals & Principles", description=f"Foundations of {req.career_name}", status="completed", estimatedWeeks=3),
        StageItem(number=2, title="Core Tooling & Hands-on Implementation", description="Practical methods, tools, and syntax", status="in_progress", estimatedWeeks=4),
        StageItem(number=3, title="Algorithmic Mastery & Data Architecture", description="Efficiency, data structures, and problem solving", status="pending", estimatedWeeks=6),
        StageItem(number=4, title="System Design & Scalable Architecture", description="Designing resilient production systems", status="pending", estimatedWeeks=5),
        StageItem(number=5, title="Real-World Projects & Open Source", description="Publishing verified portfolio repositories", status="pending", estimatedWeeks=6),
        StageItem(number=6, title="Advanced Specialization & Edge Tech", description="Domain mastery and modern toolchains", status="pending", estimatedWeeks=5),
        StageItem(number=7, title="Security, Quality & Automated Testing", description="Hardening and professional standards", status="pending", estimatedWeeks=4),
        StageItem(number=8, title="Portfolio & Industry Documentation", description="Clear technical presence and communication", status="pending", estimatedWeeks=2),
        StageItem(number=9, title="Professional Readiness & Placement", description="Mock interviews and career positioning", status="pending", estimatedWeeks=4),
    ]

    return RoadmapResponse(
        career=req.career_name,
        overview=f"Personalized 9-stage progression roadmap for {req.career_name} tailored for {req.experience_level} level.",
        stages=stages,
    )

@router.post("/schedule/harmonize", response_model=HarmonizeScheduleResponse)
async def harmonize_schedule(req: HarmonizeScheduleRequest):
    schedule = [
        {"time": "07:00 AM", "activity": "Morning hydration, sunlight & mobility"},
        {"time": "08:30 AM", "activity": f"Deep Work: Career study ({req.career_hours} hrs)"},
        {"time": "01:00 PM", "activity": "Nutritious balanced lunch & break"},
        {"time": "05:30 PM", "activity": f"Workout: {req.fitness_split}"},
        {"time": "08:30 PM", "activity": "Personal habits, reading & journal"},
        {"time": "10:30 PM", "activity": "Wind-down & restorative sleep"},
    ]
    return HarmonizeScheduleResponse(
        status="success",
        summary="Your day has been balanced with zero scheduling conflicts.",
        optimized_schedule=schedule,
    )
