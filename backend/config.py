import os
from pathlib import Path
from dotenv import load_dotenv

# Load .env file from the backend directory
env_path = Path(__file__).resolve().parent / ".env"
if env_path.exists():
    load_dotenv(dotenv_path=env_path)
else:
    load_dotenv()

class Settings:
    # Providers API Keys
    GEMINI_API_KEY: str = os.getenv("GEMINI_API_KEY", "")
    GEMINI_MODEL: str = os.getenv("GEMINI_MODEL", "gemini-3.5-flash-lite")

    OPENAI_API_KEY: str = os.getenv("OPENAI_API_KEY", "")
    OPENAI_MODEL: str = os.getenv("OPENAI_MODEL", "gpt-4o-mini")

    ANTHROPIC_API_KEY: str = os.getenv("ANTHROPIC_API_KEY", "")
    ANTHROPIC_MODEL: str = os.getenv("ANTHROPIC_MODEL", "claude-3-5-haiku-20241022")

    NVIDIA_API_KEY: str = os.getenv("NVIDIA_API_KEY", "")
    NVIDIA_MODEL: str = os.getenv("NVIDIA_MODEL", "minimaxai/minimax-m3.1-flash")
    NVIDIA_BASE_URL: str = os.getenv("NVIDIA_BASE_URL", "https://integrate.api.nvidia.com/v1")

    # Routing & Budget Controls
    DEFAULT_AI_PROVIDER: str = os.getenv("DEFAULT_AI_PROVIDER", "gemini").lower()
    AI_ROUTING_MODE: str = os.getenv("AI_ROUTING_MODE", "automatic").lower()
    MONTHLY_AI_BUDGET: float = float(os.getenv("MONTHLY_AI_BUDGET", "0"))
    ALLOW_PAID_PROVIDERS: bool = os.getenv("ALLOW_PAID_PROVIDERS", "false").lower() == "true"

    # Server & Security
    API_HOST: str = os.getenv("API_HOST", "127.0.0.1")
    API_PORT: int = int(os.getenv("API_PORT", "8000"))
    SECRET_KEY: str = os.getenv("SECRET_KEY", "my_journey_secure_key")

    # Limits & Thresholds
    MAX_RETRIES: int = 2
    TIMEOUT_SECONDS: float = 18.0
    CIRCUIT_BREAKER_THRESHOLD: int = 3

settings = Settings()
