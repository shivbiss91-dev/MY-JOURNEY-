import re
import time
from datetime import datetime, timedelta, timezone
from typing import Any, Optional
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session
from config import settings
from core.database import get_db
from core.security import get_current_user, record_audit_log
from db.models import (
    ActionApproval,
    AIAction,
    AIConversation,
    AIMemory,
    AIMessage,
    AgentRun,
    BodyMetric,
    CareerRoadmap,
    FlashcardReview,
    Goal,
    Habit,
    Meal,
    PracticeSubmission,
    Profile,
    Reminder,
    SleepLog,
    Task,
    User,
    Workout,
)
from models.ai_request import AIRequest
from services.ai_router import ai_router

router = APIRouter(tags=["AI Coordinator, Memory & Actions"])

EIGHT_AGENTS = [
    "Career Agent",
    "Learning Agent",
    "Practice Agent",
    "Fitness Agent",
    "Nutrition Agent",
    "Emotional Support Agent",
    "Planning Agent",
    "Analytics Agent",
]

AGENT_ALLOWED_ACTIONS: dict[str, set[str]] = {
    "Career Agent": {"create_goal", "create_task"},
    "Learning Agent": {"create_flashcard", "create_task"},
    "Practice Agent": {"create_task"},
    "Fitness Agent": {"create_task", "log_hydration"},
    "Nutrition Agent": {"log_hydration", "log_meal"},
    "Emotional Support Agent": {"schedule_reminder"},
    "Planning Agent": {"create_task", "schedule_reminder"},
    "Analytics Agent": set(),  # Read-only insight agent
    "Coordinator": {"create_task", "log_hydration", "schedule_reminder"},
}


class OrchestratedChatRequest(BaseModel):
    message: str = Field(..., min_length=1, max_length=4000)
    agent_type: str = "Coordinator"
    conversation_id: Optional[str] = None
    preferred_provider: Optional[str] = None
    execute_low_risk_auto: bool = True


class MemoryCreateRequest(BaseModel):
    scope: str = Field(default="identity", max_length=48)
    key: str = Field(..., min_length=1, max_length=120)
    value: str = Field(..., min_length=1)
    approved_by_user: bool = True


class ActionDecisionRequest(BaseModel):
    note: str = ""


def _classify_intent_and_agents(message: str, requested_agent: str) -> tuple[str, str, list[str]]:
    lower = message.lower()
    matched: list[str] = []

    rules = [
        ("Fitness Agent", ["workout", "lift", "bench", "squat", "muscle", "push day", "recovery", "hypertrophy", "gym"]),
        ("Nutrition Agent", ["calorie", "protein", "macro", "meal", "diet", "food", "water", "hydrate", "hydration", "paneer", "dal"]),
        ("Career Agent", ["career", "roadmap", "job", "internship", "resume", "portfolio", "interview"]),
        ("Learning Agent", ["learn", "course", "flashcard", "quiz", "study", "nptel", "swayam", "notes"]),
        ("Practice Agent", ["practice", "coding", "algorithm", "challenge", "submission", "exercise", "dsa"]),
        ("Emotional Support Agent", ["stress", "tired", "anxious", "burnout", "overwhelmed", "mood", "motivate"]),
        ("Planning Agent", ["schedule", "plan", "task", "habit", "reminder", "calendar", "time", "sleep"]),
        ("Analytics Agent", ["analytics", "trend", "score", "progress", "volume", "retention", "dna", "stats"]),
    ]

    for agent, keywords in rules:
        if any(k in lower for k in keywords):
            matched.append(agent)

    if requested_agent != "Coordinator" and requested_agent in EIGHT_AGENTS:
        primary = requested_agent
        collaborators = [a for a in matched if a != primary][:2]
        return f"explicit_{primary.lower().replace(' ', '_')}", primary, collaborators

    if not matched:
        return "general_coordination", "Planning Agent", ["Career Agent"]

    primary = matched[0]
    collaborators = matched[1:3]
    return f"multi_domain_{primary.lower().replace(' ', '_')}", primary, collaborators


def _safety_check(message: str) -> Optional[str]:
    lower = message.lower()
    if any(phrase in lower for phrase in ["drop table", "delete all users", "bypass auth", "dump database"]):
        return "Security Policy Block: AI agents have strictly scoped user permissions and cannot execute unrestricted database or account mutations."
    if any(phrase in lower for phrase in ["suicide", "kill myself", "self harm"]):
        return "Support Notice: If you are experiencing severe distress or thoughts of self-harm, please reach out immediately to local emergency services or a trusted crisis helpline (in India: Tele-MANAS 14416 / 1800-891-4416)."
    return None


