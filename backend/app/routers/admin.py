"""
routers/admin.py - API Quản trị Nội dung và Bài tập (Admin Dashboard API)

Cung cấp các endpoint CRUD cho:
1. Topics (Chủ đề)
2. Lessons (Bài học)
3. Exercises (Bài tập)
"""

from fastapi import APIRouter, HTTPException, Depends
from typing import List, Optional, Any
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session
import uuid
from app.database import get_db
from app.models.lesson import Topic, Lesson, Exercise
from app.models.user import User

router = APIRouter()


# ============================================================
# PYDANTIC SCHEMAS
# ============================================================

# --- Topic Schemas ---
class TopicCreate(BaseModel):
    title: str = Field(..., description="Tiêu đề chủ đề")
    description: Optional[str] = Field(None, description="Mô tả ngắn")
    order_index: int = Field(..., description="Thứ tự hiển thị")
    slug: str = Field(..., description="Đường dẫn thân thiện")


class TopicUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    order_index: Optional[int] = None
    slug: Optional[str] = None


class TopicAdminResponse(BaseModel):
    id: int
    title: str
    description: Optional[str]
    order_index: int
    slug: str

    class Config:
        from_attributes = True


# --- Slide Schemas ---
class SlideSchema(BaseModel):
    title: str
    content: str
    latex: Optional[str] = None
    image_url: Optional[str] = None
    visual_type: Optional[str] = None


class LessonContentSchema(BaseModel):
    slides: List[SlideSchema]


# --- Lesson Schemas ---
class LessonCreate(BaseModel):
    topic_id: int = Field(..., description="ID chủ đề")
    title: str = Field(..., description="Tiêu đề bài học")
    content: LessonContentSchema = Field(..., description="Nội dung bài học")
    order_index: int = Field(..., description="Thứ tự hiển thị")


class LessonUpdate(BaseModel):
    topic_id: Optional[int] = None
    title: Optional[str] = None
    content: Optional[LessonContentSchema] = None
    order_index: Optional[int] = None


class LessonAdminResponse(BaseModel):
    id: int
    topic_id: int
    title: str
    content: LessonContentSchema
    order_index: int

    class Config:
        from_attributes = True


# --- Exercise Schemas ---
class ExerciseCreate(BaseModel):
    lesson_id: int = Field(..., description="ID bài học")
    question_text: str = Field(..., description="Nội dung câu hỏi")
    question_type: str = Field(..., description="multiple_choice, drag_drop hoặc fill_blank")
    options: Optional[Any] = Field(None, description="Các lựa chọn (cho trắc nghiệm, kéo thả)")
    correct_answer: Any = Field(..., description="Đáp án đúng")
    explanation: Optional[str] = Field(None, description="Lời giải chi tiết")
    hint: Optional[str] = Field(None, description="Gợi ý khi làm sai")
    points_reward: int = Field(10, description="Điểm thưởng")


class ExerciseUpdate(BaseModel):
    lesson_id: Optional[int] = None
    question_text: Optional[str] = None
    question_type: Optional[str] = None
    options: Optional[Any] = None
    correct_answer: Optional[Any] = None
    explanation: Optional[str] = None
    hint: Optional[str] = None
    points_reward: Optional[int] = None


class ExerciseAdminResponse(BaseModel):
    id: str
    lesson_id: int
    question_text: str
    question_type: str
    options: Optional[Any]
    correct_answer: Any
    explanation: Optional[str]
    hint: Optional[str]
    points_reward: int

    class Config:
        from_attributes = True


# ============================================================
# ENDPOINTS: TOPICS (CHỦ ĐỀ)
# ============================================================

@router.get("/topics", response_model=List[TopicAdminResponse])
async def admin_get_topics(db: Session = Depends(get_db)):
    """Lấy danh sách tất cả các chủ đề (để quản trị)."""
    return db.query(Topic).order_by(Topic.order_index).all()


