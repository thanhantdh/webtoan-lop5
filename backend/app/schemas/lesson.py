"""
schemas/lesson.py - Pydantic Schemas cho Lesson & Exercise API

Định nghĩa các schema dùng để validate dữ liệu request/response
liên quan đến bài học và bài tập.
"""

from pydantic import BaseModel, Field
from typing import Optional, Any
from datetime import datetime
from uuid import UUID


# === TOPIC SCHEMAS ===

class TopicResponse(BaseModel):
    """Schema trả về thông tin chủ đề."""
    id: int
    title: str
    description: Optional[str]
    order_index: int
    slug: str

    class Config:
        from_attributes = True


# === LESSON SCHEMAS ===

class LessonBase(BaseModel):
    """Schema cơ bản cho bài học."""
    title: str = Field(..., description="Tiêu đề bài học")
    content: Any = Field(..., description="Nội dung bài học (JSONB)")
    order_index: int = Field(..., description="Thứ tự trong chủ đề")


class LessonResponse(LessonBase):
    """Schema trả về thông tin bài học đầy đủ."""
    id: int
    topic_id: int
    created_at: datetime

    class Config:
        from_attributes = True


class LessonListItem(BaseModel):
    """Schema trả về danh sách bài học (rút gọn, không chứa content)."""
    id: int
    title: str
    order_index: int
    topic_id: int

    class Config:
        from_attributes = True


# === EXERCISE SCHEMAS ===

class ExerciseResponse(BaseModel):
    """Schema trả về thông tin bài tập (không chứa đáp án đúng)."""
    id: UUID
    lesson_id: int
    question_text: str
    question_type: str      # 'multiple_choice' | 'drag_drop' | 'fill_blank'
    options: Optional[Any]
    hint: Optional[str]
    points_reward: int

    class Config:
        from_attributes = True


class ExerciseSubmit(BaseModel):
    """Schema gửi đáp án bài tập."""
    exercise_id: UUID = Field(..., description="ID bài tập")
    user_id: UUID = Field(..., description="ID học sinh")
    answer: Any = Field(..., description="Đáp án của học sinh")


class ExerciseResult(BaseModel):
    """Schema trả về kết quả chấm điểm."""
    is_correct: bool = Field(..., description="Đáp án có đúng không")
    correct_answer: Any = Field(..., description="Đáp án đúng")
    explanation: Optional[str] = Field(None, description="Lời giải chi tiết")
    hint: Optional[str] = Field(None, description="Gợi ý")
    points_earned: int = Field(default=0, description="Điểm nhận được")
    total_points: int = Field(default=0, description="Tổng điểm hiện tại")
