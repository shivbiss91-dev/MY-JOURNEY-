from datetime import datetime
from typing import Any, Optional
from fastapi import APIRouter, Depends
from pydantic import BaseModel
from sqlalchemy import func
from sqlalchemy.orm import Session
from core.database import get_db
from core.security import get_current_user
from db.models import Goal, Habit, JournalEntry, Meal, SyncOperation, Task, User

router = APIRouter(prefix="/v1/sync", tags=["Cross-Device Sync"])


class SyncOpInput(BaseModel):
    operation_id: str
    device_id: str = "web-client"
    entity_type: str  # task | goal | meal | habit | journal
    entity_id: str
    operation: str = "upsert"  # upsert | delete
    payload: dict[str, Any] = {}
    client_updated_at: Optional[datetime] = None


class SyncPushRequest(BaseModel):
    operations: list[SyncOpInput]


def _next_seq(db: Session, user_id: str) -> int:
    max_seq = db.query(func.max(SyncOperation.seq)).filter(SyncOperation.user_id == user_id).scalar()
    return int(max_seq or 0) + 1


@router.post("/push")
def push_sync_operations(
    req: SyncPushRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    applied_ids: list[str] = []
    skipped_ids: list[str] = []
    next_seq = _next_seq(db, current_user.id)

    for op in req.operations:
        exists = (
            db.query(SyncOperation)
            .filter(SyncOperation.id == op.operation_id, SyncOperation.user_id == current_user.id)
            .first()
        )
        if exists:
            skipped_ids.append(op.operation_id)
            continue

        # Apply supported idempotent entity mutations scoped strictly to current_user
        if op.entity_type == "task":
            task = db.query(Task).filter(Task.id == op.entity_id, Task.user_id == current_user.id).first()
            if op.operation == "delete" and task:
                db.delete(task)
            elif op.operation == "upsert":
                if task:
                    task.title = op.payload.get("title", task.title)
                    task.completed = bool(op.payload.get("completed", task.completed))
                else:
                    db.add(
                        Task(
                            id=op.entity_id,
                            user_id=current_user.id,
                            title=str(op.payload.get("title", "Synced Task")),
                            category=str(op.payload.get("category", "Career")),
                            completed=bool(op.payload.get("completed", False)),
                        )
                    )
        elif op.entity_type == "goal":
            goal = db.query(Goal).filter(Goal.id == op.entity_id, Goal.user_id == current_user.id).first()
            if op.operation == "delete" and goal:
                db.delete(goal)
            elif op.operation == "upsert":
                if goal:
                    goal.current_value = float(op.payload.get("current_value", goal.current_value))
                else:
                    db.add(
                        Goal(
                            id=op.entity_id,
                            user_id=current_user.id,
                            title=str(op.payload.get("title", "Synced Goal")),
                            domain=str(op.payload.get("domain", "personal_life")),
                            target_value=float(op.payload.get("target_value", 100.0)),
                            current_value=float(op.payload.get("current_value", 0.0)),
                        )
                    )
        elif op.entity_type == "journal":
            entry = (
                db.query(JournalEntry)
                .filter(JournalEntry.id == op.entity_id, JournalEntry.user_id == current_user.id)
                .first()
            )
            if op.operation == "delete" and entry:
                db.delete(entry)
            elif op.operation == "upsert" and not entry:
                db.add(
                    JournalEntry(
                        id=op.entity_id,
                        user_id=current_user.id,
                        title=str(op.payload.get("title", "Synced Reflection")),
                        content=str(op.payload.get("content", "")),
                        ai_shared=bool(op.payload.get("ai_shared", False)),
                    )
                )
        elif op.entity_type == "habit":
            habit = db.query(Habit).filter(Habit.id == op.entity_id, Habit.user_id == current_user.id).first()
            if op.operation == "delete" and habit:
                db.delete(habit)
            elif op.operation == "upsert" and not habit:
                db.add(
                    Habit(
                        id=op.entity_id,
                        user_id=current_user.id,
                        name=str(op.payload.get("name", "Synced Habit")),
                        category=str(op.payload.get("category", "Health")),
                    )
                )
        elif op.entity_type == "meal" and op.operation == "upsert":
            meal = db.query(Meal).filter(Meal.id == op.entity_id, Meal.user_id == current_user.id).first()
            if not meal:
                db.add(
                    Meal(
                        id=op.entity_id,
                        user_id=current_user.id,
                        name=str(op.payload.get("name", "Synced Meal")),
                        category=str(op.payload.get("category", "Lunch")),
                        calories=int(op.payload.get("calories", 300)),
                        protein_grams=float(op.payload.get("protein_grams", 20.0)),
                        carb_grams=float(op.payload.get("carb_grams", 30.0)),
                        fat_grams=float(op.payload.get("fat_grams", 10.0)),
                    )
                )

        db.add(
            SyncOperation(
                id=op.operation_id,
                seq=next_seq,
                user_id=current_user.id,
                device_id=op.device_id,
                entity_type=op.entity_type,
                entity_id=op.entity_id,
                operation=op.operation,
                payload=op.payload,
                client_updated_at=op.client_updated_at,
            )
        )
        next_seq += 1
        applied_ids.append(op.operation_id)

    db.commit()
    return {
        "applied_operation_ids": applied_ids,
        "skipped_duplicate_ids": skipped_ids,
        "latest_seq": next_seq - 1,
    }


@router.get("/pull")
def pull_sync_operations(
    since_seq: int = 0,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    ops = (
        db.query(SyncOperation)
        .filter(SyncOperation.user_id == current_user.id, SyncOperation.seq > since_seq)
        .order_by(SyncOperation.seq.asc())
        .all()
    )
    latest = ops[-1].seq if ops else since_seq
    return {
        "since_seq": since_seq,
        "latest_seq": latest,
        "operations": [
            {
                "operation_id": o.id,
                "seq": o.seq,
                "device_id": o.device_id,
                "entity_type": o.entity_type,
                "entity_id": o.entity_id,
                "operation": o.operation,
                "payload": o.payload,
                "applied_at": o.applied_at.isoformat(),
            }
            for o in ops
        ],
    }
