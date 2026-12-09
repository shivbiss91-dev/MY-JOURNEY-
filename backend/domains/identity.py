from typing import Any, Optional
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session
from core.database import get_db
from core.security import get_current_user, record_audit_log
from db.models import (
    Goal,
    HabitLog,
    LearningProgress,
    PracticeSubmission,
    Profile,
    User,
    Workout,
)

router = APIRouter(prefix="/v1/identity", tags=["My Identity"])


class ProfileUpdateRequest(BaseModel):
    full_name: Optional[str] = None
    primary_career: Optional[str] = None
    primary_goal: Optional[str] = None
    experience_level: Optional[str] = None
    daily_learning_hours: Optional[float] = Field(default=None, ge=0.25, le=16.0)
    age: Optional[int] = Field(default=None, ge=10, le=110)
    education: Optional[str] = None
    occupation: Optional[str] = None
    onboarding_completed: Optional[bool] = None
    interests: Optional[list[str]] = None
    preferences: Optional[dict[str, Any]] = None
    skill_assessments: Optional[dict[str, Any]] = None


class MemoryControlsRequest(BaseModel):
    allow_career_memory: bool = True
    allow_fitness_memory: bool = True
    allow_nutrition_memory: bool = True
    allow_life_memory: bool = True
    allow_journal_memory: bool = False
    allow_auto_low_risk_actions: bool = True


class GoalCreateRequest(BaseModel):
    domain: str = "personal_life"
    title: str = Field(..., min_length=2, max_length=200)
    description: str = ""
    parent_goal_id: Optional[str] = None
    target_value: float = Field(default=100.0, gt=0)
    current_value: float = Field(default=0.0, ge=0)
    unit: str = "%"


class GoalUpdateRequest(BaseModel):
    current_value: Optional[float] = Field(default=None, ge=0)
    status: Optional[str] = None
    title: Optional[str] = None


def _compute_growth_dna(db: Session, user_id: str, profile: Profile) -> dict[str, Any]:
    workout_count = db.query(Workout).filter(Workout.user_id == user_id).count()
    practice_count = db.query(PracticeSubmission).filter(PracticeSubmission.user_id == user_id).count()
    habit_logs_count = db.query(HabitLog).filter(HabitLog.user_id == user_id, HabitLog.completed.is_(True)).count()
    learn_rows = db.query(LearningProgress).filter(LearningProgress.user_id == user_id).all()
    avg_learn = (
        sum(r.progress_percent for r in learn_rows) / len(learn_rows) if learn_rows else 0.0
    )

    axes = {
        "technical_execution": min(100, round(practice_count * 15 + avg_learn * 0.4, 1)),
        "physical_vitality": min(100, round(workout_count * 12, 1)),
        "habit_discipline": min(100, round(habit_logs_count * 8 + profile.streak_days * 2, 1)),
        "learning_curiosity": min(100, round(avg_learn, 1)),
    }
    overall = round(sum(axes.values()) / len(axes), 1)
    return {
        "overall_index": overall,
        "axes": axes,
        "evidence": {
            "workouts_logged": workout_count,
            "practice_submissions": practice_count,
            "completed_habit_logs": habit_logs_count,
            "courses_tracked": len(learn_rows),
        },
        "formula": "Equal average of technical_execution, physical_vitality, habit_discipline, learning_curiosity derived strictly from persisted logs.",
    }


