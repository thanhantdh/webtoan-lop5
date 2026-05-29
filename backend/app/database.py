"""
database.py - Cấu hình kết nối Database (Supabase PostgreSQL)

Module này thiết lập:
- Kết nối SQLAlchemy tới Supabase PostgreSQL cho các truy vấn ORM
- Supabase Client cho các tính năng đặc biệt (Auth, Realtime, Storage)
- Session dependency injection cho FastAPI
"""

import os
from dotenv import load_dotenv
from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
from typing import Optional
from supabase import create_client, Client

# Tải biến môi trường từ file .env
load_dotenv()

# === CẤU HÌNH SQLALCHEMY (dùng cho ORM queries) ===

# Lấy URL kết nối PostgreSQL từ biến môi trường
# Format: postgresql://postgres:[PASSWORD]@db.[PROJECT_REF].supabase.co:5432/postgres
DATABASE_URL = os.getenv("DATABASE_URL", "")
if not DATABASE_URL:
    DATABASE_URL = "sqlite:///./webtoan.db"

# Tạo engine kết nối database
# - pool_pre_ping=True: kiểm tra kết nối trước mỗi truy vấn (tránh lỗi kết nối bị đứt)
# - pool_recycle=300: tái tạo kết nối sau 5 phút (phù hợp Free Tier Supabase)
connect_args = {}
if DATABASE_URL.startswith("sqlite"):
    connect_args = {"check_same_thread": False}

engine = create_engine(
    DATABASE_URL,
    pool_pre_ping=True,
    pool_recycle=300,
    connect_args=connect_args,
)

# Tạo session factory để quản lý các phiên làm việc với DB
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# Base class cho tất cả ORM model
Base = declarative_base()


# Khởi tạo Supabase client nếu có cấu hình (tránh crash khi chạy local)
SUPABASE_URL = os.getenv("SUPABASE_URL", "")
SUPABASE_KEY = os.getenv("SUPABASE_KEY", "")

supabase: Optional[Client] = None
if SUPABASE_URL and SUPABASE_KEY:
    try:
        supabase = create_client(SUPABASE_URL, SUPABASE_KEY)
    except Exception as e:
        print(f"Cảnh báo: Không thể khởi tạo Supabase client: {e}")


def get_db():
    """
    Dependency injection: Cung cấp session database cho mỗi request.
    
    Sử dụng trong FastAPI endpoint bằng cách khai báo:
        db: Session = Depends(get_db)
    
    Session sẽ tự động đóng sau khi request hoàn thành.
    """
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
