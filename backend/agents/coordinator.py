from typing import Any, Dict, List

class CoordinatorAgent:
    """
    Central AI Coordinator that routes user requests across specialized agents,
    ensuring that career goals, fitness splits, and personal timetables are
    harmonized without burnout or scheduling conflicts.
    """

    def process(self, message: str, context: Dict[str, Any] = None, agent_type: str = "Coordinator") -> Dict[str, Any]:
        lower = message.lower()
        ctx = context or {}

        # Route dynamically if coordinator is chosen
        if any(k in lower for k in ["workout", "muscle", "gym", "split", "exercise"]):
            return FitnessAgent().process(message, ctx)
        elif any(k in lower for k in ["eat", "calorie", "protein", "food", "diet", "meal"]):
            return NutritionAgent().process(message, ctx)
        elif any(k in lower for k in ["career", "job", "roadmap", "learn", "course", "cert"]):
            return CareerAgent().process(message, ctx)
        elif any(k in lower for k in ["sad", "tired", "anxious", "stress", "depressed", "overwhelmed"]):
            return EmotionalAgent().process(message, ctx)
        elif any(k in lower for k in ["schedule", "time", "routine", "day", "calendar", "plan"]):
            return PlanningAgent().process(message, ctx)

        return {
            "reply": (
                "As your Central AI Coordinator, I harmonize your career trajectory, "
                "physical fitness, and personal habits into one sustainable daily rhythm. "
                "Remember: 'Your Life. Your Goals. Your Journey. Don't just discover your future. Build it every day.' "
                "What milestone shall we advance today?"
            ),
            "suggestions": [
                "Harmonize my day's schedule",
                "Review career roadmap progression",
                "Check today's workout split",
                "Calculate optimal daily protein",
            ],
        }

class CareerAgent:
    def process(self, message: str, context: Dict[str, Any]) -> Dict[str, Any]:
        return {
            "reply": (
                "Focus on building high-leverage portfolio artifacts rather than passively accumulating certificates. "
                "For your chosen field, master fundamental algorithms and system architecture first, then ship 2-3 open-source "
                "fullstack projects with comprehensive documentation and unit tests."
            ),
            "suggestions": [
                "Show full 9-stage career roadmap",
                "Recommend verified free platforms",
                "Set monthly project milestone",
            ],
        }

class LearningAgent:
    def process(self, message: str, context: Dict[str, Any]) -> Dict[str, Any]:
        return {
            "reply": (
                "I prioritize legitimate, 100% free platforms: SWAYAM/NPTEL for foundational theory, "
                "freeCodeCamp for practical algorithms, and Microsoft Learn / Cisco Networking Academy for cloud and networking. "
                "Avoid unaccredited paywalled certificates."
            ),
            "suggestions": [
                "View SWAYAM academic courses",
                "Explore freeCodeCamp tracks",
                "Check Microsoft Learn paths",
            ],
        }

class PracticeAgent:
    def process(self, message: str, context: Dict[str, Any]) -> Dict[str, Any]:
        return {
            "reply": (
                "Consistency over intensity. Your today's practice includes: 1 tutorial study session, "
                "5 core algorithmic principles, 2 coding problems, and 45 minutes of hands-on implementation. "
                "Never feel guilty about taking a rest day—the system adapts your streak dynamically."
            ),
            "suggestions": [
                "Start 45m practice timer",
                "Mark algorithm tasks done",
                "Log daily reflection",
            ],
        }

class FitnessAgent:
    def process(self, message: str, context: Dict[str, Any]) -> Dict[str, Any]:
        return {
            "reply": (
                "Hypertrophy and functional strength require progressive tension, full range of motion, and adequate recovery. "
                "Focus on your compound movements (Squat, Bench, Deadlift, Overhead Press, Pull-Up) with 2-3 minutes rest. "
                "Inspect the 3D Anatomy viewer to verify form cues and avoid joint strain."
            ),
            "suggestions": [
                "Open 3D Anatomy viewer",
                "Switch workout split",
                "Review form cues for bench press",
            ],
        }

class NutritionAgent:
    def process(self, message: str, context: Dict[str, Any]) -> Dict[str, Any]:
        return {
            "reply": (
                "Fuel for performance and recovery: Aim for 1.6-2.0g protein per kg of bodyweight, distributed across 3-4 meals. "
                "Emphasize affordable, nutrient-dense staples: eggs, chicken breast, lentils, chickpeas, oats, and seasonal greens. "
                "Ensure at least 3 to 4 liters of clean water daily."
            ),
            "suggestions": [
                "Log meal into food diary",
                "Calculate daily macros",
                "Budget meal prep suggestions",
            ],
        }

class EmotionalAgent:
    def process(self, message: str, context: Dict[str, Any]) -> Dict[str, Any]:
        return {
            "reply": (
                "Growth is rarely linear, and feeling fatigued or uncertain is a normal part of building an ambitious life. "
                "Acknowledge the effort you've put in today. Take a deep breath, step away from the screen for a short walk, "
                "and remember that one quiet day doesn't erase weeks of dedication. You are building something real."
            ),
            "suggestions": [
                "Write in personal journal",
                "Take 5-minute breathing break",
                "Simplify tomorrow's tasks",
            ],
        }

class PlanningAgent:
    def process(self, message: str, context: Dict[str, Any]) -> Dict[str, Any]:
        return {
            "reply": (
                "I have merged your career study blocks, gym workout, and evening reading into a harmonious timetable. "
                "No overlapping sessions, with 30-minute buffers for meals and mental decompression. "
                "Protect your 7.5 hours of sleep above all else—it is your highest-yield productivity multiplier."
            ),
            "suggestions": [
                "View today's timetable",
                "Adjust deep work hours",
                "Set sleep routine reminder",
            ],
        }

class AnalyticsAgent:
    def process(self, message: str, context: Dict[str, Any]) -> Dict[str, Any]:
        return {
            "reply": (
                "Your weekly velocity is strong: 14-day practice streak maintained, 92% habit adherence, "
                "and 48.5 recorded learning hours this month. Your highest productivity window is 8:30 AM to 11:30 AM. "
                "Keep this morning momentum going!"
            ),
            "suggestions": [
                "View weekly trend chart",
                "Export progress report",
                "Set next level XP target",
            ],
        }
