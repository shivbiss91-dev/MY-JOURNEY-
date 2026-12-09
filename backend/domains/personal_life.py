from datetime import datetime, timezone
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session
from core.database import get_db
from core.security import get_current_user
from db.models import Habit, HabitLog, JournalEntry, Reminder, SleepLog, Task, User

router = APIRouter(prefix="/v1/life", tags=["My Life"])


class TaskCreateRequest(BaseModel):
    title: str = Field(..., min_length=1, max_length=200)
    category: str = "Career"
    goal_id: Optional[str] = None
    scheduled_time: Optional[str] = None
    estimated_minutes: int = Field(default=30, ge=5, le=480)


class TaskUpdateRequest(BaseModel):
    completed: Optional[bool] = None
    title: Optional[str] = None
    scheduled_time: Optional[str] = None


class HabitCreateRequest(BaseModel):
    name: str = Field(..., min_length=1, max_length=140)
    category: str = "Health"
    target_per_week: int = Field(default=7, ge=1, le=7)


class JournalCreateRequest(BaseModel):
    title: str = Field(..., min_length=1, max_length=200)
    content: str = Field(..., min_length=1)
    mood: str = "steady"
    ai_shared: bool = False  # Private by default


class SleepCreateRequest(BaseModel):
    duration_hours: float = Field(..., gt=0, le=24)
    quality_score: int = Field(default=80, ge=1, le=100)
    sleep_date: Optional[str] = None


class ReminderCreateRequest(BaseModel):
    title: str = Field(..., min_length=1, max_length=200)
    domain: str = "personal_life"
    remind_at: datetime