@router.post("/topics", response_model=TopicAdminResponse)
async def admin_create_topic(request: TopicCreate, db: Session = Depends(get_db)):
    """Tạo mới một chủ đề."""
    # Kiểm tra trùng slug
    existing = db.query(Topic).filter(Topic.slug == request.slug).first()
    if existing:
        raise HTTPException(status_code=400, detail="Slug chủ đề đã tồn tại.")
        
    db_topic = Topic(
        title=request.title,
        description=request.description,
        order_index=request.order_index,
        slug=request.slug
    )
    db.add(db_topic)
    db.commit()
    db.refresh(db_topic)
    return db_topic


@router.put("/topics/{topic_id}", response_model=TopicAdminResponse)
async def admin_update_topic(topic_id: int, request: TopicUpdate, db: Session = Depends(get_db)):
    """Cập nhật thông tin chủ đề."""
    db_topic = db.query(Topic).filter(Topic.id == topic_id).first()
    if not db_topic:
        raise HTTPException(status_code=404, detail="Không tìm thấy chủ đề.")

    if request.title is not None:
        db_topic.title = request.title
    if request.description is not None:
        db_topic.description = request.description
    if request.order_index is not None:
        db_topic.order_index = request.order_index
    if request.slug is not None:
        # Kiểm tra trùng slug
        existing = db.query(Topic).filter(Topic.slug == request.slug, Topic.id != topic_id).first()
        if existing:
            raise HTTPException(status_code=400, detail="Slug chủ đề đã bị trùng.")
        db_topic.slug = request.slug

    db.commit()
    db.refresh(db_topic)
    return db_topic


@router.delete("/topics/{topic_id}")
async def admin_delete_topic(topic_id: int, db: Session = Depends(get_db)):
    """Xóa chủ đề."""
    db_topic = db.query(Topic).filter(Topic.id == topic_id).first()
    if not db_topic:
        raise HTTPException(status_code=404, detail="Không tìm thấy chủ đề.")
        
    db.delete(db_topic)
    db.commit()
    return {"message": "Xóa chủ đề thành công."}


# ============================================================
# ENDPOINTS: LESSONS (BÀI HỌC)
# ============================================================

@router.get("/lessons", response_model=List[LessonAdminResponse])
async def admin_get_lessons(db: Session = Depends(get_db)):
    """Lấy danh sách tất cả các bài học."""
    return db.query(Lesson).order_by(Lesson.topic_id, Lesson.order_index).all()


@router.post("/lessons", response_model=LessonAdminResponse)
async def admin_create_lesson(request: LessonCreate, db: Session = Depends(get_db)):
    """Tạo mới một bài học."""
    # Kiểm tra topic_id tồn tại
    topic = db.query(Topic).filter(Topic.id == request.topic_id).first()
    if not topic:
        raise HTTPException(status_code=404, detail="Chủ đề (topic_id) không tồn tại.")

    # Chuyển đổi content dạng schema sang dict để lưu JSON
    content_dict = request.content.dict()

    db_lesson = Lesson(
        topic_id=request.topic_id,
        title=request.title,
        content=content_dict,
        order_index=request.order_index
    )
    db.add(db_lesson)
    db.commit()
    db.refresh(db_lesson)
    return db_lesson


@router.put("/lessons/{lesson_id}", response_model=LessonAdminResponse)
async def admin_update_lesson(lesson_id: int, request: LessonUpdate, db: Session = Depends(get_db)):
    """Cập nhật bài học."""
    db_lesson = db.query(Lesson).filter(Lesson.id == lesson_id).first()
    if not db_lesson:
        raise HTTPException(status_code=404, detail="Không tìm thấy bài học.")

    if request.topic_id is not None:
        topic = db.query(Topic).filter(Topic.id == request.topic_id).first()
        if not topic:
            raise HTTPException(status_code=404, detail="Chủ đề mới không tồn tại.")
        db_lesson.topic_id = request.topic_id
        
    if request.title is not None:
        db_lesson.title = request.title
        
    if request.content is not None:
        db_lesson.content = request.content.dict()
        
    if request.order_index is not None:
        db_lesson.order_index = request.order_index

    db.commit()
    db.refresh(db_lesson)
    return db_lesson


@router.delete("/lessons/{lesson_id}")
async def admin_delete_lesson(lesson_id: int, db: Session = Depends(get_db)):
    """Xóa bài học."""
    db_lesson = db.query(Lesson).filter(Lesson.id == lesson_id).first()
    if not db_lesson:
        raise HTTPException(status_code=404, detail="Không tìm thấy bài học.")
        
    db.delete(db_lesson)
    db.commit()
    return {"message": "Xóa bài học thành công."}


