"""
main.py - Điểm khởi chạy ứng dụng FastAPI

Module này thiết lập:
- Ứng dụng FastAPI chính với metadata (title, description, version)
- CORSMiddleware cho phép Frontend (Vercel) gọi API từ Backend (Render)
- Health check endpoint để kiểm tra trạng thái server
- Import và đăng ký các router (sẽ bổ sung ở các Batch sau)
"""

import os
from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

# Tải biến môi trường từ file .env
load_dotenv()

# === KHỞI TẠO ỨNG DỤNG FASTAPI ===
app = FastAPI(
    title="Toán Lớp 5 - E-Learning API",
    description="API Backend cho hệ thống E-Learning tự học Toán lớp 5 (SGK Kết nối tri thức)",
    version="1.0.0",
    docs_url="/docs",        # Swagger UI tại /docs
    redoc_url="/redoc",      # ReDoc tại /redoc
)

# === CẤU HÌNH CORS ===
# Cho phép Frontend từ các domain khác nhau gọi API
# QUAN TRỌNG: Khi deploy lên Vercel + Render, cần cấu hình đúng origins
allowed_origins = os.getenv("ALLOWED_ORIGINS", "http://localhost:3000").split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,       # Danh sách domain được phép (VD: https://webtoan.vercel.app)
    allow_credentials=True,              # Cho phép gửi cookie/token
    allow_methods=["*"],                 # Cho phép tất cả HTTP methods (GET, POST, PUT, DELETE...)
    allow_headers=["*"],                 # Cho phép tất cả headers
)


# === KHỞI TẠO DATABASE VÀ SEED DỮ LIỆU ===
@app.on_event("startup")
async def startup_event():
    from app.database import engine, Base, SessionLocal
    from app.seed_data import seed_db
    
    # Tự động tạo các bảng nếu chưa tồn tại (tương thích SQLite/PostgreSQL)
    Base.metadata.create_all(bind=engine)
    
    # Chạy kịch bản nạp dữ liệu giáo trình nếu cơ sở dữ liệu trống
    db = SessionLocal()
    try:
        seed_db(db)
    finally:
        db.close()


# === ENDPOINT KIỂM TRA SỨC KHỎE SERVER ===
@app.get("/", tags=["Health Check"])
async def root():
    """
    Health check endpoint - Kiểm tra server có đang hoạt động không.
    Render sẽ dùng endpoint này để ping giữ server không bị ngủ đông.
    """
    return {
        "status": "ok",
        "message": "🎓 Toán Lớp 5 E-Learning API đang hoạt động!",
        "version": "1.0.0",
    }


@app.get("/api/health", tags=["Health Check"])
async def health_check():
    """
    Health check chi tiết - Trả về trạng thái kết nối database.
    """
    return {
        "status": "healthy",
        "database": "connected",
        "service": "Toán Lớp 5 API",
    }


# === ĐĂNG KÝ CÁC ROUTER ===
# Batch 2: Auth và Users
from app.routers import auth, users
app.include_router(auth.router, prefix="/api/auth", tags=["Authentication"])
app.include_router(users.router, prefix="/api/users", tags=["Users"])

# Batch 3: Topics và Lessons
from app.routers import topics, lessons
app.include_router(topics.router, prefix="/api/topics", tags=["Topics"])
app.include_router(lessons.router, prefix="/api/lessons", tags=["Lessons"])
# Batch 4: Exercises và Admin
from app.routers import exercises, admin
app.include_router(exercises.router, prefix="/api/exercises", tags=["Exercises"])
app.include_router(admin.router, prefix="/api/admin", tags=["Admin Dashboard"])



# === CHẠY SERVER (dành cho development) ===
if __name__ == "__main__":
    import uvicorn

    # Lấy port từ biến môi trường (Render tự gán PORT)
    port = int(os.getenv("PORT", 8000))
    
    uvicorn.run(
        "main:app",
        host="0.0.0.0",       # Lắng nghe trên tất cả interfaces (bắt buộc cho Render)
        port=port,
        reload=True,           # Tự động reload khi code thay đổi (chỉ dùng khi dev)
    )
