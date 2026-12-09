from fastapi import APIRouter
from typing import List, Dict, Any
from models.provider_config import ProviderStatus
from services.ai_router import ai_router
from services.quota_manager import quota_manager

router = APIRouter(prefix="/providers", tags=["Provider Status"])

@router.get("/status", response_model=List[ProviderStatus])
def get_providers_status():
    """Returns the live connection and configuration status of all 4 AI providers."""
    return ai_router.get_provider_statuses()

@router.get("/budget")
def get_budget_and_quota() -> Dict[str, Any]:
    """Returns monthly budget, ₹0 spend assurance, and request tallies."""
    return quota_manager.get_summary()
