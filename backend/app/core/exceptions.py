"""
自定义异常类 - 类型化错误层次结构
"""
from typing import Any, Optional


class AppError(Exception):
    """应用基础异常"""

    def __init__(
        self,
        message: str,
        code: str = "INTERNAL_ERROR",
        status_code: int = 500,
        details: Optional[Any] = None,
    ):
        self.message = message
        self.code = code
        self.status_code = status_code
        self.details = details
        super().__init__(self.message)


class NotFoundError(AppError):
    """资源不存在"""

    def __init__(self, resource: str, identifier: str):
        super().__init__(
            message=f"{resource} 不存在: {identifier}",
            code="NOT_FOUND",
            status_code=404,
        )


class ValidationError(AppError):
    """验证错误"""

    def __init__(self, message: str, details: Optional[Any] = None):
        super().__init__(
            message=message,
            code="VALIDATION_ERROR",
            status_code=422,
            details=details,
        )


class UnauthorizedError(AppError):
    """未授权"""

    def __init__(self, message: str = "请先登录"):
        super().__init__(
            message=message,
            code="UNAUTHORIZED",
            status_code=401,
        )


class ForbiddenError(AppError):
    """禁止访问"""

    def __init__(self, message: str = "权限不足"):
        super().__init__(
            message=message,
            code="FORBIDDEN",
            status_code=403,
        )


class ConflictError(AppError):
    """资源冲突"""

    def __init__(self, message: str):
        super().__init__(
            message=message,
            code="CONFLICT",
            status_code=409,
        )


class ExternalServiceError(AppError):
    """外部服务错误"""

    def __init__(self, service: str, message: str):
        super().__init__(
            message=f"{service} 服务异常: {message}",
            code="EXTERNAL_SERVICE_ERROR",
            status_code=502,
        )
