"""
routers/auth.py - API Xác thực người dùng (Authentication)

Cung cấp các endpoint đăng ký và đăng nhập:
1. POST /api/auth/register    - Đăng ký tài khoản học sinh mới bằng tên đăng nhập và mật khẩu
2. POST /api/auth/login       - Đăng nhập bằng tên đăng nhập và mật khẩu
3. POST /api/auth/qr-login    - Đăng nhập nhanh bằng mã QR
4. GET  /api/auth/users       - Danh sách tất cả học sinh (phát triển)
"""

import hashlib
import os
import uuid
from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel, Field
from typing import Optional
from sqlalchemy.orm import Session
from sqlalchemy import func
from app.database import get_db
from app.models.user import User

# Khởi tạo router với prefix và tag
router = APIRouter()


# === HELPER FUNCTIONS CHO MẬT KHẨU (PBKDF2 SHA-256) ===

def hash_password(password: str) -> str:
    """Băm mật khẩu sử dụng PBKDF2 SHA-256 kèm muối ngẫu nhiên."""
    salt = os.urandom(16)
    db_password = hashlib.pbkdf2_hmac(
        'sha256',
        password.encode('utf-8'),
        salt,
        100000
    )
    return salt.hex() + ":" + db_password.hex()

def verify_password(plain_password: str, hashed_password: str) -> bool:
    """Kiểm tra mật khẩu nhập vào khớp với mật khẩu băm trong database."""
    if not hashed_password or ":" not in hashed_password:
        return False
    try:
        salt_hex, hash_hex = hashed_password.split(":")
        salt = bytes.fromhex(salt_hex)
        db_password = hashlib.pbkdf2_hmac(
            'sha256',
            plain_password.encode('utf-8'),
            salt,
            100000
        )
        return db_password.hex() == hash_hex
    except Exception:
        return False


# === PYDANTIC SCHEMAS ===

class LoginRequest(BaseModel):
    """Schema request đăng nhập."""
    username: str = Field(..., min_length=1, description="Tên đăng nhập")
    password: Optional[str] = Field(None, description="Mật khẩu (nếu có)")


class RegisterRequest(BaseModel):
    """Schema request đăng ký tài khoản mới."""
    username: str = Field(..., min_length=3, max_length=50, description="Tên đăng nhập")
    password: str = Field(..., min_length=6, max_length=50, description="Mật khẩu")
    display_name: str = Field(..., min_length=2, max_length=50, description="Tên hiển thị của bé")
    avatar_url: Optional[str] = Field(None, description="Đường dẫn ảnh đại diện")


class QRLoginRequest(BaseModel):
    """Schema request đăng nhập bằng mã QR."""
    qr_token: str = Field(..., min_length=1, description="Mã token từ QR code")


class LoginResponse(BaseModel):
    """Schema response sau khi xác thực thành công."""
    id: str
    username: str
    display_name: Optional[str]
    avatar_url: Optional[str]
    points: int
    message: str


# === ENDPOINTS ===

@router.post("/register", response_model=LoginResponse)
async def register(request: RegisterRequest, db: Session = Depends(get_db)):
    """
    Đăng ký tài khoản học sinh mới.
    
    - Kiểm tra tính trùng lặp của username
    - Băm mật khẩu bằng PBKDF2
    - Tạo mã QR đăng nhập nhanh độc nhất (qr_token)
    """
    # 1. Kiểm tra sự trùng lặp (không phân biệt hoa thường)
    existing_user = db.query(User).filter(func.lower(User.username) == func.lower(request.username)).first()
    if existing_user:
        raise HTTPException(
            status_code=400,
            detail="Tên đăng nhập đã tồn tại. Bé hãy chọn tên khác nhé!",
        )

    # 2. Tạo mã qr_token ngẫu nhiên
    random_suffix = uuid.uuid4().hex[:4].upper()
    qr_token = f"TOAN5-{request.username.strip().upper()}-{random_suffix}"

    # 3. Băm mật khẩu
    hashed_pwd = hash_password(request.password)

    # 4. Tạo tài khoản
    new_user = User(
        username=request.username.strip(),
        display_name=request.display_name.strip(),
        hashed_password=hashed_pwd,
        avatar_url=request.avatar_url,
        qr_token=qr_token,
        points=0
    )

    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    return LoginResponse(
        id=str(new_user.id),
        username=new_user.username,
        display_name=new_user.display_name,
        avatar_url=new_user.avatar_url,
        points=new_user.points,
        message=f"Đăng ký thành công! Chào mừng {new_user.display_name} đến với lớp học toán! 🎉",
    )


@router.post("/login", response_model=LoginResponse)
async def login(request: LoginRequest, db: Session = Depends(get_db)):
    """
    Đăng nhập bằng tên đăng nhập và mật khẩu.
    
    - Tìm tài khoản theo username
    - Kiểm tra mật khẩu (nếu tài khoản có thiết lập mật khẩu)
    """
    user = db.query(User).filter(func.lower(User.username) == func.lower(request.username)).first()

    if not user:
        raise HTTPException(
            status_code=404,
            detail="Không tìm thấy tài khoản. Vui lòng kiểm tra lại tên đăng nhập.",
        )

    # Kiểm tra mật khẩu nếu tài khoản có mật khẩu
    if user.hashed_password:
        if not request.password:
            raise HTTPException(
                status_code=400,
                detail="Tài khoản này yêu cầu mật khẩu để đăng nhập.",
            )
        if not verify_password(request.password, user.hashed_password):
            raise HTTPException(
                status_code=401,
                detail="Mật khẩu không chính xác. Bé hãy nhập lại nhé!",
            )

    return LoginResponse(
        id=str(user.id),
        username=user.username,
        display_name=user.display_name,
        avatar_url=user.avatar_url,
        points=user.points,
        message=f"Chào mừng {user.display_name}! 🎉",
    )


@router.post("/qr-login", response_model=LoginResponse)
async def login_with_qr(request: QRLoginRequest, db: Session = Depends(get_db)):
    """
    Đăng nhập bằng mã QR nhanh.
    """
    token = request.qr_token.strip().upper()
    user = db.query(User).filter(User.qr_token == token).first()

    if not user:
        raise HTTPException(
            status_code=401,
            detail="Mã QR không hợp lệ. Vui lòng thử lại.",
        )

    return LoginResponse(
        id=str(user.id),
        username=user.username,
        display_name=user.display_name,
        avatar_url=user.avatar_url,
        points=user.points,
        message=f"Xác thực QR thành công! Chào {user.display_name}! 🎉",
    )


@router.get("/users")
async def get_all_users(db: Session = Depends(get_db)):
    """
    Lấy danh sách tất cả user phục vụ cho development.
    """
    users = db.query(User).all()
    return [
        {
            "id": str(u.id),
            "username": u.username,
            "display_name": u.display_name,
            "points": u.points,
            "qr_token": u.qr_token,
            "has_password": u.hashed_password is not None
        }
        for u in users
    ]
