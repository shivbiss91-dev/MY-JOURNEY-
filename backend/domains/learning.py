from datetime import datetime, timedelta, timezone
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session
from core.database import get_db
from core.security import get_current_user
from db.models import Course, FlashcardReview, LearningNote, LearningProgress, User

router = APIRouter(prefix="/v1/learning", tags=["Learn OS"])


class ProgressUpdateRequest(BaseModel):
    completed_lessons: int = Field(..., ge=0)
    total_lessons: int = Field(default=8, ge=1)
    bookmarked: Optional[bool] = None
    quiz_score: Optional[float] = Field(default=None, ge=0, le=100)
    minutes_spent_delta: int = Field(default=0, ge=0, le=600)


class NoteCreateRequest(BaseModel):
    course_id: Optional[str] = None
    title: str = Field(..., min_length=1, max_length=200)
    content: str = Field(..., min_length=1)
    tags: list[str] = []


class FlashcardCreateRequest(BaseModel):
    topic: str = Field(..., min_length=1, max_length=100)
    front_prompt: str = Field(..., min_length=1)
    back_answer: str = Field(..., min_length=1)


class FlashcardReviewRequest(BaseModel):
    quality: int = Field(..., ge=0, le=5)  # SM-2 0..5 recall rating


@router.get("/courses")
def list_courses(
    q: Optional[str] = None,
    level: Optional[str] = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    courses = db.query(Course).all()
    progress_rows = db.query(LearningProgress).filter(LearningProgress.user_id == current_user.id).all()
    prog_by_course = {p.course_id: p for p in progress_rows}

    result = []
    for c in courses:
        if level and level != "All" and c.level.lower() != level.lower():
            continue
        if q:
            needle = q.strip().lower()
            if needle not in c.title.lower() and needle not in c.provider.lower() and needle not in c.category.lower():
                continue
        p = prog_by_course.get(c.id)
        result.append(
            {
                "id": c.id,
                "title": c.title,
                "provider": c.provider,
                "category": c.category,
                "level": c.level,
                "duration_label": c.duration_label,
                "url": c.url,
                "is_free": c.is_free,
                "has_certificate": c.has_certificate,
                "is_verified_link": c.is_verified_link,
                "progress_percent": p.progress_percent if p else 0.0,
                "completed_lessons": p.completed_lessons if p else 0,
                "total_lessons": p.total_lessons if p else 8,
                "bookmarked": p.bookmarked if p else False,
                "quiz_best_score": p.quiz_best_score if p else None,
            }
        )
    return result


@router.post("/courses/{course_id}/progress")
def update_course_progress(
    course_id: str,
    req: ProgressUpdateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    course = db.get(Course, course_id)
    if not course:
        raise HTTPException(status_code=404, detail="Course not found")

    row = (
        db.query(LearningProgress)
        .filter(LearningProgress.user_id == current_user.id, LearningProgress.course_id == course_id)
        .first()
    )
    if not row:
        row = LearningProgress(
            user_id=current_user.id,
            course_id=course_id,
            total_lessons=req.total_lessons,
            minutes_spent=0,
        )
        db.add(row)

    row.total_lessons = req.total_lessons
    row.completed_lessons = min(req.completed_lessons, req.total_lessons)
    row.progress_percent = round((row.completed_lessons / row.total_lessons) * 100, 1)
    if req.bookmarked is not None:
        row.bookmarked = req.bookmarked
    if req.quiz_score is not None:
        row.quiz_best_score = max(row.quiz_best_score or 0.0, req.quiz_score)
    row.minutes_spent = (row.minutes_spent or 0) + req.minutes_spent_delta
    db.commit()
    return {
        "course_id": course_id,
        "progress_percent": row.progress_percent,
        "completed_lessons": row.completed_lessons,
        "bookmarked": row.bookmarked,
        "quiz_best_score": row.quiz_best_score,
    }


@router.get("/notes")
def list_notes(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    rows = (
        db.query(LearningNote)
        .filter(LearningNote.user_id == current_user.id)
        .order_by(LearningNote.updated_at.desc())
        .all()
    )
    return [
        {"id": n.id, "course_id": n.course_id, "title": n.title, "content": n.content, "tags": n.tags}
        for n in rows
    ]


@router.post("/notes", status_code=201)
def create_note(
    req: NoteCreateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    note = LearningNote(
        user_id=current_user.id,
        course_id=req.course_id,
        title=req.title.strip(),
        content=req.content.strip(),
        tags=req.tags,
    )
    db.add(note)
    db.commit()
    return {"id": note.id, "title": note.title, "content": note.content}


@router.delete("/notes/{note_id}")
def delete_note(
    note_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    row = db.query(LearningNote).filter(LearningNote.id == note_id, LearningNote.user_id == current_user.id).first()
    if not row:
        raise HTTPException(status_code=404, detail="Note not found")
    db.delete(row)
    db.commit()
    return {"deleted": note_id}


@router.get("/flashcards")
def list_flashcards(
    due_only: bool = False,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    q = db.query(FlashcardReview).filter(FlashcardReview.user_id == current_user.id)
    if due_only:
        q = q.filter(FlashcardReview.next_review_at <= datetime.now(timezone.utc))
    rows = q.order_by(FlashcardReview.next_review_at.asc()).all()
    return [
        {
            "id": c.id,
            "topic": c.topic,
            "front_prompt": c.front_prompt,
            "back_answer": c.back_answer,
            "ease_factor": round(c.ease_factor, 2),
            "interval_days": c.interval_days,
            "repetitions": c.repetitions,
            "next_review_at": c.next_review_at.isoformat(),
        }
        for c in rows
    ]


@router.post("/flashcards", status_code=201)
def create_flashcard(
    req: FlashcardCreateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    card = FlashcardReview(
        user_id=current_user.id,
        topic=req.topic.strip(),
        front_prompt=req.front_prompt.strip(),
        back_answer=req.back_answer.strip(),
    )
    db.add(card)
    db.commit()
    return {"id": card.id, "topic": card.topic, "next_review_at": card.next_review_at.isoformat()}


@router.post("/flashcards/{card_id}/review")
def review_flashcard_sm2(
    card_id: str,
    req: FlashcardReviewRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    card = (
        db.query(FlashcardReview)
        .filter(FlashcardReview.id == card_id, FlashcardReview.user_id == current_user.id)
        .first()
    )
    if not card:
        raise HTTPException(status_code=404, detail="Flashcard not found")

    q = req.quality
    if q < 3:
        card.repetitions = 0
        card.interval_days = 1
    else:
        if card.repetitions == 0:
            card.interval_days = 1
        elif card.repetitions == 1:
            card.interval_days = 6
        else:
            card.interval_days = max(1, round(card.interval_days * card.ease_factor))
        card.repetitions += 1

    new_ef = card.ease_factor + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02))
    card.ease_factor = max(1.3, new_ef)
    card.last_quality = q
    card.next_review_at = datetime.now(timezone.utc) + timedelta(days=card.interval_days)
    db.commit()
    return {
        "id": card.id,
        "ease_factor": round(card.ease_factor, 2),
        "interval_days": card.interval_days,
        "repetitions": card.repetitions,
        "next_review_at": card.next_review_at.isoformat(),
    }
