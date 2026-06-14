"""用户模式 - 请求/响应模型"""

from datetime import datetime
from typing import List, Optional

from pydantic import BaseModel, EmailStr


class UserBase(BaseModel):
    """用户基础模式"""

    email: EmailStr
    full_name: Optional[str] = None


class UserCreate(UserBase):
    """用户创建模式"""

    password: str


class UserUpdate(BaseModel):
    """用户更新模式"""

    email: Optional[EmailStr] = None
    full_name: Optional[str] = None
    avatar_url: Optional[str] = None


class UserResponse(UserBase):
    """用户响应模式"""

    id: str
    avatar_url: Optional[str] = None
    is_active: bool = True
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class RoleBase(BaseModel):
    """角色基础模式"""

    name: str
    description: Optional[str] = None


class RoleCreate(RoleBase):
    """角色创建模式"""

    pass


class RoleResponse(RoleBase):
    """角色响应模式"""

    id: str
    created_at: datetime

    class Config:
        from_attributes = True


class PermissionBase(BaseModel):
    """权限基础模式"""

    name: str
    resource: str
    action: str
    description: Optional[str] = None


class PermissionResponse(PermissionBase):
    """权限响应模式"""

    id: str

    class Config:
        from_attributes = True


class Token(BaseModel):
    """访问令牌模式"""

    access_token: str
    token_type: str = "bearer"


class TokenPayload(BaseModel):
    """令牌载荷模式"""

    sub: str  # 用户ID
    role: str = "viewer"
    email: Optional[str] = None
    exp: Optional[datetime] = None


class LoginRequest(BaseModel):
    """登录请求模式"""

    email: EmailStr
    password: str


class LoginResponse(BaseModel):
    """登录响应模式"""

    access_token: str
    token_type: str = "bearer"
    user: UserResponse