# douyin_auto package
from .mq_utils import RabbitMQManager
from .simple_message_db import SyncSimpleMessageDatabase, SimpleMessageDatabase

VERSION = "1.0.0"

__all__ = ["RabbitMQManager", "SyncSimpleMessageDatabase", "SimpleMessageDatabase", "VERSION"]
