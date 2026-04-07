"""
Core configuration module using Pydantic Settings.
Loads environment variables from .env file.
"""
from functools import lru_cache
from typing import List

from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class DatabaseSettings(BaseSettings):
    """Database configuration settings."""
    host: str = Field(default="100.100.30.61", alias="DB_HOST")
    port: int = Field(default=5488, alias="DB_PORT")
    user: str = Field(default="postgres", alias="DB_USER")
    password: str = Field(default="zju.edu.cn.bj", alias="DB_PASSWORD")
    name: str = Field(default="ai_market", alias="DB_NAME")
    pool_min: int = Field(default=5, alias="DATABASE_POOL_MIN")
    pool_max: int = Field(default=20, alias="DATABASE_POOL_MAX")

    @property
    def asyncpg_url(self) -> str:
        """Generate AsyncPG connection URL."""
        return f"postgresql://{self.user}:{self.password}@{self.host}:{self.port}/{self.name}"

    @property
    def prisma_url(self) -> str:
        """Generate Prisma connection URL."""
        return f"postgresql://{self.user}:{self.password}@{self.host}:{self.port}/{self.name}?schema=public"


class JWTSettings(BaseSettings):
    """JWT authentication settings."""
    secret: str = Field(default="your-super-secret-key-change-in-production", alias="JWT_SECRET")
    algorithm: str = Field(default="HS256", alias="JWT_ALGORITHM")
    expiration: int = Field(default=86400, alias="JWT_EXPIRATION")  # 24 hours


class ServerSettings(BaseSettings):
    """Server configuration settings."""
    host: str = Field(default="0.0.0.0", alias="SERVER_HOST")
    port: int = Field(default=8110, alias="SERVER_PORT")
    debug: bool = Field(default=True, alias="DEBUG")
    workers: int = Field(default=4, alias="WORKERS")


class AISettings(BaseSettings):
    """AI API configuration settings."""
    openai_api_key: str = Field(default="", alias="OPENAI_API_KEY")
    openai_base_url: str = Field(default="https://api.openai.com/v1", alias="OPENAI_BASE_URL")
    openai_base_name: str = Field(default="deepseek-ai/DeepSeek-V3.2", alias="OPENAI_BASE_NAME")
    deepseek_api_key: str = Field(default="", alias="DEEPSEEK_API_KEY")
    deepseek_base_url: str = Field(default="https://api.deepseek.com/v1", alias="DEEPSEEK_BASE_URL")


class ThirdPartySettings(BaseSettings):
    """Third-party API settings (小红书数据采集)"""
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
        extra="ignore"
    )

    justone_token: str = Field(default="")
    justone_base_url: str = Field(default="https://api.justoneapi.com")


class GaodeSettings(BaseSettings):
    """高德地图API配置"""
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
        extra="ignore"
    )

    gaode_api_key: str = Field(default="", alias="GAODE_API_KEY")
    gaode_api_secret: str = Field(default="", alias="GAODE_API_SECRET")
    gaode_base_url: str = Field(default="https://restapi.amap.com")


class Settings(BaseSettings):
    """Main application settings container."""
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
        extra="ignore"
    )

    database: DatabaseSettings = Field(default_factory=DatabaseSettings)
    jwt: JWTSettings = Field(default_factory=JWTSettings)
    server: ServerSettings = Field(default_factory=ServerSettings)
    ai: AISettings = Field(default_factory=AISettings)
    third_party: ThirdPartySettings = Field(default_factory=ThirdPartySettings)
    gaode: GaodeSettings = Field(default_factory=GaodeSettings)

    # Store CORS origins as comma-separated string internally
    cors_origins_raw: str = Field(
        default="http://localhost:3000,http://localhost:8110",
        alias="CORS_ORIGINS"
    )

    @property
    def cors_origins(self) -> List[str]:
        """Parse CORS_ORIGINS from comma-separated string."""
        raw = self.cors_origins_raw
        if raw.startswith("["):
            import json
            return json.loads(raw)
        return [x.strip() for x in raw.split(",") if x.strip()]


@lru_cache()
def get_settings() -> Settings:
    """Get cached settings instance (singleton pattern)."""
    return Settings()
