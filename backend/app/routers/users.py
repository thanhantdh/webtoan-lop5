"""
routers/users.py - API Quản lý thông tin người dùng

Cung cấp các endpoint:
1. GET /api/users/{user_id}/dashboard - Lấy thống kê Dashboard
2. GET /api/users/{user_id}/badges    - Lấy danh sách huy hiệu
"""

from fastapi import APIRouter, HTTPException, Depends
from typing import List, Dict, Any
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.user import User, UserBadge
from app.models.lesson import Lesson
from app.models.progress import UserProgress

router = APIRouter()


# === ENDPOINTS ===

@router.get("/{user_id}/dashboard")
async def get_dashboard_stats(user_id: str, db: Session = Depends(get_db)):
    """
    Lấy thống kê Dashboard cho một học sinh.
    
    Trả về: tổng điểm, số bài đã học, số huy hiệu, phần trăm tiến độ.
    """
    # Lấy thông tin user
    try:
        import uuid
        user_uuid = uuid.UUID(user_id)
    except ValueError:
        raise HTTPException(status_code=400, detail="Định dạng User ID không hợp lệ.")

    user = db.query(User).filter(User.id == user_uuid).first()
    if not user:
        raise HTTPException(status_code=404, detail="Không tìm thấy học sinh.")

    # Đếm số bài học đã hoàn thành
    lessons_completed = db.query(UserProgress).filter(
        UserProgress.user_id == user_uuid,
        UserProgress.status == "completed"
    ).count()

    # Tổng số bài học trong giáo trình
    total_lessons = db.query(Lesson).count()
    if total_lessons == 0:
        total_lessons = 25  # Dự phòng nếu giáo trình chưa có bài học

    # Số lượng huy hiệu đã đạt
    badges_count = db.query(UserBadge).filter(UserBadge.user_id == user_uuid).count()

    # Tính phần trăm tiến độ
    progress_percentage = int((lessons_completed / total_lessons) * 100) if total_lessons > 0 else 0

    return {
        "total_points": user.points,
        "lessons_completed": lessons_completed,
        "total_lessons": total_lessons,
        "badges_count": badges_count,
        "progress_percentage": progress_percentage,
    }


@router.get("/{user_id}/badges")
async def get_user_badges(user_id: str, db: Session = Depends(get_db)):
    """
    Lấy danh sách huy hiệu đã đạt được của một học sinh.
    
    Trả về: mảng các huy hiệu với tên, mô tả, icon và thời gian đạt được.
    """
    try:
        import uuid
        user_uuid = uuid.UUID(user_id)
    except ValueError:
        raise HTTPException(status_code=400, detail="Định dạng User ID không hợp lệ.")

    badges = db.query(UserBadge).filter(UserBadge.user_id == user_uuid).all()
    
    return [
        {
            "id": str(badge.id),
            "badge_name": badge.badge_name,
            "badge_description": badge.badge_description,
            "icon_url": badge.icon_url,
            "earned_at": badge.earned_at.isoformat() if badge.earned_at else None,
        }
        for badge in badges
    ]

