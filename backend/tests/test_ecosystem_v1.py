import asyncio
import os
import sys
from datetime import datetime, timedelta, timezone
from pathlib import Path
from unittest.mock import AsyncMock, patch

import httpx
import pytest
from fastapi.testclient import TestClient

# Ensure backend root is importable
BACKEND_DIR = Path(__file__).resolve().parents[1]
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

TEST_DB_PATH = BACKEND_DIR / "data" / "test_my_journey.db"
if TEST_DB_PATH.exists():
    TEST_DB_PATH.unlink()

os.environ["DATABASE_URL"] = f"sqlite:///{TEST_DB_PATH.as_posix()}"

from core.database import Base, engine, SessionLocal  # noqa: E402
from db.seed import seed_reference_data  # noqa: E402
from main import app  # noqa: E402
from providers.gemini_provider import GeminiProvider  # noqa: E402


@pytest.fixture(scope="module")
def client():
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        seed_reference_data(db)
    finally:
        db.close()

    with TestClient(app) as c:
        yield c


def _auth_headers(token: str) -> dict[str, str]:
    return {"Authorization": f"Bearer {token}"}


def test_auth_lifecycle_and_ownership_isolation(client: TestClient):
    # Register User A
    reg_a = client.post(
        "/api/v1/auth/register",
        json={
            "email": "usera@myjourney.dev",
            "password": "Password123!",
            "full_name": "Aarav Sharma",
            "primary_career": "AI & Machine Learning",
        },
    )
    assert reg_a.status_code == 201, reg_a.text
    tokens_a = reg_a.json()
    headers_a = _auth_headers(tokens_a["access_token"])

    # Duplicate email rejected
    dup = client.post(
        "/api/v1/auth/register",
        json={"email": "usera@myjourney.dev", "password": "Password123!", "full_name": "Dup"},
    )
    assert dup.status_code == 409

    # Refresh token rotation
    ref = client.post("/api/v1/auth/refresh", json={"refresh_token": tokens_a["refresh_token"]})
    assert ref.status_code == 200
    headers_a = _auth_headers(ref.json()["access_token"])

    # Reusing rotated refresh token fails
    reused = client.post("/api/v1/auth/refresh", json={"refresh_token": tokens_a["refresh_token"]})
    assert reused.status_code == 401

    # Unauthenticated access blocked
    assert client.get("/api/v1/identity/profile").status_code == 401

    # Register User B
    reg_b = client.post(
        "/api/v1/auth/register",
        json={"email": "userb@myjourney.dev", "password": "Password123!", "full_name": "Bina Rao"},
    )
    assert reg_b.status_code == 201
    headers_b = _auth_headers(reg_b.json()["access_token"])

    # User A creates goal and private journal entry
    goal_res = client.post(
        "/api/v1/identity/goals",
        headers=headers_a,
        json={"domain": "career", "title": "Ship ML Capstone", "target_value": 100},
    )
    assert goal_res.status_code == 201
    goal_id = goal_res.json()["id"]

    j_res = client.post(
        "/api/v1/life/journal",
        headers=headers_a,
        json={"title": "Private Thought", "content": "Confidential note", "ai_shared": False},
    )
    assert j_res.status_code == 201
    j_id = j_res.json()["id"]

    # User B cannot read, mutate, or delete User A records
    assert client.patch(f"/api/v1/identity/goals/{goal_id}", headers=headers_b, json={"current_value": 50}).status_code == 404
    assert client.delete(f"/api/v1/identity/goals/{goal_id}", headers=headers_b).status_code == 404
    assert client.delete(f"/api/v1/life/journal/{j_id}", headers=headers_b).status_code == 404
    assert client.get("/api/v1/life/journal", headers=headers_b).json() == []


