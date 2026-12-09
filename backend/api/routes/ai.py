from fastapi import APIRouter
from models.ai_request import AIRequest
from models.ai_response import AIResponse
from services.ai_router import ai_router

router = APIRouter(prefix="/ai", tags=["AI Engine"])

@router.post("/chat", response_model=AIResponse)
async def generate_ai_chat(req: AIRequest):
    """
    Main AI Gateway endpoint.
    Automatically evaluates task type, provider availability, and routing policies,
    routing the request to exactly ONE optimal provider with automatic fallback.
    """
    return await ai_router.route_and_generate(req)
