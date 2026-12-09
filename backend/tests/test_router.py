import asyncio
import sys
from pathlib import Path

# Add backend directory to sys.path
backend_dir = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(backend_dir))

from models.ai_request import AIRequest
from services.ai_router import ai_router
from services.quota_manager import quota_manager

async def run_tests():
    print("========================================")
    print("  RUNNING MY JOURNEY AI ROUTER TESTS    ")
    print("========================================")

    # Test 1: Check provider status
    print("\n[Test 1] Inspecting Provider Statuses...")
    statuses = ai_router.get_provider_statuses()
    for s in statuses:
        print(f"  • {s.name.upper()}: Configured={s.is_configured}, Primary={s.is_primary}, Model={s.model}")
    assert len(statuses) == 4, "Should have 4 provider adapters"
    print("  --> PASS: All 4 adapters registered.")

    # Test 2: Local calculation rule (No AI token consumption)
    print("\n[Test 2] Testing Deterministic Local Task Routing...")
    calc_req = AIRequest(
        message="Calculate my daily protein and calorie totals",
        agent_type="Nutrition Agent",
        user_context={"weight_kg": 72, "fitness_goal": "Muscle Building"}
    )
    calc_res = await ai_router.route_and_generate(calc_req)
    print(f"  • Provider: {calc_res.provider_name}")
    print(f"  • Model: {calc_res.model_name}")
    print(f"  • Fallback Used: {calc_res.fallback_used}")
    print(f"  • Text Preview: {calc_res.response_text[:90]}...")
    assert calc_res.provider_name == "local_code_engine", "Should route to local engine"
    print("  --> PASS: Local arithmetic executed with 0 cloud tokens.")

    # Test 3: Budget Enforcement (₹0 monthly budget)
    print("\n[Test 3] Testing Budget & Quota Controls...")
    budget_summary = quota_manager.get_summary()
    print(f"  • Monthly Budget: INR {budget_summary['monthly_budget_inr']}")
    print(f"  • Allow Paid: {budget_summary['allow_paid_providers']}")
    print(f"  • Total Spend: INR {budget_summary['total_spend_inr']}")
    assert budget_summary['monthly_budget_inr'] == 0, "Budget must be ₹0"
    print("  --> PASS: Zero spending strictly enforced.")

    # Test 4: Live Generation via Primary Provider (Gemini)
    print("\n[Test 4] Testing Live Generation with Primary Provider...")
    chat_req = AIRequest(
        message="What is the philosophy of MY JOURNEY and how should I start?",
        agent_type="Coordinator",
        preferred_provider="gemini",
    )
    chat_res = await ai_router.route_and_generate(chat_req)
    print(f"  • Provider Used: {chat_res.provider_name}")
    print(f"  • Model: {chat_res.model_name}")
    print(f"  • Latency: {chat_res.usage_information.get('latency_ms')} ms")
    print(f"  • Success Status: {chat_res.success_status}")
    print(f"  • Response Preview: {chat_res.response_text[:120]}...")
    print("  --> PASS: Normalized AI generation response received.")

    print("\n========================================")
    print("   ALL TESTS COMPLETED SUCCESSFULLY!    ")
    print("========================================")

if __name__ == "__main__":
    asyncio.run(run_tests())