def _build_scoped_context(db: Session, user: User, profile: Profile) -> dict[str, Any]:
    controls = profile.memory_controls or {}
    ctx: dict[str, Any] = {
        "user_name": user.full_name,
        "xp_points": profile.xp_points,
        "streak_days": profile.streak_days,
        "primary_career": profile.primary_career,
        "primary_goal": profile.primary_goal,
    }

    if controls.get("allow_career_memory", True):
        roadmap = (
            db.query(CareerRoadmap)
            .filter(CareerRoadmap.user_id == user.id, CareerRoadmap.is_active.is_(True))
            .first()
        )
        completed_stages = sum(1 for s in (roadmap.stages if roadmap else []) if s.get("status") == "completed")
        ctx["career"] = {
            "completed_stages": completed_stages,
            "practice_count": db.query(PracticeSubmission).filter(PracticeSubmission.user_id == user.id).count(),
        }

    if controls.get("allow_fitness_memory", True):
        workouts = (
            db.query(Workout)
            .filter(Workout.user_id == user.id)
            .order_by(Workout.performed_at.desc())
            .limit(5)
            .all()
        )
        ctx["fitness"] = {
            "workouts_count": len(workouts),
            "last_workout": workouts[0].title if workouts else None,
            "last_volume_kg": workouts[0].total_volume_kg if workouts else 0,
        }

    if controls.get("allow_nutrition_memory", True):
        meals = db.query(Meal).filter(Meal.user_id == user.id).order_by(Meal.logged_at.desc()).limit(10).all()
        latest_metric = (
            db.query(BodyMetric).filter(BodyMetric.user_id == user.id).order_by(BodyMetric.recorded_at.desc()).first()
        )
        ctx["nutrition"] = {
            "logged_calories": sum(m.calories for m in meals),
            "logged_protein_g": round(sum(m.protein_grams for m in meals), 1),
            "weight_kg": latest_metric.weight_kg if latest_metric else 75.0,
            "hydration_liters": latest_metric.hydration_liters if latest_metric else 0.0,
        }

    if controls.get("allow_life_memory", True):
        pending_tasks = db.query(Task).filter(Task.user_id == user.id, Task.completed.is_(False)).count()
        habits = db.query(Habit).filter(Habit.user_id == user.id).count()
        sleep = db.query(SleepLog).filter(SleepLog.user_id == user.id).order_by(SleepLog.created_at.desc()).first()
        ctx["life"] = {
            "pending_tasks": pending_tasks,
            "habits_count": habits,
            "last_sleep_hours": sleep.duration_hours if sleep else None,
        }

    memories = (
        db.query(AIMemory)
        .filter(AIMemory.user_id == user.id, AIMemory.approved_by_user.is_(True))
        .order_by(AIMemory.updated_at.desc())
        .limit(8)
        .all()
    )
    ctx["approved_memories"] = [{"scope": m.scope, "key": m.key, "value": m.value} for m in memories]
    return ctx


def _propose_actions(
    message: str, primary_agent: str
) -> list[dict[str, Any]]:
    lower = message.lower()
    allowed = AGENT_ALLOWED_ACTIONS.get(primary_agent, set())
    proposals: list[dict[str, Any]] = []

    if ("add task" in lower or "schedule" in lower or "plan my" in lower or "create task" in lower) and "create_task" in allowed:
        proposals.append(
            {
                "action_type": "create_task",
                "risk_level": "medium",
                "title": "Add focused study/training task to daily planner",
                "payload": {"title": message[:100].strip(), "category": "Career", "estimated_minutes": 45},
            }
        )

    water_match = re.search(r"log\s+(\d+(?:\.\d+)?)\s*(?:l|liter|liters|ml)", lower)
    if (water_match or "log hydration" in lower or "drank water" in lower) and "log_hydration" in allowed:
        liters = 0.25
        if water_match:
            val = float(water_match.group(1))
            liters = round(val / 1000.0, 2) if "ml" in lower else min(1.5, val)
        proposals.append(
            {
                "action_type": "log_hydration",
                "risk_level": "low",
                "title": f"Log +{liters} L hydration",
                "payload": {"liters": liters},
            }
        )

    if ("remind me" in lower or "set reminder" in lower) and "schedule_reminder" in allowed:
        proposals.append(
            {
                "action_type": "schedule_reminder",
                "risk_level": "medium",
                "title": "Schedule reminder in My Life inbox",
                "payload": {
                    "title": message[:100].strip(),
                    "hours_from_now": 2,
                    "domain": "personal_life",
                },
            }
        )

    if ("add goal" in lower or "create goal" in lower) and "create_goal" in allowed:
        proposals.append(
            {
                "action_type": "create_goal",
                "risk_level": "medium",
                "title": "Create tracked goal from AI plan",
                "payload": {"title": message[:120].strip(), "domain": "career", "target_value": 100.0},
            }
        )

    return proposals


