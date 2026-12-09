from datetime import datetime, timezone
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session
from core.database import get_db
from core.security import get_current_user, record_audit_log
from db.models import (
    CareerApplication,
    CareerRoadmap,
    PracticeSubmission,
    Profile,
    Skill,
    User,
)

router = APIRouter(prefix="/v1/career", tags=["Career OS"])

CAREER_LIBRARY = [
    {"category": "Technology & AI", "fields": ["Software Development", "AI & Machine Learning", "Cybersecurity", "Data Science", "Cloud Architecture"]},
    {"category": "Medical & Life Sciences", "fields": ["MBBS / Clinical Medicine", "Biotechnology", "Sports Medicine"]},
    {"category": "Defence & Aviation", "fields": ["Armed Forces (NDA/CDS)", "Commercial Aviation", "Aerospace Systems"]},
    {"category": "Business & Finance", "fields": ["Product Management", "Quantitative Finance", "Entrepreneurship"]},
    {"category": "Design & Media", "fields": ["UI/UX Product Design", "3D Graphics & Game Dev"]},
]

STAGE_TEMPLATES = [
    ("Foundations & Environment", "Core literacy, tooling setup, and daily workflow discipline", 2),
    ("Core Fundamentals", "First-principles fluency and daily problem-solving reps", 4),
    ("Structured Applied Practice", "Guided exercises, peer benchmarks, and debugging habits", 4),
    ("Domain Specialization", "Deep focus on target specialization tools and architectures", 5),
    ("Flagship Project Build", "Ship an end-to-end verifiable capstone project with documentation", 4),
    ("Systems & Quality Engineering", "Testing, security, observability, and performance optimization", 3),
    ("Portfolio & Resume Packaging", "Quantified impact resume, live demos, and public portfolio", 2),
    ("Mock Interviews & Simulations", "Timed technical, behavioral, and case-study evaluations", 3),
    ("Applications & Career Launch", "Targeted internship/job pipeline, outreach, and continuous iteration", 4),
]


class GenerateRoadmapRequest(BaseModel):
    career_name: str = Field(..., min_length=2, max_length=140)
    experience_level: str = "Beginner"


class SkillUpsertRequest(BaseModel):
    name: str = Field(..., min_length=1, max_length=120)
    category: str = "Technical"
    proficiency_score: float = Field(default=25.0, ge=0, le=100)
    target_score: float = Field(default=90.0, ge=10, le=100)


class ApplicationCreateRequest(BaseModel):
    company: str = Field(..., min_length=1, max_length=140)
    role_title: str = Field(..., min_length=1, max_length=140)
    opportunity_type: str = "internship"
    status: str = "applied"
    notes: str = ""


class ApplicationUpdateRequest(BaseModel):
    status: Optional[str] = None
    notes: Optional[str] = None


def _build_stages(career_name: str, exp: str) -> list[dict]:
    multiplier = 0.8 if exp.lower() == "advanced" else (1.0 if exp.lower() == "intermediate" else 1.2)
    return [
        {
            "number": idx + 1,
            "title": f"{title} ({career_name})",
            "description": desc,
            "status": "in_progress" if idx == 0 else "pending",
            "estimatedWeeks": max(1, round(weeks * multiplier)),
        }
        for idx, (title, desc, weeks) in enumerate(STAGE_TEMPLATES)
    ]


