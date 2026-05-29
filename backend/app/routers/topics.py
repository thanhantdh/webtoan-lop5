"""
routers/topics.py - API Quản lý Chủ đề và danh sách Bài học

Cung cấp các endpoint:
1. GET /api/topics - Lấy danh sách toàn bộ chủ đề
2. GET /api/topics/{topic_id}/lessons - Lấy danh sách bài học thuộc chủ đề, kèm trạng thái học tập của user
"""

from fastapi import APIRouter, HTTPException, Query, Depends
from typing import List, Optional
from pydantic import BaseModel
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.lesson import Topic, Lesson
from app.models.progress import UserProgress

router = APIRouter()

# === PYDANTIC SCHEMAS ===

class TopicResponse(BaseModel):
    id: int
    title: str
    description: Optional[str]
    order_index: int
    slug: str

    class Config:
        from_attributes = True


class LessonListItemResponse(BaseModel):
    id: int
    topic_id: int
    title: str
    order_index: int
    status: str  # 'completed' | 'in_progress' | 'locked'


# === ENDPOINTS ===

@router.get("", response_model=List[TopicResponse])
async def get_topics(db: Session = Depends(get_db)):
    """
    Lấy danh sách các chủ đề chính theo SGK Toán 5.
    """
    topics = db.query(Topic).order_by(Topic.order_index).all()
    return topics


@router.get("/{topic_id}/lessons", response_model=List[LessonListItemResponse])
async def get_lessons_by_topic(topic_id: int, user_id: Optional[str] = Query(None), db: Session = Depends(get_db)):
    """
    Lấy danh sách bài học của một chủ đề, kèm theo trạng thái học tập.
    
    - Nếu không truyền user_id, mặc định tất cả bài học đều mở (status = 'in_progress').
    - Nếu có user_id, trạng thái sẽ lấy từ bảng user_progress và tự động mở bài học tiếp theo 
      khi bài học trước đó đã hoàn thành.
    """
    # Kiểm tra chủ đề tồn tại
    topic = db.query(Topic).filter(Topic.id == topic_id).first()
    if not topic:
        raise HTTPException(status_code=404, detail="Không tìm thấy chủ đề yêu cầu.")

    # Lấy danh sách bài học của chủ đề
    lessons = db.query(Lesson).filter(Lesson.topic_id == topic_id).order_by(Lesson.order_index).all()

    if user_id:
        try:
            import uuid
            user_uuid = uuid.UUID(user_id)
        except ValueError:
            raise HTTPException(status_code=400, detail="Định dạng User ID không hợp lệ.")

        # Lấy tất cả bài học đã hoàn thành của user
        completed_lessons = {
            p.lesson_id for p in db.query(UserProgress).filter(
                UserProgress.user_id == user_uuid,
                UserProgress.status == "completed"
            ).all()
        }

        # Lấy tất cả bài học đang học
        in_progress_lessons = {
            p.lesson_id for p in db.query(UserProgress).filter(
                UserProgress.user_id == user_uuid,
                UserProgress.status == "in_progress"
            ).all()
        }

        # Lấy danh sách tất cả các bài học trong DB xếp theo thứ tự chương trình
        all_ordered_lessons = db.query(Lesson).order_by(Lesson.topic_id, Lesson.order_index).all()
        lesson_ids_ordered = [l.id for l in all_ordered_lessons]

        result = []
        for lesson in lessons:
            if lesson.id in completed_lessons:
                status = "completed"
            elif lesson.id in in_progress_lessons:
                status = "in_progress"
            else:
                # Kiểm tra bài học có được mở khóa không
                try:
                    idx = lesson_ids_ordered.index(lesson.id)
                except ValueError:
                    idx = -1

                if idx == 0:
                    # Bài đầu tiên của toàn bộ chương trình luôn mở
                    status = "in_progress"
                elif idx > 0 and lesson_ids_ordered[idx - 1] in completed_lessons:
                    # Bài tiếp theo của bài đã hoàn thành sẽ được mở
                    status = "in_progress"
                else:
                    status = "locked"

            result.append(
                LessonListItemResponse(
                    id=lesson.id,
                    topic_id=lesson.topic_id,
                    title=lesson.title,
                    order_index=lesson.order_index,
                    status=status
                )
            )
        return result
    else:
        # Nếu không truyền user_id, mở tất cả bài để học sinh tự do khám phá
        return [
            LessonListItemResponse(
                id=l.id,
                topic_id=l.topic_id,
                title=l.title,
                order_index=l.order_index,
                status="in_progress"
            )
            for l in lessons
        ]

