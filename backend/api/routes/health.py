from fastapi import APIRouter
from datetime import datetime

router = APIRouter(tags=["Health"])

@router.get("/health")
def health_status():
    return {
        "status": "online",
        "service": "MY JOURNEY AI Gateway",
        "timestamp": datetime.utcnow().isoformat(),
        "version": "1.0.0",
        "philosophy": "Your Life. Your Goals. Your Journey. Build it every day.",
    }
