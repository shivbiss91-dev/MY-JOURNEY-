from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from core.database import get_db
from core.security import get_current_user
from db.models import (
    CareerRoadmap,
    FlashcardReview,
    Goal,
    Habit,
    HabitLog,
    LearningProgress,
    Meal,
    PracticeSubmission,
    Profile,
    SleepLog,
    Task,
    User,
    Workout,
)

router = APIRouter(prefix="/v1/analytics", tags=["Analytics"])


@router.get("/overview")
def get_cross_module_analytics(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    profile = db.query(Profile).filter(Profile.user_id == current_user.id).first()
    roadmap = (
        db.query(CareerRoadmap)
        .filter(CareerRoadmap.user_id == current_user.id, CareerRoadmap.is_active.is_(True))
        .first()
    )
    stages = roadmap.stages if roadmap else []
    career_pct = (
        round((sum(1 for s in stages if s.get("status") == "completed") / len(stages)) * 100, 1)
        if stages
        else 0.0
    )

    learn_rows = db.query(LearningProgress).filter(LearningProgress.user_id == current_user.id).all()
    flashcards = db.query(FlashcardReview).filter(FlashcardReview.user_id == current_user.id).all()
    avg_course_pct = (
        round(sum(r.progress_percent for r in learn_rows) / len(learn_rows), 1)
        if learn_rows
        else 0.0
    )
    reviewed_cards = [c for c in flashcards if c.last_quality is not None]
    retention_pct = (
        round((sum(1 for c in reviewed_cards if (c.last_quality or 0) >= 3) / len(reviewed_cards)) * 100, 1)
        if reviewed_cards
        else 0.0
    )

    subs = db.query(PracticeSubmission).filter(PracticeSubmission.user_id == current_user.id).all()
    practice_avg_score = round(sum(s.score for s in subs) / len(subs), 1) if subs else 0.0

    workouts = (
        db.query(Workout)
        .filter(Workout.user_id == current_user.id)
        .order_by(Workout.performed_at.desc())
        .all()
    )
    total_volume_kg = round(sum(w.total_volume_kg for w in workouts), 1)

    habits = db.query(Habit).filter(Habit.user_id == current_user.id).all()
    habit_logs = db.query(HabitLog).filter(HabitLog.user_id == current_user.id, HabitLog.completed.is_(True)).all()
    tasks = db.query(Task).filter(Task.user_id == current_user.id).all()
    task_pct = round((sum(1 for t in tasks if t.completed) / len(tasks)) * 100, 1) if tasks else 0.0

    goals = db.query(Goal).filter(Goal.user_id == current_user.id).all()
    goal_pct = (
        round(sum(min(100.0, (g.current_value / max(g.target_value, 1e-6)) * 100) for g in goals) / len(goals), 1)
        if goals
        else 0.0
    )

    meals = db.query(Meal).filter(Meal.user_id == current_user.id).all()
    sleep_rows = db.query(SleepLog).filter(SleepLog.user_id == current_user.id).all()
    avg_sleep = round(sum(s.duration_hours for s in sleep_rows) / len(sleep_rows), 2) if sleep_rows else 0.0

    return {
        "metrics": {
            "xp_points": profile.xp_points if profile else 0,
            "streak_days": profile.streak_days if profile else 0,
            "career_progression_pct": career_pct,
            "learning_course_pct": avg_course_pct,
            "learning_retention_pct": retention_pct,
            "practice_avg_score": practice_avg_score,
            "practice_submissions_count": len(subs),
            "workouts_logged": len(workouts),
            "total_volume_kg": total_volume_kg,
            "habits_tracked": len(habits),
            "habit_checkins": len(habit_logs),
            "task_completion_pct": task_pct,
            "goal_completion_pct": goal_pct,
            "meals_logged": len(meals),
            "avg_sleep_hours": avg_sleep,
        },
        "workout_trend": [
            {
                "title": w.title,
                "volume_kg": w.total_volume_kg,
                "duration_minutes": w.duration_minutes,
                "performed_at": w.performed_at.isoformat(),
            }
            for w in reversed(workouts[:10])
        ],
        "transparent_formulas": {
            "career_progression_pct": "completed_roadmap_stages / total_roadmap_stages * 100",
            "learning_retention_pct": "flashcards_rated_>=3 / total_reviewed_flashcards * 100",
            "practice_avg_score": "mean(score across practice_submissions)",
            "total_volume_kg": "sum(reps * weight_kg across persisted workout_sets)",
            "goal_completion_pct": "mean(current_value / target_value * 100 across goals)",
        },
    }
