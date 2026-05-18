# -*- coding: utf-8 -*-
"""
RabbitMQ 配置文件
从 config.yaml 读取配置
"""

import os
import yaml

CONFIG_FILE = os.path.join(os.path.dirname(__file__), "..", "config.yaml")

def load_config():
    """加载配置文件"""
    config_path = CONFIG_FILE
    if os.path.exists(config_path):
        with open(config_path, "r", encoding="utf-8") as f:
            return yaml.safe_load(f)
    return {}

_config = load_config()

# RabbitMQ 连接配置
_mq_cfg = _config.get("rabbitmq", {})
MQ_CONFIG = {
    "host": _mq_cfg.get("host", "localhost"),
    "port": _mq_cfg.get("port", 5672),
    "user": _mq_cfg.get("user", "guest"),
    "password": _mq_cfg.get("password", "guest"),
    "virtual_host": _mq_cfg.get("virtual_host", "/"),
    "queue_name": _mq_cfg.get("queue_name", "douyin_message_queue"),
    "dlx_queue_name": _mq_cfg.get("dlx_queue_name", "douyin_message_dlx"),
    "exchange_name": _mq_cfg.get("exchange_name", "douyin_message_exchange"),
    "dlx_exchange_name": _mq_cfg.get("dlx_exchange_name", "douyin_message_dlx_exchange"),
}

# 消息结构配置
MESSAGE_SCHEMA = {
    "required_fields": [
        "user_id",
        "company_id",
        "dy_open_id",
        "content",
        "direction",
    ],
    "optional_fields": [
        "message_type",
        "dy_sec_uid",
        "nickname",
        "avatar",
        "media_url",
        "thumb_url",
        "duration",
        "file_size",
        "status",
    ],
    "defaults": {
        "message_type": "TEXT",
        "status": "SENT",
    },
}

# 重试配置
RETRY_CONFIG = {
    "max_retries": 3,
    "retry_delay": 2,
    "dlx_ttl": 5000,
}

# 频率限制配置
_rate_cfg = _config.get("rate_limit", {})
RATE_LIMIT_CONFIG = {
    "send_interval": _rate_cfg.get("send_interval", 5),
    "daily_limit": _rate_cfg.get("daily_limit", 100),
}

# 监听配置
LISTEN_CONFIG = {
    "check_interval": 10,
}

# 日志配置
_log_cfg = _config.get("log", {})
LOG_CONFIG = {
    "log_dir": _log_cfg.get("log_dir", "logs"),
    "log_level": _log_cfg.get("log_level", "INFO"),
    "log_format": "%(asctime)s - %(name)s - %(levelname)s - %(message)s",
}
