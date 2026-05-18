"""Database module initialization."""
from .database import (
    init_pool,
    close_pool,
    get_pool,
    get_connection,
    release_connection,
    get_db_connection,
    get_db_transaction,
    execute_query
)

# 消息系统数据库
try:
    from .message import (
        get_message_db,
        create_dy_contact,
        create_dy_conversation,
        create_dy_message,
        get_dy_conversations,
        get_dy_messages,
        mark_message_as_read,
        update_conversation_unread,
        revoke_message,
    )
    __all__.extend([
        "get_message_db",
        "create_dy_contact",
        "create_dy_conversation",
        "create_dy_message",
        "get_dy_conversations",
        "get_dy_messages",
        "mark_message_as_read",
        "update_conversation_unread",
        "revoke_message",
    ])
except ImportError:
    pass
