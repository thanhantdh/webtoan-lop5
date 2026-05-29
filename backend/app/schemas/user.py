"""
schemas/user.py - Pydantic Schemas cho User API

Định nghĩa các schema dùng để validate dữ liệu request/response
liên quan đến người dùng (học sinh).
"""

from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime
from uuid import UUID


class UserBase(BaseModel):
    """Schema cơ bản - Các trường chung cho User."""
    username: str = Field(..., min_length=3, max_length=100, description="Tên đăng nhập")
    display_name: Optional[str] = Field(None, max_length=100, description="Tên hiển thị")
    avatar_url: Optional[str] = Field(None, description="URL ảnh đại diện")


class UserCreate(UserBase):
    """Schema tạo user mới - Bao gồm thông tin đăng ký."""
    qr_token: Optional[str] = Field(None, description="Mã QR đăng nhập nhanh")


class UserResponse(UserBase):
    """Schema trả về - Thông tin user đầy đủ (không chứa dữ liệu nhạy cảm)."""
    id: UUID
    points: int = Field(default=0, description="Tổng điểm tích lũy")
    created_at: datetime

    class Config:
        # Cho phép đọc dữ liệu từ ORM model (SQLAlchemy)
        from_attributes = True


class UserQRLogin(BaseModel):
    """Schema đăng nhập bằng mã QR."""
    qr_token: str = Field(..., description="Mã token từ QR code")


class BadgeResponse(BaseModel):
    """Schema trả về thông tin huy hiệu."""
    id: UUID
    badge_name: str
    badge_description: Optional[str]
    icon_url: Optional[str]
    earned_at: datetime

    class Config:
        from_attributes = True
