from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from api.routes.ai import router as ai_router
from api.routes.health import router as health_router
from api.routes.provider_status import router as provider_status_router
from api.routes.legacy_routes import router as legacy_router
from config import settings

app = FastAPI(
    title="MY JOURNEY Multi-Provider AI Gateway",
    description="Automated AI Routing Gateway for Gemini, OpenAI, Claude & NVIDIA with ₹0 Budget Protection",
    version="2.0.0",
)

# Cross-Origin Resource Sharing for Flutter Windows & Android
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include Modular Routers
app.include_router(health_router, prefix="/api")
app.include_router(ai_router, prefix="/api")
app.include_router(provider_status_router, prefix="/api")
app.include_router(legacy_router, prefix="/api")

@app.get("/")
def root():
    return {
        "name": "MY JOURNEY AI Ecosystem Gateway",
        "status": "active",
        "primary_provider": settings.DEFAULT_AI_PROVIDER,
        "monthly_budget": f"INR {settings.MONTHLY_AI_BUDGET}",
        "docs_url": "/docs",
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host=settings.API_HOST, port=settings.API_PORT, reload=True)