@router.get("/tasks")
def list_tasks(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    rows = db.query(Task).filter(Task.user_id == current_user.id).order_by(Task.created_at.desc()).all()
    return [
        {
            "id": t.id,
            "title": t.title,
            "category": t.category,
            "goal_id": t.goal_id,
            "scheduled_time": t.scheduled_time,
            "estimated_minutes": t.estimated_minutes,
            "completed": t.completed,
        }
        for t in rows
    ]


@router.post("/tasks", status_code=201)
def create_task(
    req: TaskCreateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    task = Task(
        user_id=current_user.id,
        title=req.title.strip(),
        category=req.category,
        goal_id=req.goal_id,
        scheduled_time=req.scheduled_time,
        estimated_minutes=req.estimated_minutes,
    )
    db.add(task)
    db.commit()
    return {"id": task.id, "title": task.title, "completed": task.completed}


@router.patch("/tasks/{task_id}")
def update_task(
    task_id: str,
    req: TaskUpdateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    task = db.query(Task).filter(Task.id == task_id, Task.user_id == current_user.id).first()
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    if req.completed is not None:
        task.completed = req.completed
    if req.title is not None and req.title.strip():
        task.title = req.title.strip()
    if req.scheduled_time is not None:
        task.scheduled_time = req.scheduled_time
    db.commit()
    return {"id": task.id, "completed": task.completed, "title": task.title}


@router.delete("/tasks/{task_id}")
def delete_task(task_id: str, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    task = db.query(Task).filter(Task.id == task_id, Task.user_id == current_user.id).first()
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    db.delete(task)
    db.commit()
    return {"deleted": task_id}


@router.get("/habits")
def list_habits(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    today = datetime.now(timezone.utc).strftime("%Y-%m-%d")
    habits = db.query(Habit).filter(Habit.user_id == current_user.id).all()
    done_ids = {
        log.habit_id
        for log in db.query(HabitLog)
        .filter(HabitLog.user_id == current_user.id, HabitLog.logged_date == today, HabitLog.completed.is_(True))
        .all()
    }
    return [
        {
            "id": h.id,
            "name": h.name,
            "category": h.category,
            "current_streak": h.current_streak,
            "target_per_week": h.target_per_week,
            "done_today": h.id in done_ids,
        }
        for h in habits
    ]


@router.post("/habits", status_code=201)
def create_habit(
    req: HabitCreateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    habit = Habit(
        user_id=current_user.id,
        name=req.name.strip(),
        category=req.category,
        target_per_week=req.target_per_week,
    )
    db.add(habit)
    db.commit()
    return {"id": habit.id, "name": habit.name}


@router.post("/habits/{habit_id}/toggle")
def toggle_habit(
    habit_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    habit = db.query(Habit).filter(Habit.id == habit_id, Habit.user_id == current_user.id).first()
    if not habit:
        raise HTTPException(status_code=404, detail="Habit not found")

    today = datetime.now(timezone.utc).strftime("%Y-%m-%d")
    log = (
        db.query(HabitLog)
        .filter(HabitLog.habit_id == habit.id, HabitLog.user_id == current_user.id, HabitLog.logged_date == today)
        .first()
    )
    if log and log.completed:
        log.completed = False
        habit.current_streak = max(0, habit.current_streak - 1)
        done = False
    elif log:
        log.completed = True
        habit.current_streak += 1
        done = True
    else:
        db.add(HabitLog(user_id=current_user.id, habit_id=habit.id, logged_date=today, completed=True))
        habit.current_streak += 1
        done = True

    db.commit()
    return {"habit_id": habit.id, "done_today": done, "current_streak": habit.current_streak}


@router.get("/journal")
def list_journal(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    rows = (
        db.query(JournalEntry)
        .filter(JournalEntry.user_id == current_user.id)
        .order_by(JournalEntry.created_at.desc())
        .all()
    )
    return [
        {
            "id": j.id,
            "title": j.title,
            "content": j.content,
            "mood": j.mood,
            "ai_shared": j.ai_shared,
            "created_at": j.created_at.isoformat(),
        }
        for j in rows
    ]


@router.post("/journal", status_code=201)
def create_journal_entry(
    req: JournalCreateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    entry = JournalEntry(
        user_id=current_user.id,
        title=req.title.strip(),
        content=req.content.strip(),
        mood=req.mood,
        ai_shared=req.ai_shared,
    )
    db.add(entry)
    db.commit()
    return {"id": entry.id, "title": entry.title, "ai_shared": entry.ai_shared}


@router.delete("/journal/{entry_id}")
def delete_journal_entry(
    entry_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    row = (
        db.query(JournalEntry)
        .filter(JournalEntry.id == entry_id, JournalEntry.user_id == current_user.id)
        .first()
    )
    if not row:
        raise HTTPException(status_code=404, detail="Journal entry not found")
    db.delete(row)
    db.commit()
    return {"deleted": entry_id}


@router.get("/sleep")
def list_sleep_logs(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    rows = (
        db.query(SleepLog)
        .filter(SleepLog.user_id == current_user.id)
        .order_by(SleepLog.created_at.desc())
        .limit(30)
        .all()
    )
    return [
        {
            "id": s.id,
            "duration_hours": s.duration_hours,
            "quality_score": s.quality_score,
            "sleep_date": s.sleep_date,
        }
        for s in rows
    ]


@router.post("/sleep", status_code=201)
def log_sleep(
    req: SleepCreateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    date_str = req.sleep_date or datetime.now(timezone.utc).strftime("%Y-%m-%d")
    row = SleepLog(
        user_id=current_user.id,
        duration_hours=req.duration_hours,
        quality_score=req.quality_score,
        sleep_date=date_str,
    )
    db.add(row)
    db.commit()
    return {"id": row.id, "duration_hours": row.duration_hours, "sleep_date": row.sleep_date}


@router.get("/reminders")
def list_reminders(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    rows = (
        db.query(Reminder)
        .filter(Reminder.user_id == current_user.id)
        .order_by(Reminder.remind_at.asc())
        .all()
    )
    return [
        {
            "id": r.id,
            "title": r.title,
            "domain": r.domain,
            "remind_at": r.remind_at.isoformat(),
            "is_sent": r.is_sent,
        }
        for r in rows
    ]


@router.post("/reminders", status_code=201)
def create_reminder(
    req: ReminderCreateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    r = Reminder(
        user_id=current_user.id,
        title=req.title.strip(),
        domain=req.domain,
        remind_at=req.remind_at,
    )
    db.add(r)
    db.commit()
    return {"id": r.id, "title": r.title, "remind_at": r.remind_at.isoformat()}
