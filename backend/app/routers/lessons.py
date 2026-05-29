"""
routers/lessons.py - API Quản lý Chi tiết Bài học

Cung cấp các endpoint:
1. GET /api/lessons/{lesson_id} - Lấy chi tiết bài học (gồm các slides thuyết thuyết)
"""

from fastapi import APIRouter, HTTPException, Depends
from typing import Optional, List, Any
from pydantic import BaseModel
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.lesson import Lesson, Exercise

router = APIRouter()

# === PYDANTIC SCHEMAS ===

class SlideSchema(BaseModel):
    title: str
    content: str
    latex: Optional[str] = None
    image_url: Optional[str] = None
    visual_type: Optional[str] = None  # Phân loại để frontend render component tương tác tương ứng

    class Config:
        from_attributes = True


class LessonContentSchema(BaseModel):
    slides: List[SlideSchema]

    class Config:
        from_attributes = True


class LessonDetailResponse(BaseModel):
    id: int
    topic_id: int
    title: str
    content: LessonContentSchema
    order_index: int

    class Config:
        from_attributes = True


class ExerciseResponse(BaseModel):
    id: str
    lesson_id: int
    question_text: str
    question_type: str      # 'multiple_choice' | 'drag_drop' | 'fill_blank'
    options: Optional[Any]
    hint: Optional[str]
    points_reward: int

    class Config:
        from_attributes = True


# === ENDPOINTS ===

@router.get("/{lesson_id}", response_model=LessonDetailResponse)
async def get_lesson_detail(lesson_id: int, db: Session = Depends(get_db)):
    """
    Lấy thông tin chi tiết của một bài học theo ID.
    
    Trả về: tiêu đề bài học, chủ đề cha, và danh sách các slide nội dung.
    """
    lesson = db.query(Lesson).filter(Lesson.id == lesson_id).first()
    if not lesson:
        raise HTTPException(
            status_code=404, 
            detail=f"Không tìm thấy bài học với ID {lesson_id}."
        )
    return lesson


@router.get("/{lesson_id}/exercises", response_model=List[ExerciseResponse])
async def get_exercises_by_lesson(lesson_id: int, db: Session = Depends(get_db)):
    """
    Lấy danh sách câu hỏi bài tập của một bài học cụ thể.
    """
    exercises = db.query(Exercise).filter(Exercise.lesson_id == lesson_id).all()
    
    return [
        ExerciseResponse(
            id=str(ex.id),
            lesson_id=ex.lesson_id,
            question_text=ex.question_text,
            question_type=ex.question_type,
            options=ex.options,
            hint=ex.hint,
            points_reward=ex.points_reward
        )
        for ex in exercises
    ]


