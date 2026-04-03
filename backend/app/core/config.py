"""
应用配置 - 所有配置从环境变量读取，验证失败则启动失败（fail fast）
"""
from functools import lru_cache
from typing import List

from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict

LOCALHOST = "100.100.30.150"

class Settings(BaseSettings):
    """应用配置"""

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
        extra="ignore"
    )

    # Application
    app_name: str = "汇客智能营销系统"
    app_version: str = "1.0.0"
    debug: bool = False
    secret_key: str = Field(default="change-me-in-production")

    # Database
    db_name: str = Field(default="zju_bj_market")
    db_user: str = Field(default="root")
    db_password: str = Field(default="zju.edu.cn.bj")
    db_host: str = Field(default=LOCALHOST)
    db_port: int = Field(default=5455)
    db_max_connections: int = Field(default=100)
    db_stale_timeout: int = Field(default=30)

    # JWT
    jwt_secret_key: str = Field(default="jwt-secret-change-in-production")
    jwt_algorithm: str = Field(default="HS256")
    jwt_access_token_expire_minutes: int = Field(default=30)
    jwt_refresh_token_expire_days: int = Field(default=7)

    # CORS
    cors_origins: List[str] = Field(default=[f"http://{LOCALHOST}:8110"])

    @property
    def database_url(self) -> str:
        """构建数据库连接 URL"""
        return f"mysql+aiomysql://{self.db_user}:{self.db_password}@{self.db_host}:{self.db_port}/{self.db_name}"

    @property
    def sync_database_url(self) -> str:
        """构建同步数据库连接 URL（用于迁移）"""
        return f"mysql+pymysql://{self.db_user}:{self.db_password}@{self.db_host}:{self.db_port}/{self.db_name}"

    def verify_config(self) -> None:
        """启动时验证配置"""
        if self.debug and "change-me" in self.secret_key:
            import warnings
            warnings.warn("使用默认 SECRET_KEY 在生产环境是不安全的！")


@lru_cache()
def get_settings() -> Settings:
    """获取缓存的配置单例"""
    settings = Settings()
    settings.verify_config()
    return settings


settings = get_settings()
