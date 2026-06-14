"""依赖注入模块 - 数据库会话、当前用户、角色权限"""

from typing import Generator, List
from functools import wraps

from fastapi import Depends, HTTPException, status
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, Session

from app.core.config import settings
from app.core.security import bearer_scheme, verify_token

# 数据库引擎和会话工厂
engine = create_engine(settings.DATABASE_URL, pool_pre_ping=True)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


def get_db() -> Generator[Session, None, None]:
    """获取数据库会话依赖

    Yields:
        数据库会话实例
    """
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(bearer_scheme),
) -> dict:
    """获取当前认证用户

    Args:
        credentials: HTTP Bearer 认证凭据

    Returns:
        当前用户信息字典

    Raises:
        HTTPException: 认证失败
    """
    payload = verify_token(credentials.credentials)
    user_id: str = payload.get("sub")
    if user_id is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="无效的认证凭据",
        )
    return {
        "id": user_id,
        "role": payload.get("role", "viewer"),
        "email": payload.get("email", ""),
    }


def require_role(allowed_roles: List[str]):
    """角色权限验证装饰器工厂

    Args:
        allowed_roles: 允许访问的角色列表

    Returns:
        依赖函数，验证当前用户是否具有所需角色
    """

    def role_checker(current_user: dict = Depends(get_current_user)) -> dict:
        if current_user.get("role") not in allowed_roles:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="权限不足，无法访问该资源",
            )
        return current_user

    return role_checker
