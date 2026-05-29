"""
models/lesson.py - ORM Model cho bảng topics, lessons và exercises

Định nghĩa cấu trúc các bảng liên quan đến nội dung học tập:
- topics: Chủ đề (theo mục lục SGK Toán 5)
- lessons: Bài học chi tiết trong mỗi chủ đề
- exercises: Bài tập tương tác (trắc nghiệm, kéo thả, điền kết quả)
"""

import uuid
from sqlalchemy import Column, String, Integer, Text, DateTime, ForeignKey, Uuid, JSON
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.database import Base


class Topic(Base):
    """
    Bảng topics - Chủ đề học tập theo mục lục SGK.
    
    Ví dụ các chủ đề:
    - "Ôn tập và bổ sung" (Chương 1)
    - "Số thập phân" (Chương 2)
    - "Hình học và Đo lường" (Chương 3)
    """
    __tablename__ = "topics"

    id = Column(Integer, primary_key=True, autoincrement=True)
    
    # Tên chủ đề (VD: "Hình học và Đo lường")
    title = Column(String(255), nullable=False)
    
    # Mô tả ngắn về chủ đề
    description = Column(Text)
    
    # Thứ tự hiển thị (dùng để sắp xếp theo đúng mục lục SGK)
    order_index = Column(Integer, nullable=False)
    
    # Slug URL-friendly (VD: "hinh-hoc-va-do-luong")
    slug = Column(String(100), unique=True, nullable=False)

    # === Quan hệ: Một chủ đề có nhiều bài học ===
    lessons = relationship("Lesson", back_populates="topic", cascade="all, delete-orphan")


class Lesson(Base):
    """
    Bảng lessons - Bài học chi tiết.
    
    Mỗi bài học chứa nội dung kiến thức (content) dưới dạng JSONB,
    cho phép lưu trữ linh hoạt các slide thuyết trình, công thức LaTeX,
    hình ảnh minh họa và các bước giải.
    
    Ví dụ: "Bài 25: Hình tam giác. Diện tích hình tam giác"
    """
    __tablename__ = "lessons"

    id = Column(Integer, primary_key=True, autoincrement=True)
    
    # ID chủ đề chứa bài học này
    topic_id = Column(Integer, ForeignKey("topics.id", ondelete="CASCADE"), nullable=False)
    
    # Tiêu đề bài học
    title = Column(String(255), nullable=False)
    
    # Nội dung bài học dạng JSON (slides, công thức, hình ảnh)
    # Cấu trúc: {"slides": [{"title": "...", "content": "...", "latex": "...", "image_url": "..."}]}
    content = Column(JSON, nullable=False)
    
    # Thứ tự bài trong chủ đề
    order_index = Column(Integer, nullable=False)
    
    # Thời điểm tạo bài học
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    # === Quan hệ ===
    topic = relationship("Topic", back_populates="lessons")
    exercises = relationship("Exercise", back_populates="lesson", cascade="all, delete-orphan")
    progress = relationship("UserProgress", back_populates="lesson", cascade="all, delete-orphan")


class Exercise(Base):
    """
    Bảng exercises - Bài tập tương tác.
    
    Hỗ trợ 3 loại câu hỏi:
    1. 'multiple_choice' - Trắc nghiệm chọn đáp án
    2. 'drag_drop' - Kéo thả vào vị trí đúng
    3. 'fill_blank' - Điền kết quả tính toán
    
    Mỗi bài tập có gợi ý (hint) và lời giải chi tiết (explanation)
    để giúp học sinh tự sửa sai.
    """
    __tablename__ = "exercises"

    id = Column(Uuid, primary_key=True, default=uuid.uuid4)
    
    # ID bài học chứa bài tập này
    lesson_id = Column(Integer, ForeignKey("lessons.id", ondelete="CASCADE"), nullable=False)
    
    # Nội dung câu hỏi (có thể chứa LaTeX)
    question_text = Column(Text, nullable=False)
    
    # Loại câu hỏi: 'multiple_choice' | 'drag_drop' | 'fill_blank'
    question_type = Column(String(50), nullable=False)
    
    # Các lựa chọn/vị trí (JSON) - Tùy loại câu hỏi
    # multiple_choice: [{"id": "A", "text": "12 cm²"}, {"id": "B", "text": "24 cm²"}]
    # drag_drop: {"items": [...], "targets": [...]}
    # fill_blank: null (học sinh tự nhập)
    options = Column(JSON)
    
    # Đáp án đúng (JSON) - Dùng để chấm điểm
    # multiple_choice: {"answer": "A"}
    # drag_drop: {"positions": {"item1": "target2", ...}}
    # fill_blank: {"answer": "24", "unit": "cm²"}
    correct_answer = Column(JSON, nullable=False)
    
    # Lời giải chi tiết (có thể chứa LaTeX)
    explanation = Column(Text)
    
    # Gợi ý khi học sinh làm sai
    hint = Column(Text)
    
    # Số điểm thưởng khi trả lời đúng
    points_reward = Column(Integer, default=10)
    
    # Thời điểm tạo bài tập
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    # === Quan hệ ngược ===
    lesson = relationship("Lesson", back_populates="exercises")
