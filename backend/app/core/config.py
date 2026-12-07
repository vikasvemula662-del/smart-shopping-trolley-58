"""
config.py - Application Settings

All configuration values are read from the .env file.
This keeps secrets out of your code.
"""

from pydantic_settings import BaseSettings
from pydantic import field_validator
from functools import lru_cache
from typing import List


class Settings(BaseSettings):
    """
    All settings are loaded from environment variables / .env file.
    Add a new setting here whenever you need a new config value.
    """

    # ── Database ────────────────────────────────────────────────────
    DATABASE_URL: str = "mysql+pymysql://root:password@localhost:3306/smart_trolley_db"

    # ── JWT Authentication ──────────────────────────────────────────
    SECRET_KEY: str = "CHANGE_THIS"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60

    # ── Server ──────────────────────────────────────────────────────
    SERVER_HOST: str = "0.0.0.0"
    SERVER_PORT: int = 8000

    # ── CORS ────────────────────────────────────────────────────────
    FRONTEND_URL: str = "http://localhost:3000"

    # ── IoT / Raspberry Pi ──────────────────────────────────────────
    YOLO_CONFIDENCE_THRESHOLD: float = 0.70  # Minimum YOLO confidence to accept detection
    WEIGHT_TOLERANCE_PERCENT: float = 5.0    # Allowed weight difference (%)

    # ── Environment ─────────────────────────────────────────────────
    ENVIRONMENT: str = "development"

    @property
    def allowed_origins(self) -> List[str]:
        """Returns list of allowed CORS origins."""
        origins = [self.FRONTEND_URL]
        if self.ENVIRONMENT == "development":
            # Allow common dev origins
            origins += [
                "http://localhost:3000",
                "http://localhost:3001",
                "http://127.0.0.1:3000",
            ]
        return origins

    class Config:
        # Tell pydantic to read from .env file
        env_file = ".env"
        env_file_encoding = "utf-8"
        extra = "ignore"


@lru_cache()
def get_settings() -> Settings:
    """
    Returns cached settings object.
    lru_cache means the .env file is only read once.
    """
    return Settings()


# Create a single global instance
settings = get_settings()