def _execute_action(db: Session, user: User, action: AIAction) -> str:
    payload = action.payload or {}
    if action.action_type == "log_hydration":
        liters = min(2.0, max(0.1, float(payload.get("liters", 0.25))))
        latest = (
            db.query(BodyMetric).filter(BodyMetric.user_id == user.id).order_by(BodyMetric.recorded_at.desc()).first()
        )
        base_weight = latest.weight_kg if latest else 75.0
        prev_water = latest.hydration_liters if latest else 0.0
        new_water = round(prev_water + liters, 2)
        db.add(BodyMetric(user_id=user.id, weight_kg=base_weight, hydration_liters=new_water))
        return f"Hydration updated to {new_water} L."

    if action.action_type == "create_task":
        task = Task(
            user_id=user.id,
            title=str(payload.get("title", "AI Planned Task"))[:200],
            category=str(payload.get("category", "Career")),
            estimated_minutes=int(payload.get("estimated_minutes", 30)),
        )
        db.add(task)
        db.flush()
        return f"Created task '{task.title}'."

    if action.action_type == "create_goal":
        goal = Goal(
            user_id=user.id,
            title=str(payload.get("title", "AI Goal"))[:200],
            domain=str(payload.get("domain", "career")),
            target_value=float(payload.get("target_value", 100.0)),
        )
        db.add(goal)
        db.flush()
        return f"Created goal '{goal.title}'."

    if action.action_type == "schedule_reminder":
        hours = min(168, max(1, int(payload.get("hours_from_now", 2))))
        rem = Reminder(
            user_id=user.id,
            title=str(payload.get("title", "Scheduled Reminder"))[:200],
            domain=str(payload.get("domain", "personal_life")),
            remind_at=datetime.now(timezone.utc) + timedelta(hours=hours),
        )
        db.add(rem)
        db.flush()
        return f"Reminder scheduled in {hours}h."

    if action.action_type == "create_flashcard":
        card = FlashcardReview(
            user_id=user.id,
            topic=str(payload.get("topic", "General")),
            front_prompt=str(payload.get("front_prompt", action.title)),
            back_answer=str(payload.get("back_answer", "Review notes")),
        )
        db.add(card)
        db.flush()
        return f"Added flashcard on '{card.topic}'."

    raise HTTPException(status_code=400, detail=f"Unsupported action type: {action.action_type}")


def _real_data_synthesis(primary_agent: str, collaborators: list[str], ctx: dict[str, Any]) -> str:
    collab_str = f" (collaborating with {', '.join(collaborators)})" if collaborators else ""
    if primary_agent == "Analytics Agent":
        fit = ctx.get("fitness", {})
        car = ctx.get("career", {})
        return (
            f"[{primary_agent}{collab_str}] Real telemetry for {ctx['user_name']}: "
            f"{ctx['xp_points']} XP, {ctx['streak_days']}-day streak, "
            f"{fit.get('workouts_count', 0)} recent workouts (last volume {fit.get('last_volume_kg', 0)} kg), "
            f"{car.get('completed_stages', 0)} career roadmap stages completed, and {car.get('practice_count', 0)} practice submissions."
        )
    if primary_agent == "Nutrition Agent":
        nut = ctx.get("nutrition", {})
        weight = float(nut.get("weight_kg", 75.0))
        target_protein = round(weight * 1.8)
        return (
            f"[{primary_agent}{collab_str}] Logged today: {nut.get('logged_calories', 0)} kcal & "
            f"{nut.get('logged_protein_g', 0)}g protein (target ~{target_protein}g for {weight} kg). Hydration: {nut.get('hydration_liters', 0)} L."
        )
    if primary_agent == "Fitness Agent":
        fit = ctx.get("fitness", {})
        return (
            f"[{primary_agent}{collab_str}] Tracked workouts: {fit.get('workouts_count', 0)} recent sessions "
            f"(latest: {fit.get('last_workout') or 'None logged yet'}). Focus on progressive overload (+2.5 kg when hitting top rep target)."
        )
    life = ctx.get("life", {})
    return (
        f"[{primary_agent}{collab_str}] Career focus: {ctx['primary_career']} | "
        f"Pending tasks: {life.get('pending_tasks', 0)} | Habits tracked: {life.get('habits_count', 0)}."
    )


