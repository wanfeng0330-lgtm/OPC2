"""认证路由 - 登录、注册、用户信息"""

from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException, status

from app.schemas.user import (
    UserCreate, UserResponse, LoginRequest, LoginResponse, Token
)
from app.core.security import create_access_token, get_password_hash, verify_password
from app.core.deps import get_current_user

router = APIRouter(prefix="/auth", tags=["认证"])


@router.post("/login", response_model=LoginResponse, summary="用户登录")
async def login(request: LoginRequest):
    """用户登录接口

    Args:
        request: 登录请求，包含邮箱和密码

    Returns:
        登录响应，包含访问令牌和用户信息
    """
    # TODO: 实际实现需要查询数据库验证用户
    # 模拟数据
    if request.email == "test@example.com" and request.password == "password":
        access_token = create_access_token(
            data={"sub": "user-001", "role": "admin", "email": request.email}
        )
        return LoginResponse(
            access_token=access_token,
            token_type="bearer",
            user=UserResponse(
                id="user-001",
                email=request.email,
                full_name="测试用户",
                avatar_url=None,
                is_active=True,
                created_at=datetime.utcnow(),
                updated_at=datetime.utcnow(),
            )
        )
    raise HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="邮箱或密码错误"
    )


@router.post("/register", response_model=UserResponse, summary="用户注册")
async def register(user: UserCreate):
    """用户注册接口

    Args:
        user: 用户注册信息

    Returns:
        注册成功的用户信息
    """
    # TODO: 实际实现需要检查邮箱是否已存在，创建用户
    # 模拟数据
    return UserResponse(
        id="user-new",
        email=user.email,
        full_name=user.full_name,
        avatar_url=None,
        is_active=True,
        created_at=datetime.utcnow(),
        updated_at=datetime.utcnow(),
    )


@router.get("/me", response_model=UserResponse, summary="获取当前用户信息")
async def get_me(current_user: dict = Depends(get_current_user)):
    """获取当前登录用户信息

    Args:
        current_user: 当前认证用户

    Returns:
        当前用户信息
    """
    # TODO: 实际实现需要从数据库查询完整用户信息
    return UserResponse(
        id=current_user["id"],
        email=current_user.get("email", ""),
        full_name="测试用户",
        avatar_url=None,
        is_active=True,
        created_at=datetime.utcnow(),
        updated_at=datetime.utcnow(),
    )