"""
models/progress.py - ORM Model cho bảng user_progress

Theo dõi tiến trình học tập của mỗi học sinh cho từng bài học.
Dùng để tính toán thanh tiến độ (Progress bar) trên Dashboard.
"""

import uuid
from sqlalchemy import Column, String, Integer, DateTime, ForeignKey, UniqueConstraint, Uuid
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.database import Base


class UserProgress(Base):
    """
    Bảng user_progress - Tiến trình học tập.
    
    Mỗi bản ghi đại diện cho trạng thái học tập của 1 học sinh
    với 1 bài học cụ thể. Ràng buộc UNIQUE đảm bảo mỗi cặp
    (user_id, lesson_id) chỉ xuất hiện 1 lần.
    
    Trạng thái (status):
    - 'in_progress': Đang học, chưa hoàn thành
    - 'completed': Đã hoàn thành bài học
    """
    __tablename__ = "user_progress"

    id = Column(Uuid, primary_key=True, default=uuid.uuid4)
    
    # ID học sinh
    user_id = Column(Uuid, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    
    # ID bài học
    lesson_id = Column(Integer, ForeignKey("lessons.id", ondelete="CASCADE"), nullable=False)
    
    # Trạng thái: 'in_progress' hoặc 'completed'
    status = Column(String(50), default="in_progress")
    
    # Điểm số đạt được trong bài học (tổng điểm các bài tập đúng)
    score = Column(Integer, default=0)
    
    # Thời điểm hoàn thành (null nếu chưa hoàn thành)
    completed_at = Column(DateTime(timezone=True), nullable=True)
    
    # Thời điểm học gần nhất (tự động cập nhật)
    last_studied_at = Column(DateTime(timezone=True), server_default=func.now())

    # === Ràng buộc: Mỗi học sinh chỉ có 1 bản ghi tiến trình cho 1 bài học ===
    __table_args__ = (
        UniqueConstraint("user_id", "lesson_id", name="unique_user_lesson"),
    )

    # === Quan hệ ngược ===
    user = relationship("User", back_populates="progress")
    lesson = relationship("Lesson", back_populates="progress")
