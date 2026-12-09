from datetime import datetime, timezone
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session
from core.database import get_db
from core.security import get_current_user, record_audit_log
from db.models import BodyMetric, Exercise, MuscleGroup, Profile, User, Workout, WorkoutSet

router = APIRouter(prefix="/v1/fitness", tags=["FitForge Fitness"])


class WorkoutSetInput(BaseModel):
    exercise_name: str
    muscle_group: str = "Chest"
    set_number: int = Field(default=1, ge=1)
    reps: int = Field(default=8, ge=1, le=200)
    weight_kg: float = Field(default=20.0, ge=0, le=500)
    rpe: Optional[float] = Field(default=None, ge=1, le=10)


class WorkoutCreateRequest(BaseModel):
    title: str = Field(..., min_length=2, max_length=140)
    split_name: str = "Push / Pull / Legs"
    duration_minutes: int = Field(default=45, ge=5, le=300)
    calories_burned: int = Field(default=320, ge=0, le=3000)
    sets: list[WorkoutSetInput] = Field(..., min_length=1)


class BodyMetricRequest(BaseModel):
    weight_kg: float = Field(..., gt=20, le=350)
    body_fat_percent: Optional[float] = Field(default=None, ge=3, le=65)
    waist_cm: Optional[float] = Field(default=None, ge=40, le=200)
    hydration_liters: float = Field(default=0.0, ge=0, le=10)
    photo_note: Optional[str] = None


def _compute_recovery_from_db(db: Session, user_id: str) -> dict[str, dict]:
    muscles = db.query(MuscleGroup).all()
    workouts = (
        db.query(Workout)
        .filter(Workout.user_id == user_id)
        .order_by(Workout.performed_at.desc())
        .limit(30)
        .all()
    )
    now = datetime.now(timezone.utc)
    result = {}
    for mg in muscles:
        matching = [w for w in workouts if mg.name in (w.muscles_targeted or [])]
        if not matching:
            result[mg.name] = {
                "muscle": mg.name,
                "recovery_percent": 100.0,
                "status": "Fresh",
                "sessions_count": 0,
                "hours_since_last": None,
            }
            continue
        latest_ts = matching[0].performed_at
        if latest_ts.tzinfo is None:
            latest_ts = latest_ts.replace(tzinfo=timezone.utc)
        hours = max(0.0, (now - latest_ts).total_seconds() / 3600.0)
        target = max(1, mg.recovery_hours_target)
        pct = min(100.0, round(30.0 + (hours / target) * 70.0, 1))
        status_label = "Fresh" if pct >= 85 else ("Optimal" if pct >= 65 else "Recovering")
        result[mg.name] = {
            "muscle": mg.name,
            "recovery_percent": pct,
            "status": status_label,
            "sessions_count": len(matching),
            "hours_since_last": round(hours, 1),
        }
    return result


@router.get("/exercises")
def list_exercises(muscle: Optional[str] = None, db: Session = Depends(get_db)):
    q = db.query(Exercise)
    if muscle:
        q = q.filter(Exercise.muscle_group_name == muscle)
    return [
        {
            "id": e.id,
            "name": e.name,
            "muscle_group": e.muscle_group_name,
            "equipment": e.equipment,
            "difficulty": e.difficulty,
            "kinematic_type": e.kinematic_type,
            "cue": e.cue,
            "mistakes": e.mistakes,
            "alternative_name": e.alternative_name,
        }
        for e in q.all()
    ]


