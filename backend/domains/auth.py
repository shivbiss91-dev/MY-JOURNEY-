from datetime import datetime, timezone
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session
from core.database import get_db
from core.security import (
    create_access_token,
    create_refresh_token,
    decode_token,
    get_current_user,
    hash_password,
    hash_token,
    record_audit_log,
    verify_password,
)
from db.models import Habit, Profile, RefreshToken, User

router = APIRouter(prefix="/v1/auth", tags=["Authentication"])


class RegisterRequest(BaseModel):
    email: str = Field(..., min_length=5, max_length=255)
    password: str = Field(..., min_length=8, max_length=128)
    full_name: str = Field(..., min_length=2, max_length=120)
    primary_career: str = "Software Development"
    primary_goal: str = "Lean Hypertrophy"


class LoginRequest(BaseModel):
    email: str
    password: str


class RefreshRequest(BaseModel):
    refresh_token: str


class LogoutRequest(BaseModel):
    refresh_token: Optional[str] = None


def _issue_tokens_for_user(db: Session, user: User) -> dict:
    access_token = create_access_token(user.id, user.email)
    refresh_token, expires_at = create_refresh_token(user.id)
    db.add(
        RefreshToken(
            user_id=user.id,
            token_hash=hash_token(refresh_token),
            expires_at=expires_at,
        )
    )
    return {
        "access_token": access_token,
        "refresh_token": refresh_token,
        "token_type": "bearer",
        "user": {
            "id": user.id,
            "email": user.email,
            "full_name": user.full_name,
            "role": user.role,
        },
    }


@router.post("/register", status_code=status.HTTP_201_CREATED)
def register_user(req: RegisterRequest, db: Session = Depends(get_db)):
    clean_email = req.email.strip().lower()
    if "@" not in clean_email or "." not in clean_email.split("@")[-1]:
        raise HTTPException(status_code=400, detail="Valid email address is required")

    existing = db.query(User).filter(User.email == clean_email).first()
    if existing:
        raise HTTPException(status_code=409, detail="Email is already registered")

    user = User(
        email=clean_email,
        password_hash=hash_password(req.password),
        full_name=req.full_name.strip(),
    )
    db.add(user)
    db.flush()

    profile = Profile(
        user_id=user.id,
        primary_career=req.primary_career,
        primary_goal=req.primary_goal,
        onboarding_completed=False,
    )
    db.add(profile)

    # Starter habits tailored cleanly (no inflated fake metrics)
    starter_habits = [
        Habit(user_id=user.id, name="Hydration 3L", category="Health", current_streak=0),
        Habit(user_id=user.id, name="Strength / Mobility Session", category="Fitness", current_streak=0),
        Habit(user_id=user.id, name="Deep Focus Study Block", category="Career", current_streak=0),
    ]
    db.add_all(starter_habits)

    tokens = _issue_tokens_for_user(db, user)
    record_audit_log(db, user.id, "auth.register", "user", user.id, {"email": clean_email})
    db.commit()
    return tokens


@router.post("/login")
def login_user(req: LoginRequest, db: Session = Depends(get_db)):
    clean_email = req.email.strip().lower()
    user = db.query(User).filter(User.email == clean_email).first()
    if not user or not verify_password(req.password, user.password_hash):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid email or password")
    if not user.is_active:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Account disabled")

    tokens = _issue_tokens_for_user(db, user)
    record_audit_log(db, user.id, "auth.login", "user", user.id)
    db.commit()
    return tokens


@router.post("/refresh")
def refresh_access_token(req: RefreshRequest, db: Session = Depends(get_db)):
    payload = decode_token(req.refresh_token, expected_type="refresh")
    token_hash = hash_token(req.refresh_token)
    stored = db.query(RefreshToken).filter(RefreshToken.token_hash == token_hash).first()
    if not stored or stored.revoked:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Refresh token revoked")

    exp = stored.expires_at
    if exp.tzinfo is None:
        exp = exp.replace(tzinfo=timezone.utc)
    if exp < datetime.now(timezone.utc):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Refresh token expired")

    user = db.get(User, payload.get("sub"))
    if not user or not user.is_active:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="User not active")

    stored.revoked = True
    tokens = _issue_tokens_for_user(db, user)
    db.commit()
    return tokens


@router.post("/logout")
def logout_user(
    req: LogoutRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if req.refresh_token:
        stored = (
            db.query(RefreshToken)
            .filter(
                RefreshToken.user_id == current_user.id,
                RefreshToken.token_hash == hash_token(req.refresh_token),
            )
            .first()
        )
        if stored:
            stored.revoked = True
    record_audit_log(db, current_user.id, "auth.logout", "user", current_user.id)
    db.commit()
    return {"status": "logged_out"}


@router.get("/me")
def get_me(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    profile = db.query(Profile).filter(Profile.user_id == current_user.id).first()
    return {
        "id": current_user.id,
        "email": current_user.email,
        "full_name": current_user.full_name,
        "role": current_user.role,
        "profile": {
            "primary_career": profile.primary_career if profile else "Software Development",
            "primary_goal": profile.primary_goal if profile else "Lean Hypertrophy",
            "xp_points": profile.xp_points if profile else 0,
            "streak_days": profile.streak_days if profile else 0,
            "onboarding_completed": profile.onboarding_completed if profile else False,
            "memory_controls": profile.memory_controls if profile else {},
        },
    }