@router.get("/discovery")
def career_discovery(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    profile = db.query(Profile).filter(Profile.user_id == current_user.id).first()
    skills = db.query(Skill).filter(Skill.user_id == current_user.id).all()
    interests = set(i.lower() for i in (profile.interests if profile else []))

    recommendations = []
    for group in CAREER_LIBRARY:
        for field in group["fields"]:
            score = 60.0
            if profile and profile.primary_career.lower() == field.lower():
                score += 20.0
            if any(word in interests for word in field.lower().split()):
                score += 12.0
            if skills:
                score += min(8.0, len(skills) * 2.0)
            recommendations.append(
                {
                    "field": field,
                    "category": group["category"],
                    "compatibility_score": min(99.0, round(score, 1)),
                }
            )
    return {"categories": CAREER_LIBRARY, "ranked": sorted(recommendations, key=lambda x: x["compatibility_score"], reverse=True)}


@router.get("/roadmap")
def get_active_roadmap(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    roadmap = (
        db.query(CareerRoadmap)
        .filter(CareerRoadmap.user_id == current_user.id, CareerRoadmap.is_active.is_(True))
        .order_by(CareerRoadmap.updated_at.desc())
        .first()
    )
    if not roadmap:
        profile = db.query(Profile).filter(Profile.user_id == current_user.id).first()
        career_name = profile.primary_career if profile else "Software Development"
        exp = profile.experience_level if profile else "Beginner"
        roadmap = CareerRoadmap(
            user_id=current_user.id,
            career_name=career_name,
            experience_level=exp,
            compatibility_score=78.0,
            stages=_build_stages(career_name, exp),
            skill_gaps=[
                {"skill": "Core Problem Solving", "current": 35, "target": 85},
                {"skill": "System Design & Projects", "current": 25, "target": 80},
            ],
            recommended_projects=[
                {"title": f"{career_name} Capstone Tracker", "difficulty": "Intermediate"},
                {"title": f"{career_name} API & Test Suite", "difficulty": "Intermediate"},
            ],
        )
        db.add(roadmap)
        db.commit()
        db.refresh(roadmap)

    return {
        "id": roadmap.id,
        "career_name": roadmap.career_name,
        "experience_level": roadmap.experience_level,
        "compatibility_score": roadmap.compatibility_score,
        "stages": roadmap.stages,
        "skill_gaps": roadmap.skill_gaps,
        "recommended_projects": roadmap.recommended_projects,
    }


@router.post("/roadmap/generate", status_code=201)
def generate_roadmap(
    req: GenerateRoadmapRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    db.query(CareerRoadmap).filter(
        CareerRoadmap.user_id == current_user.id, CareerRoadmap.is_active.is_(True)
    ).update({"is_active": False})

    roadmap = CareerRoadmap(
        user_id=current_user.id,
        career_name=req.career_name.strip(),
        experience_level=req.experience_level,
        compatibility_score=82.0,
        stages=_build_stages(req.career_name.strip(), req.experience_level),
        skill_gaps=[
            {"skill": f"{req.career_name.strip()} Core", "current": 30, "target": 85},
            {"skill": "Applied Portfolio Delivery", "current": 20, "target": 80},
        ],
        recommended_projects=[
            {"title": f"Verified {req.career_name.strip()} Portfolio Build", "difficulty": "Intermediate"},
            {"title": "Interview Readiness Case Study", "difficulty": "Advanced"},
        ],
        is_active=True,
    )
    db.add(roadmap)
    profile = db.query(Profile).filter(Profile.user_id == current_user.id).first()
    if profile:
        profile.primary_career = req.career_name.strip()
    record_audit_log(db, current_user.id, "career.generate_roadmap", "career_roadmap", roadmap.id)
    db.commit()
    db.refresh(roadmap)
    return get_active_roadmap(current_user=current_user, db=db)


@router.patch("/roadmap/{roadmap_id}/stage/{stage_number}")
def toggle_roadmap_stage(
    roadmap_id: str,
    stage_number: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    roadmap = (
        db.query(CareerRoadmap)
        .filter(CareerRoadmap.id == roadmap_id, CareerRoadmap.user_id == current_user.id)
        .first()
    )
    if not roadmap:
        raise HTTPException(status_code=404, detail="Roadmap not found")

    updated_stages = []
    toggled_to = None
    for st in roadmap.stages:
        if st.get("number") == stage_number:
            next_status = "completed" if st.get("status") != "completed" else "in_progress"
            toggled_to = next_status
            updated_stages.append({**st, "status": next_status})
        else:
            updated_stages.append(st)

    if toggled_to is None:
        raise HTTPException(status_code=404, detail="Stage number not found")

    roadmap.stages = updated_stages
    profile = db.query(Profile).filter(Profile.user_id == current_user.id).first()
    if profile and toggled_to == "completed":
        profile.xp_points += 120
    db.commit()
    return {"roadmap_id": roadmap.id, "stage_number": stage_number, "status": toggled_to, "stages": roadmap.stages}


@router.get("/skills")
def list_skills(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    rows = db.query(Skill).filter(Skill.user_id == current_user.id).all()
    return [
        {
            "id": s.id,
            "name": s.name,
            "category": s.category,
            "proficiency_score": s.proficiency_score,
            "target_score": s.target_score,
            "verified": s.verified,
            "evidence_count": s.evidence_count,
            "gap": max(0.0, round(s.target_score - s.proficiency_score, 1)),
        }
        for s in rows
    ]


@router.post("/skills", status_code=201)
def upsert_skill(
    req: SkillUpsertRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    existing = (
        db.query(Skill)
        .filter(Skill.user_id == current_user.id, Skill.name == req.name.strip())
        .first()
    )
    if existing:
        existing.proficiency_score = req.proficiency_score
        existing.target_score = req.target_score
        existing.category = req.category
        db.commit()
        return {"id": existing.id, "name": existing.name, "proficiency_score": existing.proficiency_score}

    skill = Skill(
        user_id=current_user.id,
        name=req.name.strip(),
        category=req.category,
        proficiency_score=req.proficiency_score,
        target_score=req.target_score,
    )
    db.add(skill)
    db.commit()
    return {"id": skill.id, "name": skill.name, "proficiency_score": skill.proficiency_score}


@router.get("/applications")
def list_applications(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    rows = (
        db.query(CareerApplication)
        .filter(CareerApplication.user_id == current_user.id)
        .order_by(CareerApplication.updated_at.desc())
        .all()
    )
    return [
        {
            "id": a.id,
            "company": a.company,
            "role_title": a.role_title,
            "opportunity_type": a.opportunity_type,
            "status": a.status,
            "notes": a.notes,
        }
        for a in rows
    ]


@router.post("/applications", status_code=201)
def create_application(
    req: ApplicationCreateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    app_row = CareerApplication(
        user_id=current_user.id,
        company=req.company.strip(),
        role_title=req.role_title.strip(),
        opportunity_type=req.opportunity_type,
        status=req.status,
        notes=req.notes,
        applied_at=datetime.now(timezone.utc) if req.status == "applied" else None,
    )
    db.add(app_row)
    db.commit()
    return {"id": app_row.id, "company": app_row.company, "status": app_row.status}


@router.patch("/applications/{app_id}")
def update_application(
    app_id: str,
    req: ApplicationUpdateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    row = (
        db.query(CareerApplication)
        .filter(CareerApplication.id == app_id, CareerApplication.user_id == current_user.id)
        .first()
    )
    if not row:
        raise HTTPException(status_code=404, detail="Application not found")
    if req.status is not None:
        row.status = req.status
    if req.notes is not None:
        row.notes = req.notes
    db.commit()
    return {"id": row.id, "status": row.status, "notes": row.notes}


@router.get("/readiness")
def compute_career_readiness(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    roadmap = (
        db.query(CareerRoadmap)
        .filter(CareerRoadmap.user_id == current_user.id, CareerRoadmap.is_active.is_(True))
        .first()
    )
    skills = db.query(Skill).filter(Skill.user_id == current_user.id).all()
    submissions = db.query(PracticeSubmission).filter(PracticeSubmission.user_id == current_user.id).all()
    apps = db.query(CareerApplication).filter(CareerApplication.user_id == current_user.id).all()

    stages = roadmap.stages if roadmap else []
    stage_pct = (
        (sum(1 for s in stages if s.get("status") == "completed") / len(stages)) * 100
        if stages
        else 0.0
    )
    skill_pct = (
        sum(min(100.0, (s.proficiency_score / max(s.target_score, 1)) * 100) for s in skills) / len(skills)
        if skills
        else 0.0
    )
    practice_pct = min(100.0, (sum(1 for p in submissions if p.passed) / 5.0) * 100)
    pipeline_pct = min(100.0, len(apps) * 20.0)

    readiness = round(0.35 * stage_pct + 0.30 * skill_pct + 0.25 * practice_pct + 0.10 * pipeline_pct, 1)
    return {
        "readiness_score": readiness,
        "components": {
            "roadmap_completion_pct": round(stage_pct, 1),
            "skill_alignment_pct": round(skill_pct, 1),
            "verified_practice_pct": round(practice_pct, 1),
            "application_pipeline_pct": round(pipeline_pct, 1),
        },
        "formula": "0.35*roadmap + 0.30*skills + 0.25*verified_practice + 0.10*pipeline",
    }
