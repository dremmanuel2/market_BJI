"""
Core configuration module.
Loads configuration from config.txt file (key=value format, one per line).
"""
import os
from functools import lru_cache
from typing import List, Dict, Any


def parse_config_file(file_path: str) -> Dict[str, str]:
    """Parse config.txt file into key-value dictionary."""
    config = {}
    if not os.path.exists(file_path):
        return config

    with open(file_path, 'r', encoding='utf-8') as f:
        for line in f:
            line = line.strip()
            if not line or line.startswith('#'):
                continue
            if '=' in line:
                key, value = line.split('=', 1)
                config[key.strip()] = value.strip()
    return config


class Config:
    """Configuration container that reads from config.txt."""

    def __init__(self, config_path: str = None):
        if config_path is None:
            base_dir = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
            config_path = os.path.join(base_dir, 'config.txt')

        self._config = parse_config_file(config_path)

    def get(self, key: str, default: Any = None) -> Any:
        """Get config value by key."""
        return self._config.get(key, default)

    def get_int(self, key: str, default: int = 0) -> int:
        """Get config value as integer."""
        val = self._config.get(key)
        if val is None:
            return default
        try:
            return int(val)
        except ValueError:
            return default

    def get_bool(self, key: str, default: bool = False) -> bool:
        """Get config value as boolean."""
        val = self._config.get(key)
        if val is None:
            return default
        return val.lower() in ('true', '1', 'yes', 'on')

    @property
    def database_url(self) -> str:
        """Generate Prisma database URL."""
        host = self.get('DB_HOST', 'localhost')
        port = self.get('DB_PORT', '5432')
        user = self.get('DB_USER', 'postgres')
        password = self.get('DB_PASSWORD', '')
        name = self.get('DB_NAME', 'ai_market')
        return f"postgresql://{user}:{password}@{host}:{port}/{name}?schema=public"

    @property
    def asyncpg_url(self) -> str:
        """Generate AsyncPG connection URL."""
        host = self.get('DB_HOST', 'localhost')
        port = self.get('DB_PORT', '5432')
        user = self.get('DB_USER', 'postgres')
        password = self.get('DB_PASSWORD', '')
        name = self.get('DB_NAME', 'ai_market')
        return f"postgresql://{user}:{password}@{host}:{port}/{name}"

    @property
    def cors_origins(self) -> List[str]:
        """Parse CORS origins from config."""
        raw = self.get('CORS_ORIGINS', 'http://localhost:3000')
        if raw.startswith('['):
            import json
            return json.loads(raw)
        return [x.strip() for x in raw.split(',') if x.strip()]


_config_instance: Config = None


def get_config(config_path: str = None) -> Config:
    """Get config singleton instance."""
    global _config_instance
    if _config_instance is None:
        _config_instance = Config(config_path)
    return _config_instance


class DatabaseSettings:
    """Database configuration settings."""
    def __init__(self, config: Config):
        self.host = config.get('DB_HOST', '100.100.30.61')
        self.port = config.get_int('DB_PORT', 5488)
        self.user = config.get('DB_USER', 'postgres')
        self.password = config.get('DB_PASSWORD', 'zju.edu.cn.bj')
        self.name = config.get('DB_NAME', 'ai_market')
        self.pool_min = config.get_int('DATABASE_POOL_MIN', 5)
        self.pool_max = config.get_int('DATABASE_POOL_MAX', 20)

    @property
    def asyncpg_url(self) -> str:
        return f"postgresql://{self.user}:{self.password}@{self.host}:{self.port}/{self.name}"

    @property
    def prisma_url(self) -> str:
        return f"postgresql://{self.user}:{self.password}@{self.host}:{self.port}/{self.name}?schema=public"


class JWTSettings:
    """JWT authentication settings."""
    def __init__(self, config: Config):
        self.secret = config.get('JWT_SECRET', 'your-super-secret-key-change-in-production')
        self.algorithm = config.get('JWT_ALGORITHM', 'HS256')
        self.expiration = config.get_int('JWT_EXPIRATION', 86400)


class ServerSettings:
    """Server configuration settings."""
    def __init__(self, config: Config):
        self.host = config.get('SERVER_HOST', '0.0.0.0')
        self.port = config.get_int('SERVER_PORT', 8110)
        self.debug = config.get_bool('DEBUG', True)
        self.workers = config.get_int('WORKERS', 4)


class AISettings:
    """AI API configuration settings."""
    def __init__(self, config: Config):
        self.openai_api_key = config.get('OPENAI_API_KEY', '')
        self.openai_base_url = config.get('OPENAI_BASE_URL', 'https://api.openai.com/v1')
        self.openai_base_name = config.get('OPENAI_BASE_NAME', 'deepseek-ai/DeepSeek-V3.2')
        self.deepseek_api_key = config.get('DEEPSEEK_API_KEY', '')
        self.deepseek_base_url = config.get('DEEPSEEK_BASE_URL', 'https://api.deepseek.com/v1')
        self.minimax_api_key = config.get('MINIMAX_API_KEY', '')
        self.minimax_base_url = config.get('MINIMAX_BASE_URL', 'https://api.minimaxi.com/v1')
        self.minimax_model = config.get('MINIMAX_MODEL', 'minimax-01-ai-agent')


class ThirdPartySettings:
    """Third-party API settings."""
    def __init__(self, config: Config):
        self.justone_token = config.get('JUSTONE_TOKEN', '')
        self.justone_base_url = config.get('JUSTONE_BASE_URL', 'https://api.justoneapi.com')


class TianyanchaSettings:
    """天眼查API配置"""
    def __init__(self, config: Config):
        self.tianyancha_token = config.get('TIANYANCHA_TOKEN', '')


class GaodeSettings:
    """高德地图API配置"""
    def __init__(self, config: Config):
        self.gaode_api_key = config.get('GAODE_API_KEY', '')
        self.gaode_api_secret = config.get('GAODE_API_SECRET', '')
        self.gaode_base_url = config.get('GAODE_BASE_URL', 'https://restapi.amap.com')


class RabbitMQSettings:
    """RabbitMQ 配置"""
    def __init__(self, config: Config):
        self.host = config.get('RABBITMQ_HOST', '8.136.195.32')
        self.port = config.get_int('RABBITMQ_PORT', 5672)
        self.user = config.get('RABBITMQ_USER', 'admin')
        self.password = config.get('RABBITMQ_PASSWORD', '')
        self.virtual_host = config.get('RABBITMQ_VHOST', '/')
        self.queue_name = config.get('RABBITMQ_QUEUE', 'douyin_message_queue')
        self.dlx_queue_name = config.get('RABBITMQ_DLX_QUEUE', 'douyin_message_dlx')
        self.exchange_name = config.get('RABBITMQ_EXCHANGE', 'douyin_message_exchange')
        self.dlx_exchange_name = config.get('RABBITMQ_DLX_EXCHANGE', 'douyin_message_dlx_exchange')


class Settings:
    """Main application settings container."""
    def __init__(self, config_path: str = None):
        config = get_config(config_path)
        self.database = DatabaseSettings(config)
        self.jwt = JWTSettings(config)
        self.server = ServerSettings(config)
        self.ai = AISettings(config)
        self.third_party = ThirdPartySettings(config)
        self.gaode = GaodeSettings(config)
        self.tianyancha = TianyanchaSettings(config)
        self.rabbitmq = RabbitMQSettings(config)
        self._cors_origins = config.cors_origins

    @property
    def cors_origins(self) -> List[str]:
        return self._cors_origins


@lru_cache()
def get_settings() -> Settings:
    """Get cached settings instance (singleton pattern)."""
    return Settings()