@router.get("/profile")
def get_identity_profile(
    current_user: User = Depends(get_current_user), db: Session = Depends(get_db)
):
    profile = db.query(Profile).filter(Profile.user_id == current_user.id).first()
    if not profile:
        profile = Profile(user_id=current_user.id)
        db.add(profile)
        db.commit()
        db.refresh(profile)

    dna = _compute_growth_dna(db, current_user.id, profile)
    return {
        "user": {
            "id": current_user.id,
            "email": current_user.email,
            "full_name": current_user.full_name,
        },
        "profile": {
            "primary_career": profile.primary_career,
            "primary_goal": profile.primary_goal,
            "experience_level": profile.experience_level,
            "daily_learning_hours": profile.daily_learning_hours,
            "age": profile.age,
            "education": profile.education,
            "occupation": profile.occupation,
            "xp_points": profile.xp_points,
            "level": max(1, (profile.xp_points // 250) + 1),
            "streak_days": profile.streak_days,
            "onboarding_completed": profile.onboarding_completed,
            "interests": profile.interests,
            "preferences": profile.preferences,
            "skill_assessments": profile.skill_assessments,
            "memory_controls": profile.memory_controls,
            "growth_dna": dna,
        },
    }


@router.put("/profile")
def update_identity_profile(
    req: ProfileUpdateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    profile = db.query(Profile).filter(Profile.user_id == current_user.id).first()
    if not profile:
        profile = Profile(user_id=current_user.id)
        db.add(profile)

    if req.full_name is not None and req.full_name.strip():
        current_user.full_name = req.full_name.strip()

    for field in (
        "primary_career",
        "primary_goal",
        "experience_level",
        "daily_learning_hours",
        "age",
        "education",
        "occupation",
        "onboarding_completed",
        "interests",
        "preferences",
        "skill_assessments",
    ):
        val = getattr(req, field)
        if val is not None:
            setattr(profile, field, val)

    record_audit_log(db, current_user.id, "identity.update_profile", "profile", profile.id)
    db.commit()
    return get_identity_profile(current_user=current_user, db=db)


@router.put("/memory-controls")
def update_memory_controls(
    req: MemoryControlsRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    profile = db.query(Profile).filter(Profile.user_id == current_user.id).first()
    if not profile:
        raise HTTPException(status_code=404, detail="Profile not found")

    profile.memory_controls = req.model_dump()
    record_audit_log(db, current_user.id, "identity.memory_controls", "profile", profile.id, req.model_dump())
    db.commit()
    return {"memory_controls": profile.memory_controls}


@router.get("/growth-dna")
def get_growth_dna(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    profile = db.query(Profile).filter(Profile.user_id == current_user.id).first()
    if not profile:
        raise HTTPException(status_code=404, detail="Profile not found")
    return _compute_growth_dna(db, current_user.id, profile)


@router.get("/goals")
def list_goals(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    rows = (
        db.query(Goal)
        .filter(Goal.user_id == current_user.id)
        .order_by(Goal.created_at.desc())
        .all()
    )
    return [
        {
            "id": g.id,
            "domain": g.domain,
            "title": g.title,
            "description": g.description,
            "parent_goal_id": g.parent_goal_id,
            "target_value": g.target_value,
            "current_value": g.current_value,
            "unit": g.unit,
            "status": g.status,
            "progress_percent": min(100.0, round((g.current_value / max(g.target_value, 1e-6)) * 100, 1)),
        }
        for g in rows
    ]


@router.post("/goals", status_code=201)
def create_goal(
    req: GoalCreateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    goal = Goal(
        user_id=current_user.id,
        domain=req.domain,
        title=req.title.strip(),
        description=req.description.strip(),
        parent_goal_id=req.parent_goal_id,
        target_value=req.target_value,
        current_value=req.current_value,
        unit=req.unit,
    )
    db.add(goal)
    db.flush()
    record_audit_log(db, current_user.id, "identity.create_goal", "goal", goal.id)
    db.commit()
    return {"id": goal.id, "title": goal.title, "domain": goal.domain, "status": goal.status}


@router.patch("/goals/{goal_id}")
def update_goal(
    goal_id: str,
    req: GoalUpdateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    goal = db.query(Goal).filter(Goal.id == goal_id, Goal.user_id == current_user.id).first()
    if not goal:
        raise HTTPException(status_code=404, detail="Goal not found")
    if req.current_value is not None:
        goal.current_value = min(goal.target_value, req.current_value)
        if goal.current_value >= goal.target_value:
            goal.status = "completed"
    if req.status is not None:
        goal.status = req.status
    if req.title is not None and req.title.strip():
        goal.title = req.title.strip()
    db.commit()
    return {"id": goal.id, "current_value": goal.current_value, "status": goal.status}


@router.delete("/goals/{goal_id}")
def delete_goal(
    goal_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    goal = db.query(Goal).filter(Goal.id == goal_id, Goal.user_id == current_user.id).first()
    if not goal:
        raise HTTPException(status_code=404, detail="Goal not found")
    db.delete(goal)
    db.commit()
    return {"deleted": goal_id}
