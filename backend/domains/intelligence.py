from datetime import datetime, timedelta, timezone
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from core.database import get_db
from core.security import get_current_user
from db.models import (
    AIAction,
    CareerRoadmap,
    FlashcardReview,
    Goal,
    Habit,
    HabitLog,
    JournalEntry,
    LearningProgress,
    Meal,
    PracticeSubmission,
    Profile,
    Skill,
    SleepLog,
    Task,
    User,
    Workout,
)
from domains.fitness import _compute_recovery_from_db
from domains.identity import _compute_growth_dna

router = APIRouter(prefix="/v1/intelligence", tags=["Advanced Intelligence"])


@router.get("/digital-twin")
def get_digital_twin(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    profile = db.query(Profile).filter(Profile.user_id == current_user.id).first()
    if not profile:
        profile = Profile(user_id=current_user.id)
        db.add(profile)
        db.commit()

    dna = _compute_growth_dna(db, current_user.id, profile)
    recovery = _compute_recovery_from_db(db, current_user.id)
    avg_recovery = round(sum(r["recovery_percent"] for r in recovery.values()) / max(len(recovery), 1), 1)
    sleep_rows = db.query(SleepLog).filter(SleepLog.user_id == current_user.id).order_by(SleepLog.created_at.desc()).limit(7).all()
    avg_sleep = round(sum(s.duration_hours for s in sleep_rows) / len(sleep_rows), 2) if sleep_rows else 0.0
    meals = db.query(Meal).filter(Meal.user_id == current_user.id).order_by(Meal.logged_at.desc()).limit(10).all()

    return {
        "identity": {
            "name": current_user.full_name,
            "primary_career": profile.primary_career,
            "primary_goal": profile.primary_goal,
            "xp_points": profile.xp_points,
            "level": max(1, (profile.xp_points // 250) + 1),
        },
        "growth_dna": dna,
        "physical_state": {
            "avg_muscle_recovery_pct": avg_recovery,
            "muscles": recovery,
            "recent_avg_sleep_hours": avg_sleep,
            "logged_protein_g": round(sum(m.protein_grams for m in meals), 1),
        },
    }


@router.get("/future-self")
def simulate_future_self(
    horizon_days: int = Query(default=90, ge=7, le=365),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    profile = db.query(Profile).filter(Profile.user_id == current_user.id).first()
    base_xp = profile.xp_points if profile else 0

    week_ago = datetime.now(timezone.utc) - timedelta(days=7)
    recent_workouts = db.query(Workout).filter(Workout.user_id == current_user.id, Workout.performed_at >= week_ago).count()
    recent_subs = db.query(PracticeSubmission).filter(PracticeSubmission.user_id == current_user.id, PracticeSubmission.created_at >= week_ago).count()
    recent_habits = db.query(HabitLog).filter(HabitLog.user_id == current_user.id, HabitLog.created_at >= week_ago, HabitLog.completed.is_(True)).count()

    # Deterministic daily velocity computed strictly from past 7 days of persisted logs
    weekly_xp_velocity = recent_workouts * 150 + recent_subs * 80 + recent_habits * 20
    daily_xp_velocity = round(weekly_xp_velocity / 7.0, 2)
    projected_xp = round(base_xp + daily_xp_velocity * horizon_days)
    projected_workouts = round((recent_workouts / 7.0) * horizon_days)
    projected_practice = round((recent_subs / 7.0) * horizon_days)

    return {
        "horizon_days": horizon_days,
        "observed_7d_baseline": {
            "workouts_last_7d": recent_workouts,
            "practice_last_7d": recent_subs,
            "habits_last_7d": recent_habits,
            "daily_xp_velocity": daily_xp_velocity,
        },
        "projection": {
            "projected_xp": projected_xp,
            "projected_level": max(1, (projected_xp // 250) + 1),
            "projected_workouts": projected_workouts,
            "projected_practice_completions": projected_practice,
        },
        "methodology": "Linear projection strictly from observed 7-day persisted activity rate * horizon_days; zero fabricated growth multipliers.",
    }


@router.get("/skill-universe")
def get_skill_universe(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    skills = db.query(Skill).filter(Skill.user_id == current_user.id).all()
    roadmap = (
        db.query(CareerRoadmap)
        .filter(CareerRoadmap.user_id == current_user.id, CareerRoadmap.is_active.is_(True))
        .first()
    )
    nodes = [
        {
            "id": s.id,
            "label": s.name,
            "category": s.category,
            "proficiency": s.proficiency_score,
            "verified": s.verified,
            "type": "skill",
        }
        for s in skills
    ]
    if roadmap:
        nodes.append(
            {
                "id": f"career-{roadmap.id}",
                "label": roadmap.career_name,
                "category": "Career Target",
                "proficiency": roadmap.compatibility_score,
                "verified": False,
                "type": "career_hub",
            }
        )
    edges = [
        {"source": f"career-{roadmap.id}", "target": s.id, "weight": round(s.proficiency_score / 100.0, 2)}
        for s in skills
        if roadmap
    ]
    return {"nodes": nodes, "edges": edges}


@router.get("/life-sync")
def evaluate_life_sync(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    recovery = _compute_recovery_from_db(db, current_user.id)
    fatigued = [m["muscle"] for m in recovery.values() if m["status"] == "Recovering"]
    pending_tasks = db.query(Task).filter(Task.user_id == current_user.id, Task.completed.is_(False)).all()
    sleep = db.query(SleepLog).filter(SleepLog.user_id == current_user.id).order_by(SleepLog.created_at.desc()).first()
    due_cards = (
        db.query(FlashcardReview)
        .filter(FlashcardReview.user_id == current_user.id, FlashcardReview.next_review_at <= datetime.now(timezone.utc))
        .count()
    )

    conflicts = []
    if sleep and sleep.duration_hours < 6.5:
        conflicts.append(
            {
                "severity": "warning",
                "domain": "sleep_recovery",
                "message": f"Last logged sleep was {sleep.duration_hours}h (<6.5h). Reduce intense technical/training load or schedule earlier rest.",
            }
        )
    if fatigued:
        conflicts.append(
            {
                "severity": "info",
                "domain": "fitness_recovery",
                "message": f"Muscles still recovering ({', '.join(fatigued)}). Prioritize fresh muscle groups today.",
            }
        )

    alignment_score = max(35.0, round(100.0 - len(conflicts) * 15.0 - min(25.0, len(pending_tasks) * 2.5), 1))
    return {
        "alignment_score": alignment_score,
        "conflicts": conflicts,
        "pending_tasks_count": len(pending_tasks),
        "due_flashcards_count": due_cards,
        "fatigued_muscles": fatigued,
    }


@router.get("/timeline")
def get_life_timeline(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    events: list[dict] = []

    for w in db.query(Workout).filter(Workout.user_id == current_user.id).order_by(Workout.performed_at.desc()).limit(15).all():
        events.append({"domain": "fitness", "title": f"Workout: {w.title}", "detail": f"{w.total_volume_kg} kg · {w.duration_minutes}m", "timestamp": w.performed_at.isoformat()})
    for p in db.query(PracticeSubmission).filter(PracticeSubmission.user_id == current_user.id).order_by(PracticeSubmission.created_at.desc()).limit(15).all():
        events.append({"domain": "practice", "title": f"Practice: {p.title}", "detail": f"Score {p.score}% (+{p.xp_awarded} XP)", "timestamp": p.created_at.isoformat()})
    for m in db.query(Meal).filter(Meal.user_id == current_user.id).order_by(Meal.logged_at.desc()).limit(15).all():
        events.append({"domain": "nutrition", "title": f"Meal: {m.name}", "detail": f"{m.calories} kcal · {m.protein_grams}g P", "timestamp": m.logged_at.isoformat()})
    for g in db.query(Goal).filter(Goal.user_id == current_user.id).order_by(Goal.updated_at.desc()).limit(10).all():
        events.append({"domain": "goals", "title": f"Goal: {g.title}", "detail": f"{g.current_value}/{g.target_value} {g.unit} ({g.status})", "timestamp": g.updated_at.isoformat()})
    for a in db.query(AIAction).filter(AIAction.user_id == current_user.id).order_by(AIAction.created_at.desc()).limit(10).all():
        events.append({"domain": "ai_action", "title": f"AI Action: {a.title}", "detail": a.status, "timestamp": a.created_at.isoformat()})
    for j in db.query(JournalEntry).filter(JournalEntry.user_id == current_user.id).order_by(JournalEntry.created_at.desc()).limit(10).all():
        events.append({"domain": "personal_life", "title": f"Journal: {j.title}", "detail": f"Mood: {j.mood}", "timestamp": j.created_at.isoformat()})

    events.sort(key=lambda e: e["timestamp"], reverse=True)
    return events[:40]


@router.get("/briefing")
def get_proactive_briefing(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    due_cards = (
        db.query(FlashcardReview)
        .filter(FlashcardReview.user_id == current_user.id, FlashcardReview.next_review_at <= datetime.now(timezone.utc))
        .count()
    )
    pending_tasks = (
        db.query(Task).filter(Task.user_id == current_user.id, Task.completed.is_(False)).limit(5).all()
    )
    pending_actions = (
        db.query(AIAction).filter(AIAction.user_id == current_user.id, AIAction.status == "pending_approval").count()
    )
    habits = db.query(Habit).filter(Habit.user_id == current_user.id).count()
    courses_started = db.query(LearningProgress).filter(LearningProgress.user_id == current_user.id).count()

    priorities = []
    if due_cards > 0:
        priorities.append(f"Review {due_cards} due spaced-repetition flashcard(s) in Learn OS.")
    if pending_tasks:
        priorities.append(f"Complete top task: {pending_tasks[0].title}.")
    if pending_actions > 0:
        priorities.append(f"Review {pending_actions} pending AI action proposal(s) awaiting your approval.")
    if not priorities:
        priorities.append("Log a workout, practice session, or meal to advance your Digital Twin telemetry.")

    return {
        "greeting": f"Daily Briefing for {current_user.full_name}",
        "priorities": priorities,
        "snapshot": {
            "due_flashcards": due_cards,
            "open_tasks": len(pending_tasks),
            "pending_ai_approvals": pending_actions,
            "habits_tracked": habits,
            "courses_started": courses_started,
        },
    }
