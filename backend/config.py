import os
from pathlib import Path
from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent
env_path = BASE_DIR / ".env"
if env_path.exists():
    load_dotenv(dotenv_path=env_path)
else:
    load_dotenv()


class Settings:
    # Database (PostgreSQL in production; SQLite file fallback for zero-setup local Windows dev)
    DATABASE_URL: str = os.getenv(
        "DATABASE_URL", f"sqlite:///{(BASE_DIR / 'data' / 'my_journey.db').as_posix()}"
    )

    # Providers API Keys
    GEMINI_API_KEY: str = os.getenv("GEMINI_API_KEY", "")
    GEMINI_MODEL: str = os.getenv("GEMINI_MODEL", "gemini-2.5-flash-lite")

    OPENAI_API_KEY: str = os.getenv("OPENAI_API_KEY", "")
    OPENAI_MODEL: str = os.getenv("OPENAI_MODEL", "gpt-4o-mini")

    ANTHROPIC_API_KEY: str = os.getenv("ANTHROPIC_API_KEY", "")
    ANTHROPIC_MODEL: str = os.getenv("ANTHROPIC_MODEL", "claude-3-5-haiku-20241022")

    NVIDIA_API_KEY: str = os.getenv("NVIDIA_API_KEY", "")
    NVIDIA_MODEL: str = os.getenv("NVIDIA_MODEL", "meta/llama-3.1-8b-instruct")
    NVIDIA_BASE_URL: str = os.getenv("NVIDIA_BASE_URL", "https://integrate.api.nvidia.com/v1")

    # Routing & Budget Controls
    DEFAULT_AI_PROVIDER: str = os.getenv("DEFAULT_AI_PROVIDER", "gemini").lower()
    AI_ROUTING_MODE: str = os.getenv("AI_ROUTING_MODE", "automatic").lower()
    MONTHLY_AI_BUDGET: float = float(os.getenv("MONTHLY_AI_BUDGET", "0"))
    ALLOW_PAID_PROVIDERS: bool = os.getenv("ALLOW_PAID_PROVIDERS", "false").lower() == "true"

    # Server & Security
    API_HOST: str = os.getenv("API_HOST", "127.0.0.1")
    API_PORT: int = int(os.getenv("API_PORT", "8000"))
    SECRET_KEY: str = os.getenv("SECRET_KEY", "my_journey_local_dev_only_secret_change_in_prod")
    ACCESS_TOKEN_EXPIRE_MINUTES: int = int(os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", "60"))
    REFRESH_TOKEN_EXPIRE_DAYS: int = int(os.getenv("REFRESH_TOKEN_EXPIRE_DAYS", "14"))
    CORS_ORIGINS: list[str] = [
        o.strip()
        for o in os.getenv(
            "CORS_ORIGINS",
            "http://127.0.0.1:8081,http://localhost:8081,http://127.0.0.1:8080,http://localhost:8080,http://127.0.0.1:19006,https://shivbiss91-dev.github.io",
        ).split(",")
        if o.strip()
    ]

    # Limits & Thresholds
    MAX_RETRIES: int = 2
    TIMEOUT_SECONDS: float = 18.0
    CIRCUIT_BREAKER_THRESHOLD: int = 3
    DAILY_AI_REQUEST_LIMIT: int = int(os.getenv("DAILY_AI_REQUEST_LIMIT", "120"))


settings = Settings()
