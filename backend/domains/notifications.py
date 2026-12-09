from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from core.database import get_db
from core.security import get_current_user
from db.models import Notification, Reminder, User

router = APIRouter(prefix="/v1/notifications", tags=["Notifications"])


@router.get("")
def list_notifications(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    # Promote any due unsent reminders into real in-app notifications
    now = datetime.now(timezone.utc)
    due = (
        db.query(Reminder)
        .filter(Reminder.user_id == current_user.id, Reminder.is_sent.is_(False))
        .all()
    )
    for rem in due:
        r_time = rem.remind_at if rem.remind_at.tzinfo else rem.remind_at.replace(tzinfo=timezone.utc)
        if r_time <= now:
            rem.is_sent = True
            db.add(
                Notification(
                    user_id=current_user.id,
                    title=f"Reminder: {rem.title}",
                    body=f"Scheduled {rem.domain} reminder is due.",
                    domain=rem.domain,
                )
            )
    db.commit()

    rows = (
        db.query(Notification)
        .filter(Notification.user_id == current_user.id)
        .order_by(Notification.created_at.desc())
        .limit(40)
        .all()
    )
    return [
        {
            "id": n.id,
            "title": n.title,
            "body": n.body,
            "domain": n.domain,
            "is_read": n.is_read,
            "created_at": n.created_at.isoformat(),
        }
        for n in rows
    ]


@router.post("/{notification_id}/read")
def mark_notification_read(
    notification_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    row = (
        db.query(Notification)
        .filter(Notification.id == notification_id, Notification.user_id == current_user.id)
        .first()
    )
    if not row:
        raise HTTPException(status_code=404, detail="Notification not found")
    row.is_read = True
    db.commit()
    return {"id": row.id, "is_read": True}