@router.post("/v1/ai/chat")
async def orchestrated_ai_chat(
    req: OrchestratedChatRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    profile = db.query(Profile).filter(Profile.user_id == current_user.id).first()
    if not profile:
        profile = Profile(user_id=current_user.id)
        db.add(profile)
        db.flush()

    # Enforce per-user daily usage limit
    day_ago = datetime.now(timezone.utc) - timedelta(hours=24)
    daily_count = (
        db.query(AgentRun)
        .filter(AgentRun.user_id == current_user.id, AgentRun.created_at >= day_ago)
        .count()
    )
    if daily_count >= settings.DAILY_AI_REQUEST_LIMIT:
        raise HTTPException(status_code=429, detail="Daily AI usage limit reached")

    # Safety guardrail check
    safety_block = _safety_check(req.message)
    if safety_block:
        return {
            "conversation_id": req.conversation_id,
            "intent": "safety_guardrail",
            "primary_agent": "Coordinator",
            "collaborating_agents": [],
            "response_text": safety_block,
            "provider_name": "safety_policy",
            "model_name": "guardrail_v1",
            "actions": [],
            "suggestions": ["Review AI Memory Controls"],
        }

    # Resolve or create conversation owned by user
    convo = None
    if req.conversation_id:
        convo = (
            db.query(AIConversation)
            .filter(AIConversation.id == req.conversation_id, AIConversation.user_id == current_user.id)
            .first()
        )
    if not convo:
        convo = AIConversation(user_id=current_user.id, title=req.message[:80])
        db.add(convo)
        db.flush()

    intent, primary_agent, collaborators = _classify_intent_and_agents(req.message, req.agent_type)
    scoped_ctx = _build_scoped_context(db, current_user, profile)

    db.add(
        AIMessage(
            conversation_id=convo.id,
            user_id=current_user.id,
            role="user",
            agent_type=primary_agent,
            content=req.message,
            provider_name="user",
            model_name="",
        )
    )

    t0 = time.perf_counter()
    router_res = await ai_router.route_and_generate(
        AIRequest(
            message=req.message,
            agent_type=primary_agent,
            user_id=current_user.id,
            conversation_id=convo.id,
            user_context=scoped_ctx,
            preferred_provider=req.preferred_provider,
        )
    )
    latency_ms = round((time.perf_counter() - t0) * 1000, 2)

    response_text = router_res.response_text
    if router_res.provider_name == "local_fallback_service":
        # Replace generic template with real DB telemetry synthesis
        response_text = _real_data_synthesis(primary_agent, collaborators, scoped_ctx)

    run = AgentRun(
        user_id=current_user.id,
        intent=intent,
        primary_agent=primary_agent,
        collaborating_agents=collaborators,
        provider_name=router_res.provider_name,
        model_name=router_res.model_name,
        latency_ms=latency_ms,
        fallback_used=router_res.fallback_used,
    )
    db.add(run)
    db.flush()

    # Propose permissioned actions & auto-execute only explicitly pre-authorized low-risk actions
    proposals = _propose_actions(req.message, primary_agent)
    allow_auto = bool((profile.memory_controls or {}).get("allow_auto_low_risk_actions", True)) and req.execute_low_risk_auto
    action_records = []
    for prop in proposals:
        action = AIAction(
            user_id=current_user.id,
            agent_run_id=run.id,
            agent_name=primary_agent,
            action_type=prop["action_type"],
            risk_level=prop["risk_level"],
            title=prop["title"],
            payload=prop["payload"],
            status="pending_approval",
        )
        db.add(action)
        db.flush()

        if prop["risk_level"] == "low" and allow_auto:
            result_msg = _execute_action(db, current_user, action)
            action.status = "executed"
            action.result_summary = result_msg
            db.add(
                ActionApproval(
                    action_id=action.id,
                    user_id=current_user.id,
                    decision="auto_low_risk",
                    note="Pre-authorized low-risk action executed within configured limits",
                )
            )
            record_audit_log(db, current_user.id, "ai_action.auto_execute", "ai_action", action.id, {"type": action.action_type})

        action_records.append(
            {
                "id": action.id,
                "agent_name": action.agent_name,
                "action_type": action.action_type,
                "risk_level": action.risk_level,
                "title": action.title,
                "status": action.status,
                "result_summary": action.result_summary,
                "payload": action.payload,
            }
        )

    db.add(
        AIMessage(
            conversation_id=convo.id,
            user_id=current_user.id,
            role="assistant",
            agent_type=primary_agent,
            content=response_text,
            provider_name=router_res.provider_name,
            model_name=router_res.model_name,
            structured_payload={"intent": intent, "collaborators": collaborators, "actions": action_records},
        )
    )
    db.commit()

    return {
        "conversation_id": convo.id,
        "run_id": run.id,
        "intent": intent,
        "primary_agent": primary_agent,
        "collaborating_agents": collaborators,
        "response_text": response_text,
        "provider_name": router_res.provider_name,
        "model_name": router_res.model_name,
        "latency_ms": latency_ms,
        "fallback_used": router_res.fallback_used,
        "actions": action_records,
        "suggestions": router_res.suggestions,
    }


@router.get("/v1/ai/conversations")
def list_conversations(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    rows = (
        db.query(AIConversation)
        .filter(AIConversation.user_id == current_user.id)
        .order_by(AIConversation.updated_at.desc())
        .limit(20)
        .all()
    )
    return [{"id": c.id, "title": c.title, "updated_at": c.updated_at.isoformat()} for c in rows]


@router.get("/v1/memory")
def list_memory(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    rows = (
        db.query(AIMemory)
        .filter(AIMemory.user_id == current_user.id)
        .order_by(AIMemory.updated_at.desc())
        .all()
    )
    return [
        {
            "id": m.id,
            "scope": m.scope,
            "key": m.key,
            "value": m.value,
            "approved_by_user": m.approved_by_user,
            "source_agent": m.source_agent,
        }
        for m in rows
    ]


@router.post("/v1/memory", status_code=201)
def add_memory(
    req: MemoryCreateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    mem = AIMemory(
        user_id=current_user.id,
        scope=req.scope,
        key=req.key.strip(),
        value=req.value.strip(),
        approved_by_user=req.approved_by_user,
        source_agent="User",
    )
    db.add(mem)
    db.commit()
    return {"id": mem.id, "scope": mem.scope, "key": mem.key, "approved_by_user": mem.approved_by_user}


@router.delete("/v1/memory/{memory_id}")
def delete_memory(memory_id: str, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    mem = db.query(AIMemory).filter(AIMemory.id == memory_id, AIMemory.user_id == current_user.id).first()
    if not mem:
        raise HTTPException(status_code=404, detail="Memory record not found")
    db.delete(mem)
    db.commit()
    return {"deleted": memory_id}


@router.get("/v1/actions")
def list_actions(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    rows = (
        db.query(AIAction)
        .filter(AIAction.user_id == current_user.id)
        .order_by(AIAction.created_at.desc())
        .limit(40)
        .all()
    )
    return [
        {
            "id": a.id,
            "agent_name": a.agent_name,
            "action_type": a.action_type,
            "risk_level": a.risk_level,
            "title": a.title,
            "payload": a.payload,
            "status": a.status,
            "result_summary": a.result_summary,
            "created_at": a.created_at.isoformat(),
        }
        for a in rows
    ]


@router.post("/v1/actions/{action_id}/approve")
def approve_and_execute_action(
    action_id: str,
    req: ActionDecisionRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    action = (
        db.query(AIAction)
        .filter(AIAction.id == action_id, AIAction.user_id == current_user.id)
        .first()
    )
    if not action:
        raise HTTPException(status_code=404, detail="AI action not found")
    if action.status != "pending_approval":
        raise HTTPException(status_code=409, detail=f"Action already in status '{action.status}'")

    if action.action_type not in AGENT_ALLOWED_ACTIONS.get(action.agent_name, set()):
        raise HTTPException(status_code=403, detail="Agent lacks permission for this action type")

    result_summary = _execute_action(db, current_user, action)
    action.status = "executed"
    action.result_summary = result_summary
    db.add(
        ActionApproval(
            action_id=action.id,
            user_id=current_user.id,
            decision="approved",
            note=req.note,
        )
    )
    record_audit_log(db, current_user.id, "ai_action.approve", "ai_action", action.id, {"result": result_summary})
    db.commit()
    return {"id": action.id, "status": action.status, "result_summary": result_summary}


@router.post("/v1/actions/{action_id}/reject")
def reject_action(
    action_id: str,
    req: ActionDecisionRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    action = (
        db.query(AIAction)
        .filter(AIAction.id == action_id, AIAction.user_id == current_user.id)
        .first()
    )
    if not action:
        raise HTTPException(status_code=404, detail="AI action not found")
    if action.status != "pending_approval":
        raise HTTPException(status_code=409, detail=f"Action already in status '{action.status}'")

    action.status = "rejected"
    db.add(
        ActionApproval(
            action_id=action.id,
            user_id=current_user.id,
            decision="rejected",
            note=req.note,
        )
    )
    record_audit_log(db, current_user.id, "ai_action.reject", "ai_action", action.id)
    db.commit()
    return {"id": action.id, "status": "rejected"}
