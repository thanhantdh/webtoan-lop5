"""
routers/exercises.py - API Quản lý và Chấm điểm Bài tập Tương tác

Cung cấp các endpoint:
1. GET /api/lessons/{lesson_id}/exercises - Lấy danh sách bài tập (không chứa đáp án)
2. POST /api/exercises/submit            - Chấm điểm bài tập, cập nhật điểm số người dùng
"""

from fastapi import APIRouter, HTTPException, Depends
from typing import List, Optional, Any, Dict
from pydantic import BaseModel
from sqlalchemy.orm import Session
from sqlalchemy import func
import uuid
from app.database import get_db
from app.models.user import User
from app.models.lesson import Exercise
from app.models.progress import UserProgress

router = APIRouter()

# === PYDANTIC SCHEMAS ===

class ExerciseResponse(BaseModel):
    id: str
    lesson_id: int
    question_text: str
    question_type: str      # 'multiple_choice' | 'drag_drop' | 'fill_blank'
    options: Optional[Any]
    hint: Optional[str]
    points_reward: int


class ExerciseSubmit(BaseModel):
    exercise_id: str
    user_id: str
    answer: Any


class ExerciseResultResponse(BaseModel):
    is_correct: bool
    correct_answer: Any
    explanation: Optional[str]
    hint: Optional[str]
    points_earned: int
    total_points: int


# === ENDPOINTS ===

@router.post("/submit", response_model=ExerciseResultResponse)
async def submit_exercise(request: ExerciseSubmit, db: Session = Depends(get_db)):
    """
    Nộp bài tập và chấm điểm.
    
    - Kiểm tra đáp án của học sinh
    - Nếu đúng: cộng điểm thưởng vào hồ sơ học sinh và cập nhật tiến trình bài học (UserProgress)
    - Trả về lời giải chi tiết và gợi ý
    """
    ex_id = request.exercise_id
    user_id = request.user_id
    user_answer = request.answer

    try:
        ex_uuid = uuid.UUID(ex_id)
        user_uuid = uuid.UUID(user_id)
    except ValueError:
        raise HTTPException(status_code=400, detail="Định dạng ID không hợp lệ.")

    # Tìm câu hỏi trong database
    exercise = db.query(Exercise).filter(Exercise.id == ex_uuid).first()
    if not exercise:
        raise HTTPException(status_code=404, detail="Không tìm thấy bài tập yêu cầu.")

    # Tìm thông tin user
    user = db.query(User).filter(User.id == user_uuid).first()
    if not user:
        raise HTTPException(status_code=404, detail="Không tìm thấy tài khoản học sinh.")

    is_correct = False
    correct_ans = exercise.correct_answer

    # Logic kiểm tra đáp án theo loại câu hỏi
    q_type = exercise.question_type
    if q_type == "multiple_choice":
        # Trắc nghiệm: So sánh chuỗi đáp án (A, B, C hoặc D)
        is_correct = str(user_answer).strip().upper() == str(correct_ans.get("answer", "")).strip().upper()
    elif q_type == "fill_blank":
        # Điền số: So sánh giá trị số sau khi chuẩn hóa khoảng trắng
        is_correct = str(user_answer).strip() == str(correct_ans.get("answer", "")).strip()
    elif q_type == "drag_drop":
        # Kéo thả/ghép nối: So sánh dict vị trí ghép nối
        # user_answer dạng {"item1": "target1", ...}
        correct_positions = correct_ans.get("positions", {})
        if isinstance(user_answer, dict):
            is_correct = all(
                str(user_answer.get(k)).strip() == str(v).strip()
                for k, v in correct_positions.items()
            )

    points_earned = 0
    total_user_points = user.points

    if is_correct:
        points_earned = exercise.points_reward
        total_user_points += points_earned
        
        # Cập nhật điểm của user
        user.points = total_user_points
        
        # Tính tổng điểm của các câu hỏi thuộc bài học này để cập nhật trạng thái hoàn thành
        total_exercises_points = db.query(func.sum(Exercise.points_reward)).filter(
            Exercise.lesson_id == exercise.lesson_id
        ).scalar() or 0

        # Cập nhật tiến trình học tập của user cho bài học này
        progress = db.query(UserProgress).filter(
            UserProgress.user_id == user_uuid,
            UserProgress.lesson_id == exercise.lesson_id
        ).first()

        if not progress:
            # Nếu chưa có bản ghi tiến trình, tạo mới
            status = "completed" if points_earned >= total_exercises_points else "in_progress"
            progress = UserProgress(
                user_id=user_uuid,
                lesson_id=exercise.lesson_id,
                status=status,
                score=points_earned,
                completed_at=func.now() if status == "completed" else None,
                last_studied_at=func.now()
            )
            db.add(progress)
        else:
            # Nếu đã có bản ghi tiến trình, cộng điểm và kiểm tra trạng thái hoàn thành
            was_completed = progress.status == "completed"
            
            # Chỉ cộng thêm điểm vào tiến trình nếu chưa hoàn thành bài này (tránh làm đi làm lại để farm điểm vô tận trên 1 bài)
            if not was_completed:
                progress.score += points_earned
                
            progress.last_studied_at = func.now()

            # Nếu điểm tiến trình đạt hoặc vượt tổng điểm các câu hỏi, đánh dấu hoàn thành bài học
            if progress.score >= total_exercises_points and not was_completed:
                progress.status = "completed"
                progress.completed_at = func.now()

        # Lưu thay đổi vào DB
        db.commit()

    return ExerciseResultResponse(
        is_correct=is_correct,
        correct_answer=correct_ans,
        explanation=exercise.explanation if is_correct else None,
        hint=exercise.hint,
        points_earned=points_earned,
        total_points=total_user_points
    )

