"""
RabbitMQ 管理模块
提供 RabbitMQ 连接、队列管理、消息发布功能
用于批量发送抖音消息
"""

import json
import logging
from typing import Optional, Dict, Any

import pika
from pika.exceptions import AMQPConnectionError

from ..core.config import get_settings

logger = logging.getLogger(__name__)

settings = get_settings()


class RabbitMQManager:
    """RabbitMQ 管理器 - 用于批量发送"""

    _instance: Optional['RabbitMQManager'] = None
    _connection: Optional[pika.BlockingConnection] = None
    _channel: Optional[pika.channel.Channel] = None
    _dlx_channel: Optional[pika.channel.Channel] = None

    def __new__(cls):
        if cls._instance is None:
            cls._instance = super().__new__(cls)
        return cls._instance

    def __init__(self):
        self.config = {
            "host": settings.rabbitmq.host,
            "port": settings.rabbitmq.port,
            "user": settings.rabbitmq.user,
            "password": settings.rabbitmq.password,
            "virtual_host": settings.rabbitmq.virtual_host,
            "queue_name": settings.rabbitmq.queue_name,
            "dlx_queue_name": settings.rabbitmq.dlx_queue_name,
            "exchange_name": settings.rabbitmq.exchange_name,
            "dlx_exchange_name": settings.rabbitmq.dlx_exchange_name,
        }

    def connect(self) -> bool:
        """建立 RabbitMQ 连接"""
        try:
            if self._connection and self._connection.is_open:
                return True

            credentials = pika.PlainCredentials(
                self.config["user"],
                self.config["password"]
            )

            parameters = pika.ConnectionParameters(
                host=self.config["host"],
                port=self.config["port"],
                virtual_host=self.config["virtual_host"],
                credentials=credentials,
                heartbeat=600,
                blocked_connection_timeout=300,
            )

            self._connection = pika.BlockingConnection(parameters)
            self._channel = self._connection.channel()
            self._dlx_channel = self._connection.channel()

            logger.info(
                f"RabbitMQ 连接成功：{self.config['host']}:{self.config['port']}"
            )
            return True

        except AMQPConnectionError as e:
            logger.error(f"RabbitMQ 连接失败：{e}")
            self._connection = None
            self._channel = None
            self._dlx_channel = None
            return False
        except Exception as e:
            logger.error(f"RabbitMQ 连接异常：{e}")
            return False

    def disconnect(self):
        """断开 RabbitMQ 连接"""
        try:
            if self._connection and self._connection.is_open:
                self._connection.close()
            self._connection = None
            self._channel = None
            self._dlx_channel = None
            logger.info("RabbitMQ 连接已关闭")
        except Exception as e:
            logger.error(f"断开连接异常：{e}")

    def is_connected(self) -> bool:
        """检查连接状态"""
        return self._connection is not None and self._connection.is_open

    def initialize_queues(self) -> bool:
        """初始化队列（主队列 + 死信队列）"""
        try:
            if not self.is_connected():
                if not self.connect():
                    return False

            self._dlx_channel.exchange_declare(
                exchange=self.config["dlx_exchange_name"],
                exchange_type='direct',
                durable=True,
            )

            dlx_args = {
                'x-message-ttl': 5000,
            }
            self._dlx_channel.queue_declare(
                queue=self.config["dlx_queue_name"],
                durable=True,
                arguments=dlx_args,
            )

            self._dlx_channel.queue_bind(
                queue=self.config["dlx_queue_name"],
                exchange=self.config["dlx_exchange_name"],
                routing_key=self.config["dlx_queue_name"],
            )

            queue_args = {
                'x-dead-letter-exchange': self.config["dlx_exchange_name"],
                'x-dead-letter-routing-key': self.config["dlx_queue_name"],
            }
            self._channel.queue_declare(
                queue=self.config["queue_name"],
                durable=True,
                arguments=queue_args,
            )

            self._channel.exchange_declare(
                exchange=self.config["exchange_name"],
                exchange_type='direct',
                durable=True,
            )

            self._channel.queue_bind(
                queue=self.config["queue_name"],
                exchange=self.config["exchange_name"],
                routing_key=self.config["queue_name"],
            )

            logger.info("RabbitMQ 队列初始化完成")
            return True

        except Exception as e:
            logger.error(f"队列初始化失败：{e}")
            return False

    def publish_message(
        self,
        user_id: str,
        company_id: str,
        dy_open_id: str,
        content: str,
        direction: str = "SEND",
        message_type: str = "TEXT",
        dy_sec_uid: str = None,
        nickname: str = None,
        avatar: str = None,
        retry_count: int = 0
    ) -> bool:
        """
        发布消息到队列

        Args:
            user_id: 企业用户 ID
            company_id: 企业 ID
            dy_open_id: 抖音用户 ID (openid)
            content: 消息内容
            direction: 消息方向：SEND/RECEIVE
            message_type: 消息类型
            dy_sec_uid: 抖音安全 ID
            nickname: 用户昵称
            avatar: 用户头像
            retry_count: 重试次数

        Returns:
            bool: 发布是否成功
        """
        try:
            if not self.is_connected():
                if not self.connect():
                    return False
                if not self.initialize_queues():
                    return False

            message_body = {
                "user_id": user_id,
                "company_id": company_id,
                "dy_open_id": dy_open_id,
                "content": content,
                "direction": direction,
                "message_type": message_type,
                "dy_sec_uid": dy_sec_uid,
                "nickname": nickname,
                "avatar": avatar,
                "retry_count": retry_count,
                "status": "SENT",
                "created_at": None,
            }

            properties = pika.BasicProperties(
                delivery_mode=2,
                content_type='application/json',
            )

            self._channel.basic_publish(
                exchange=self.config["exchange_name"],
                routing_key=self.config["queue_name"],
                body=json.dumps(message_body, ensure_ascii=False).encode('utf-8'),
                properties=properties,
            )

            logger.info(f"消息发布成功：user_id={user_id}, dy_open_id={dy_open_id}")
            return True

        except Exception as e:
            logger.error(f"消息发布失败：{e}")
            return False

    def get_queue_count(self) -> int:
        """获取队列中消息数量"""
        try:
            if not self.is_connected():
                if not self.connect():
                    return 0

            queue_info = self._channel.queue_declare(
                queue=self.config["queue_name"],
                passive=True,
            )
            return queue_info.method.message_count

        except Exception as e:
            logger.error(f"获取队列数量失败：{e}")
            return 0

    def get_dlx_queue_count(self) -> int:
        """获取死信队列中消息数量"""
        try:
            if not self.is_connected():
                if not self.connect():
                    return 0

            queue_info = self._dlx_channel.queue_declare(
                queue=self.config["dlx_queue_name"],
                passive=True,
            )
            return queue_info.method.message_count

        except Exception as e:
            logger.error(f"获取死信队列数量失败：{e}")
            return 0


_rabbitmq_manager: Optional[RabbitMQManager] = None


def get_rabbitmq_manager() -> RabbitMQManager:
    """获取 RabbitMQ 管理器单例"""
    global _rabbitmq_manager
    if _rabbitmq_manager is None:
        _rabbitmq_manager = RabbitMQManager()
    return _rabbitmq_manager