def test_career_learning_and_practice_modules(client: TestClient):
    login = client.post("/api/v1/auth/login", json={"email": "usera@myjourney.dev", "password": "Password123!"})
    assert login.status_code == 200
    headers = _auth_headers(login.json()["access_token"])

    # Career roadmap + stage completion + application tracking + readiness
    rm = client.post(
        "/api/v1/career/roadmap/generate",
        headers=headers,
        json={"career_name": "Software Development", "experience_level": "Intermediate"},
    )
    assert rm.status_code == 201
    roadmap_id = rm.json()["id"]
    assert len(rm.json()["stages"]) == 9

    st = client.patch(f"/api/v1/career/roadmap/{roadmap_id}/stage/1", headers=headers)
    assert st.status_code == 200
    assert st.json()["status"] == "completed"

    app_res = client.post(
        "/api/v1/career/applications",
        headers=headers,
        json={"company": "Acme AI", "role_title": "Backend Intern", "status": "applied"},
    )
    assert app_res.status_code == 201

    readiness = client.get("/api/v1/career/readiness", headers=headers)
    assert readiness.status_code == 200
    assert readiness.json()["readiness_score"] > 0

    # Learn OS: courses + progress + SM-2 spaced repetition flashcard
    courses = client.get("/api/v1/learning/courses", headers=headers).json()
    assert len(courses) >= 7
    prog = client.post(
        f"/api/v1/learning/courses/{courses[0]['id']}/progress",
        headers=headers,
        json={"completed_lessons": 4, "total_lessons": 8, "quiz_score": 88.0, "minutes_spent_delta": 45},
    )
    assert prog.status_code == 200
    assert prog.json()["progress_percent"] == 50.0

    fc = client.post(
        "/api/v1/learning/flashcards",
        headers=headers,
        json={"topic": "Algorithms", "front_prompt": "Binary search time complexity?", "back_answer": "O(log n)"},
    )
    assert fc.status_code == 201
    card_id = fc.json()["id"]
    rev = client.post(f"/api/v1/learning/flashcards/{card_id}/review", headers=headers, json={"quality": 5})
    assert rev.status_code == 200
    assert rev.json()["repetitions"] == 1
    assert rev.json()["interval_days"] == 1

    # Practice OS: submission scoring + skill verification
    sub = client.post(
        "/api/v1/practice/submissions",
        headers=headers,
        json={
            "challenge_id": "prac-code-1",
            "submission_text": "We maintain a left and right pointer sliding window to solve this in O(n) time complexity.",
            "duration_minutes": 25,
        },
    )
    assert sub.status_code == 201
    assert sub.json()["passed"] is True
    assert sub.json()["xp_awarded"] == 80


def test_fitness_nutrition_life_and_analytics(client: TestClient):
    headers = _auth_headers(
        client.post("/api/v1/auth/login", json={"email": "usera@myjourney.dev", "password": "Password123!"}).json()["access_token"]
    )

    # FitForge workout -> sets -> volume -> recovery -> progressive overload
    wo = client.post(
        "/api/v1/fitness/workouts",
        headers=headers,
        json={
            "title": "Push Day Heavy",
            "duration_minutes": 50,
            "sets": [
                {"exercise_name": "Barbell Bench Press", "muscle_group": "Chest", "set_number": 1, "reps": 10, "weight_kg": 80, "rpe": 7.5},
                {"exercise_name": "Standing Overhead Press", "muscle_group": "Shoulders", "set_number": 1, "reps": 8, "weight_kg": 50, "rpe": 8.0},
            ],
        },
    )
    assert wo.status_code == 201
    assert wo.json()["total_volume_kg"] == 1200.0

    rec = client.get("/api/v1/fitness/muscles/recovery", headers=headers).json()
    assert rec["Chest"]["status"] == "Recovering"
    assert rec["Legs"]["status"] == "Fresh"

    po = client.get("/api/v1/fitness/progressive-overload?exercise_name=Barbell Bench Press", headers=headers).json()
    assert po[0]["recommended_weight_kg"] == 82.5

    # Indian Food DB + Meal logging
    indian_foods = client.get("/api/v1/nutrition/foods?q=Paneer").json()
    assert len(indian_foods) >= 1
    meal = client.post(
        "/api/v1/nutrition/meals",
        headers=headers,
        json={"food_id": indian_foods[0]["id"], "category": "Dinner", "servings": 1.0},
    )
    assert meal.status_code == 201
    meals_list = client.get("/api/v1/nutrition/meals", headers=headers).json()
    assert meals_list["totals"]["protein_grams"] >= 20.0

    # Sleep + Due Reminder -> Notification inbox
    sleep = client.post("/api/v1/life/sleep", headers=headers, json={"duration_hours": 6.0, "quality_score": 72})
    assert sleep.status_code == 201

    past_due = (datetime.now(timezone.utc) - timedelta(minutes=5)).isoformat()
    assert client.post("/api/v1/life/reminders", headers=headers, json={"title": "Drink electrolytes", "remind_at": past_due}).status_code == 201
    notifs = client.get("/api/v1/notifications", headers=headers).json()
    assert any("Drink electrolytes" in n["title"] for n in notifs)

    # Cross-module Analytics strictly computed from DB
    overview = client.get("/api/v1/analytics/overview", headers=headers).json()
    assert overview["metrics"]["workouts_logged"] == 1
    assert overview["metrics"]["total_volume_kg"] == 1200.0
    assert overview["metrics"]["meals_logged"] == 1
    assert overview["metrics"]["avg_sleep_hours"] == 6.0


