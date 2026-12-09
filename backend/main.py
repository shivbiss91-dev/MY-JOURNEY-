from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from api.routes.ai import router as ai_router
from api.routes.health import router as health_router
from api.routes.legacy_routes import router as legacy_router
from api.routes.provider_status import router as provider_status_router
from config import settings
from core.database import Base, SessionLocal, engine
from db.seed import seed_reference_data
from domains.ai_orchestrator import router as v1_ai_router
from domains.analytics import router as v1_analytics_router
from domains.auth import router as v1_auth_router
from domains.career import router as v1_career_router
from domains.fitness import router as v1_fitness_router
from domains.identity import router as v1_identity_router
from domains.intelligence import router as v1_intelligence_router
from domains.learning import router as v1_learning_router
from domains.notifications import router as v1_notifications_router
from domains.nutrition import router as v1_nutrition_router
from domains.personal_life import router as v1_life_router
from domains.practice import router as v1_practice_router
from domains.sync import router as v1_sync_router


@asynccontextmanager
async def lifespan(_app: FastAPI):
    # Ensure schema exists and idempotent catalog reference rows are seeded
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        seed_reference_data(db)
    finally:
        db.close()
    yield


app = FastAPI(
    title="MY JOURNEY × FitForge Operating System API",
    description="Modular domain backend with PostgreSQL/SQLAlchemy persistence, JWT auth, 8-agent AI coordinator, permissioned action engine, and offline delta sync.",
    version="2.1.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_origin_regex=r"^https?://(127\.0\.0\.1|localhost)(:\d+)?$",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Legacy / AI Gateway compatibility routes
app.include_router(health_router, prefix="/api")
app.include_router(ai_router, prefix="/api")
app.include_router(provider_status_router, prefix="/api")
app.include_router(legacy_router, prefix="/api")

# Versioned v1 Ecosystem Domains
for v1_router in (
    v1_auth_router,
    v1_identity_router,
    v1_career_router,
    v1_learning_router,
    v1_practice_router,
    v1_fitness_router,
    v1_nutrition_router,
    v1_life_router,
    v1_analytics_router,
    v1_notifications_router,
    v1_sync_router,
    v1_ai_router,
    v1_intelligence_router,
):
    app.include_router(v1_router, prefix="/api")


@app.get("/")
def root():
    return {
        "name": "MY JOURNEY × FitForge OS API",
        "status": "active",
        "api_versions": ["v1", "legacy"],
        "primary_provider": settings.DEFAULT_AI_PROVIDER,
        "monthly_budget": f"INR {settings.MONTHLY_AI_BUDGET}",
        "docs_url": "/docs",
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host=settings.API_HOST, port=settings.API_PORT, reload=True)