# ============================================================
# ENDPOINTS: EXERCISES (BÀI TẬP)
# ============================================================

@router.get("/exercises", response_model=List[ExerciseAdminResponse])
async def admin_get_exercises(db: Session = Depends(get_db)):
    """Lấy danh sách tất cả các bài tập."""
    exercises = db.query(Exercise).all()
    # Chuyển đổi ID dạng UUID sang string
    for ex in exercises:
        ex.id = str(ex.id)
    return exercises


@router.post("/exercises", response_model=ExerciseAdminResponse)
async def admin_create_exercise(request: ExerciseCreate, db: Session = Depends(get_db)):
    """Tạo mới một bài tập tương tác."""
    # Kiểm tra lesson_id tồn tại
    lesson = db.query(Lesson).filter(Lesson.id == request.lesson_id).first()
    if not lesson:
        raise HTTPException(status_code=404, detail="Bài học (lesson_id) không tồn tại.")

    # Validate type
    if request.question_type not in ['multiple_choice', 'drag_drop', 'fill_blank']:
        raise HTTPException(status_code=400, detail="Loại câu hỏi không hợp lệ.")

    db_exercise = Exercise(
        lesson_id=request.lesson_id,
        question_text=request.question_text,
        question_type=request.question_type,
        options=request.options,
        correct_answer=request.correct_answer,
        explanation=request.explanation,
        hint=request.hint,
        points_reward=request.points_reward
    )
    db.add(db_exercise)
    db.commit()
    db.refresh(db_exercise)
    db_exercise.id = str(db_exercise.id)
    return db_exercise


@router.put("/exercises/{exercise_id}", response_model=ExerciseAdminResponse)
async def admin_update_exercise(exercise_id: str, request: ExerciseUpdate, db: Session = Depends(get_db)):
    """Cập nhật thông tin bài tập."""
    try:
        ex_uuid = uuid.UUID(exercise_id)
    except ValueError:
        raise HTTPException(status_code=400, detail="Định dạng ID câu hỏi không hợp lệ.")

    db_ex = db.query(Exercise).filter(Exercise.id == ex_uuid).first()
    if not db_ex:
        raise HTTPException(status_code=404, detail="Không tìm thấy bài tập.")

    if request.lesson_id is not None:
        lesson = db.query(Lesson).filter(Lesson.id == request.lesson_id).first()
        if not lesson:
            raise HTTPException(status_code=404, detail="Bài học mới không tồn tại.")
        db_ex.lesson_id = request.lesson_id

    if request.question_text is not None:
        db_ex.question_text = request.question_text
    if request.question_type is not None:
        if request.question_type not in ['multiple_choice', 'drag_drop', 'fill_blank']:
            raise HTTPException(status_code=400, detail="Loại câu hỏi không hợp lệ.")
        db_ex.question_type = request.question_type
    if request.options is not None:
        db_ex.options = request.options
    if request.correct_answer is not None:
        db_ex.correct_answer = request.correct_answer
    if request.explanation is not None:
        db_ex.explanation = request.explanation
    if request.hint is not None:
        db_ex.hint = request.hint
    if request.points_reward is not None:
        db_ex.points_reward = request.points_reward

    db.commit()
    db.refresh(db_ex)
    db_ex.id = str(db_ex.id)
    return db_ex


@router.delete("/exercises/{exercise_id}")
async def admin_delete_exercise(exercise_id: str, db: Session = Depends(get_db)):
    """Xóa bài tập."""
    try:
        ex_uuid = uuid.UUID(exercise_id)
    except ValueError:
        raise HTTPException(status_code=400, detail="Định dạng ID câu hỏi không hợp lệ.")

    db_ex = db.query(Exercise).filter(Exercise.id == ex_uuid).first()
    if not db_ex:
        raise HTTPException(status_code=404, detail="Không tìm thấy bài tập.")

    db.delete(db_ex)
    db.commit()
    return {"message": "Xóa bài tập thành công."}