@router.get("/muscles/recovery")
def get_muscle_recovery(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return _compute_recovery_from_db(db, current_user.id)


@router.get("/workouts")
def list_workouts(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    rows = (
        db.query(Workout)
        .filter(Workout.user_id == current_user.id)
        .order_by(Workout.performed_at.desc())
        .limit(40)
        .all()
    )
    return [
        {
            "id": w.id,
            "title": w.title,
            "split_name": w.split_name,
            "muscles_targeted": w.muscles_targeted,
            "duration_minutes": w.duration_minutes,
            "calories_burned": w.calories_burned,
            "total_volume_kg": round(w.total_volume_kg, 1),
            "performed_at": w.performed_at.isoformat(),
            "sets_count": len(w.sets),
        }
        for w in rows
    ]


@router.post("/workouts", status_code=201)
def log_workout(
    req: WorkoutCreateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    total_volume = sum(s.reps * s.weight_kg for s in req.sets)
    muscles = sorted(set(s.muscle_group for s in req.sets))

    workout = Workout(
        user_id=current_user.id,
        title=req.title.strip(),
        split_name=req.split_name,
        muscles_targeted=muscles,
        duration_minutes=req.duration_minutes,
        calories_burned=req.calories_burned,
        total_volume_kg=round(total_volume, 1),
    )
    db.add(workout)
    db.flush()

    ex_map = {e.name: e.id for e in db.query(Exercise).all()}
    for s in req.sets:
        db.add(
            WorkoutSet(
                user_id=current_user.id,
                workout_id=workout.id,
                exercise_id=ex_map.get(s.exercise_name),
                exercise_name=s.exercise_name,
                muscle_group=s.muscle_group,
                set_number=s.set_number,
                reps=s.reps,
                weight_kg=s.weight_kg,
                rpe=s.rpe,
            )
        )

    profile = db.query(Profile).filter(Profile.user_id == current_user.id).first()
    if profile:
        profile.xp_points += 150
        profile.streak_days += 1

    record_audit_log(
        db,
        current_user.id,
        "fitness.log_workout",
        "workout",
        workout.id,
        {"total_volume_kg": workout.total_volume_kg, "muscles": muscles},
    )
    db.commit()
    return {
        "id": workout.id,
        "title": workout.title,
        "total_volume_kg": workout.total_volume_kg,
        "muscles_targeted": muscles,
        "xp_awarded": 150,
    }


@router.get("/progressive-overload")
def get_progressive_overload(
    exercise_name: Optional[str] = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    q = db.query(WorkoutSet).filter(WorkoutSet.user_id == current_user.id)
    if exercise_name:
        q = q.filter(WorkoutSet.exercise_name == exercise_name)
    sets = q.order_by(WorkoutSet.created_at.desc()).limit(100).all()

    by_exercise: dict[str, list[WorkoutSet]] = {}
    for s in sets:
        by_exercise.setdefault(s.exercise_name, []).append(s)

    recommendations = []
    for name, ex_sets in by_exercise.items():
        latest = ex_sets[0]
        next_weight = latest.weight_kg + 2.5 if (latest.reps >= 10 or (latest.rpe is not None and latest.rpe <= 8.0)) else latest.weight_kg
        next_reps = latest.reps if next_weight > latest.weight_kg else latest.reps + 1
        recommendations.append(
            {
                "exercise_name": name,
                "last_weight_kg": latest.weight_kg,
                "last_reps": latest.reps,
                "recommended_weight_kg": round(next_weight, 1),
                "recommended_reps": next_reps,
                "rationale": "Increase +2.5kg when reps >= 10 or RPE <= 8.0; otherwise add +1 rep.",
            }
        )
    return recommendations


@router.get("/metrics")
def list_body_metrics(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    rows = (
        db.query(BodyMetric)
        .filter(BodyMetric.user_id == current_user.id)
        .order_by(BodyMetric.recorded_at.desc())
        .limit(30)
        .all()
    )
    return [
        {
            "id": m.id,
            "weight_kg": m.weight_kg,
            "body_fat_percent": m.body_fat_percent,
            "waist_cm": m.waist_cm,
            "hydration_liters": m.hydration_liters,
            "photo_note": m.photo_note,
            "recorded_at": m.recorded_at.isoformat(),
        }
        for m in rows
    ]


@router.post("/metrics", status_code=201)
def log_body_metric(
    req: BodyMetricRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    metric = BodyMetric(
        user_id=current_user.id,
        weight_kg=req.weight_kg,
        body_fat_percent=req.body_fat_percent,
        waist_cm=req.waist_cm,
        hydration_liters=req.hydration_liters,
        photo_note=req.photo_note,
    )
    db.add(metric)
    db.commit()
    return {"id": metric.id, "weight_kg": metric.weight_kg, "hydration_liters": metric.hydration_liters}