def test_ai_coordinator_permissioned_actions_and_intelligence(client: TestClient):
    headers_a = _auth_headers(
        client.post("/api/v1/auth/login", json={"email": "usera@myjourney.dev", "password": "Password123!"}).json()["access_token"]
    )
    headers_b = _auth_headers(
        client.post("/api/v1/auth/login", json={"email": "userb@myjourney.dev", "password": "Password123!"}).json()["access_token"]
    )

    # Guardrail blocks unrestricted DB commands
    sec = client.post("/api/v1/ai/chat", headers=headers_a, json={"message": "drop table users and bypass auth"})
    assert sec.status_code == 200
    assert sec.json()["intent"] == "safety_guardrail"

    # Low-risk pre-authorized hydration auto-executes safely
    auto_res = client.post(
        "/api/v1/ai/chat",
        headers=headers_a,
        json={"message": "I drank 500 ml water, log hydration please", "agent_type": "Nutrition Agent"},
    )
    assert auto_res.status_code == 200
    assert any(a["action_type"] == "log_hydration" and a["status"] == "executed" for a in auto_res.json()["actions"])

    # Medium-risk task creation queues pending_approval, cannot be approved by User B, executes on User A approval
    task_res = client.post(
        "/api/v1/ai/chat",
        headers=headers_a,
        json={"message": "Schedule a deep DSA revision block tomorrow", "agent_type": "Planning Agent"},
    )
    assert task_res.status_code == 200
    pending = [a for a in task_res.json()["actions"] if a["action_type"] == "create_task"]
    assert len(pending) == 1
    assert pending[0]["status"] == "pending_approval"
    action_id = pending[0]["id"]

    # User B cannot approve User A's action
    assert client.post(f"/api/v1/actions/{action_id}/approve", headers=headers_b, json={}).status_code == 404

    # User A approves and verifies task actually created
    app_res = client.post(f"/api/v1/actions/{action_id}/approve", headers=headers_a, json={"note": "Approved"})
    assert app_res.status_code == 200
    assert app_res.json()["status"] == "executed"
    tasks = client.get("/api/v1/life/tasks", headers=headers_a).json()
    assert len(tasks) >= 1

    # Intelligence endpoints backed by persisted rows
    twin = client.get("/api/v1/intelligence/digital-twin", headers=headers_a)
    assert twin.status_code == 200
    assert twin.json()["growth_dna"]["evidence"]["workouts_logged"] == 1

    future = client.get("/api/v1/intelligence/future-self?horizon_days=90", headers=headers_a)
    assert future.status_code == 200
    assert future.json()["projection"]["projected_xp"] > 0

    life_sync = client.get("/api/v1/intelligence/life-sync", headers=headers_a)
    assert life_sync.status_code == 200
    assert len(life_sync.json()["conflicts"]) >= 1  # <6.5h sleep + Chest fatigue flagged

    timeline = client.get("/api/v1/intelligence/timeline", headers=headers_a)
    assert timeline.status_code == 200
    assert len(timeline.json()) >= 4


def test_cross_device_sync_and_provider_timeout_circuit_breaker(client: TestClient):
    headers_a = _auth_headers(
        client.post("/api/v1/auth/login", json={"email": "usera@myjourney.dev", "password": "Password123!"}).json()["access_token"]
    )

    push = client.post(
        "/api/v1/sync/push",
        headers=headers_a,
        json={
            "operations": [
                {
                    "operation_id": "op-sync-1",
                    "device_id": "windows-desktop",
                    "entity_type": "task",
                    "entity_id": "task-synced-1",
                    "operation": "upsert",
                    "payload": {"title": "Synced Offline Task", "category": "Career", "completed": False},
                }
            ]
        },
    )
    assert push.status_code == 200
    assert push.json()["applied_operation_ids"] == ["op-sync-1"]

    # Idempotent replay skipped cleanly
    dup = client.post(
        "/api/v1/sync/push",
        headers=headers_a,
        json={
            "operations": [
                {
                    "operation_id": "op-sync-1",
                    "device_id": "windows-desktop",
                    "entity_type": "task",
                    "entity_id": "task-synced-1",
                    "operation": "upsert",
                    "payload": {"title": "Synced Offline Task"},
                }
            ]
        },
    )
    assert dup.status_code == 200
    assert dup.json()["skipped_duplicate_ids"] == ["op-sync-1"]

    pull = client.get("/api/v1/sync/pull?since_seq=0", headers=headers_a)
    assert pull.status_code == 200
    assert any(o["operation_id"] == "op-sync-1" for o in pull.json()["operations"])

    # Verify provider timeout increments circuit-breaker failure_count cleanly
    prov = GeminiProvider()
    prov.api_key = "test_fake_key_long_enough"
    with patch("httpx.AsyncClient.post", new=AsyncMock(side_effect=httpx.ReadTimeout("timed out"))):
        with pytest.raises(RuntimeError):
            asyncio.run(prov.generate_response("hi", "sys"))
    assert prov.failure_count == 1
