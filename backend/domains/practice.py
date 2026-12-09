from fastapi import APIRouter, Depends
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session
from core.database import get_db
from core.security import get_current_user, record_audit_log
from db.models import PracticeSubmission, Profile, Skill, User

router = APIRouter(prefix="/v1/practice", tags=["Practice OS"])

PRACTICE_CATALOG = [
    {
        "id": "prac-code-1",
        "title": "Two-Pointer Subarray Optimization",
        "category": "Coding Challenge",
        "skill_name": "Algorithms & Problem Solving",
        "estimated_minutes": 25,
        "xp_reward": 80,
        "keywords": ["pointer", "o(n)", "window", "complexity", "left", "right"],
    },
    {
        "id": "prac-tech-2",
        "title": "FastAPI Rate Limiter & Auth Middleware Design",
        "category": "Technical Exercise",
        "skill_name": "Backend Systems",
        "estimated_minutes": 30,
        "xp_reward": 90,
        "keywords": ["jwt", "token", "middleware", "401", "database", "index"],
    },
    {
        "id": "prac-comm-3",
        "title": "STAR Behavioral Answer: Resolving a Production Incident",
        "category": "Communication Exercise",
        "skill_name": "Technical Communication",
        "estimated_minutes": 15,
        "xp_reward": 60,
        "keywords": ["situation", "task", "action", "result", "impact", "metric"],
    },
    {
        "id": "prac-int-4",
        "title": "Mock System Design: Cross-Device Offline Sync Engine",
        "category": "Interview Practice",
        "skill_name": "System Architecture",
        "estimated_minutes": 35,
        "xp_reward": 110,
        "keywords": ["conflict", "idempotent", "queue", "seq", "timestamp", "offline"],
    },
]


class SubmissionRequest(BaseModel):
    challenge_id: str
    submission_text: str = Field(..., min_length=10)
    duration_minutes: int = Field(default=20, ge=1, le=240)


@router.get("/challenges")
def list_challenges(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    subs = db.query(PracticeSubmission).filter(PracticeSubmission.user_id == current_user.id).all()
    passed_ids = {s.challenge_id for s in subs if s.passed}
    return [{**c, "passed": c["id"] in passed_ids} for c in PRACTICE_CATALOG]


@router.get("/submissions")
def list_submissions(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    rows = (
        db.query(PracticeSubmission)
        .filter(PracticeSubmission.user_id == current_user.id)
        .order_by(PracticeSubmission.created_at.desc())
        .all()
    )
    return [
        {
            "id": s.id,
            "challenge_id": s.challenge_id,
            "title": s.title,
            "category": s.category,
            "score": s.score,
            "passed": s.passed,
            "xp_awarded": s.xp_awarded,
            "duration_minutes": s.duration_minutes,
        }
        for s in rows
    ]


@router.post("/submissions", status_code=201)
def submit_practice(
    req: SubmissionRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    challenge = next((c for c in PRACTICE_CATALOG if c["id"] == req.challenge_id), None)
    title = challenge["title"] if challenge else f"Custom Practice ({req.challenge_id})"
    category = challenge["category"] if challenge else "Project Assignment"
    keywords = challenge["keywords"] if challenge else ["test", "plan", "verify"]
    xp_reward = challenge["xp_reward"] if challenge else 60
    skill_name = challenge["skill_name"] if challenge else "General Practice"

    lower = req.submission_text.lower()
    hits = sum(1 for kw in keywords if kw in lower)
    length_bonus = min(40.0, len(req.submission_text.strip()) / 3.0)
    score = min(100.0, round((hits / max(len(keywords), 1)) * 60.0 + length_bonus, 1))
    passed = score >= 55.0
    awarded = xp_reward if passed else round(xp_reward * 0.25)

    sub = PracticeSubmission(
        user_id=current_user.id,
        challenge_id=req.challenge_id,
        title=title,
        category=category,
        submission_text=req.submission_text.strip(),
        score=score,
        passed=passed,
        xp_awarded=awarded,
        duration_minutes=req.duration_minutes,
    )
    db.add(sub)

    profile = db.query(Profile).filter(Profile.user_id == current_user.id).first()
    if profile:
        profile.xp_points += awarded

    if passed:
        skill = (
            db.query(Skill)
            .filter(Skill.user_id == current_user.id, Skill.name == skill_name)
            .first()
        )
        if not skill:
            skill = Skill(
                user_id=current_user.id,
                name=skill_name,
                category=category,
                proficiency_score=35.0,
                verified=True,
                evidence_count=1,
            )
            db.add(skill)
        else:
            skill.proficiency_score = min(100.0, round(skill.proficiency_score + 12.0, 1))
            skill.verified = True
            skill.evidence_count += 1

    record_audit_log(db, current_user.id, "practice.submit", "practice_submission", sub.id, {"score": score, "passed": passed})
    db.commit()
    return {
        "id": sub.id,
        "score": sub.score,
        "passed": sub.passed,
        "xp_awarded": sub.xp_awarded,
        "skill_verified": skill_name if passed else None,
    }
