"""
schemas/progress.py - Pydantic Schemas cho User Progress API

Định nghĩa các schema dùng để validate dữ liệu request/response
liên quan đến tiến trình học tập của học sinh.
"""

from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime
from uuid import UUID


class ProgressResponse(BaseModel):
    """Schema trả về tiến trình học tập của 1 bài học."""
    id: UUID
    user_id: UUID
    lesson_id: int
    status: str              # 'in_progress' | 'completed'
    score: int
    completed_at: Optional[datetime]
    last_studied_at: datetime

    class Config:
        from_attributes = True


class ProgressUpdate(BaseModel):
    """Schema cập nhật tiến trình học tập."""
    user_id: UUID = Field(..., description="ID học sinh")
    lesson_id: int = Field(..., description="ID bài học")
    status: Optional[str] = Field("in_progress", description="Trạng thái mới")
    score: Optional[int] = Field(None, description="Điểm mới")


class DashboardStats(BaseModel):
    """Schema trả về thống kê Dashboard tổng quan."""
    total_points: int = Field(default=0, description="Tổng điểm tích lũy")
    lessons_completed: int = Field(default=0, description="Số bài đã hoàn thành")
    total_lessons: int = Field(default=0, description="Tổng số bài học")
    badges_count: int = Field(default=0, description="Số huy hiệu đã đạt")
    progress_percentage: float = Field(default=0.0, description="Phần trăm hoàn thành tổng thể")
