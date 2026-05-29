"""
models/user.py - ORM Model cho bảng users và user_badges

Định nghĩa cấu trúc bảng người dùng (học sinh) và huy hiệu
trong cơ sở dữ liệu PostgreSQL (Supabase).
"""

import uuid
from sqlalchemy import Column, String, Integer, Text, DateTime, ForeignKey, Uuid
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.database import Base


class User(Base):
    """
    Bảng users - Lưu thông tin học sinh.
    
    Mỗi học sinh có một mã QR riêng (qr_token) để đăng nhập nhanh,
    tổng điểm tích lũy (points) và avatar tùy chỉnh.
    """
    __tablename__ = "users"

    # ID duy nhất (UUID) - Tự động tạo
    id = Column(Uuid, primary_key=True, default=uuid.uuid4)
    
    # Tên đăng nhập - Không trùng lặp
    username = Column(String(100), unique=True, nullable=False)
    
    # Tên hiển thị thân thiện (VD: "Bé Minh", "Hoa Lớp 5A")
    display_name = Column(String(100))
    
    # Mật khẩu đã mã hóa (băm)
    hashed_password = Column(String(255), nullable=True)
    
    # Đường dẫn ảnh đại diện
    avatar_url = Column(Text)
    
    # Mã token QR dùng để đăng nhập nhanh (mỗi học sinh có mã riêng)
    qr_token = Column(String(255), unique=True)
    
    # Tổng điểm tích lũy từ việc hoàn thành bài tập
    points = Column(Integer, default=0)
    
    # Thời điểm tạo tài khoản
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    # === Quan hệ (Relationships) ===
    # Một học sinh có nhiều bản ghi tiến trình
    progress = relationship("UserProgress", back_populates="user", cascade="all, delete-orphan")
    
    # Một học sinh có nhiều huy hiệu
    badges = relationship("UserBadge", back_populates="user", cascade="all, delete-orphan")


class UserBadge(Base):
    """
    Bảng user_badges - Lưu danh sách huy hiệu đã đạt được.
    
    Huy hiệu là phần thưởng Gamification khi học sinh đạt thành tích:
    VD: "Thợ Săn Hình Học" (hoàn thành hết bài hình học),
        "Vua Số Thập Phân" (đạt điểm tuyệt đối phần số thập phân).
    """
    __tablename__ = "user_badges"

    id = Column(Uuid, primary_key=True, default=uuid.uuid4)
    
    # ID học sinh sở hữu huy hiệu
    user_id = Column(Uuid, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    
    # Tên huy hiệu (VD: "Thợ Săn Hình Học")
    badge_name = Column(String(100), nullable=False)
    
    # Mô tả cách đạt được huy hiệu
    badge_description = Column(Text)
    
    # Đường dẫn icon huy hiệu
    icon_url = Column(Text)
    
    # Thời điểm nhận được huy hiệu
    earned_at = Column(DateTime(timezone=True), server_default=func.now())

    # === Quan hệ ngược ===
    user = relationship("User", back_populates="badges")
