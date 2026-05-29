# Sử dụng Python base image phiên bản slim để tối ưu hóa tài nguyên
FROM python:3.10-slim

# Thiết lập thư mục làm việc trong container
WORKDIR /app

# Thiết lập các biến môi trường cho Python
# - PYTHONDONTWRITEBYTECODE: Tránh tạo file .pyc
# - PYTHONUNBUFFERED: Đảm bảo log được xuất ra console ngay lập tức
ENV PYTHONDONTWRITEBYTECODE 1
ENV PYTHONUNBUFFERED 1

# Cập nhật và cài đặt các dependencies hệ thống cơ bản nếu cần
RUN apt-get update && apt-get install -y --no-install-recommends \
    gcc \
    && rm -rf /var/lib/apt/lists/*

# Sao chép requirements.txt vào container
COPY requirements.txt .

# Cài đặt các thư viện Python
RUN pip install --no-cache-dir --upgrade -r requirements.txt

# Sao chép toàn bộ mã nguồn backend vào container
COPY . .

# Mặc định lắng nghe trên cổng 8000 (Render sẽ tự động ghi đè qua biến môi trường PORT)
EXPOSE 8000

# Khởi chạy server FastAPI bằng uvicorn
CMD ["sh", "-c", "uvicorn main:app --host 0.0.0.0 --port ${PORT:-8000}"]
