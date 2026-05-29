# Hướng dẫn Triển khai Hệ thống E-Learning Toán lớp 5 (Free Tier)

Hệ thống được thiết kế để triển khai hoàn toàn miễn phí trên:
1. **Database**: Supabase (PostgreSQL - Free Tier)
2. **Backend**: Render (Python FastAPI - Free Tier)
3. **Frontend**: Vercel (Next.js - Free Tier)

---

## Bước 1: Cấu hình Cơ sở dữ liệu (Supabase)

1. Truy cập [Supabase](https://supabase.com) và tạo một tài khoản miễn phí.
2. Tạo dự án mới (Project) với tên bất kỳ (VD: `webtoan5`). Chọn khu vực gần Việt Nam như **Singapore** để giảm tối đa độ trễ.
3. Chờ dự án khởi tạo hoàn tất (khoảng 1-2 phút).
4. Vào thanh menu bên trái, chọn **SQL Editor**.
5. Nhấp nút **New query**, sao chép toàn bộ nội dung file [backend/schema.sql](file:///c:/Users/45666665466646564666/Desktop/webtoan/backend/schema.sql) dán vào ô nhập liệu và click **Run** để khởi tạo cấu trúc bảng.
6. Tạo một query mới khác, sao chép toàn bộ nội dung file [backend/seed.sql](file:///c:/Users/45666665466646564666/Desktop/webtoan/backend/seed.sql) dán vào và click **Run** để nạp dữ liệu bài học mẫu và học sinh mẫu.
7. Vào **Project Settings** (icon răng cưa góc trái dưới) -> **Database**:
   - Sao chép **Connection string** ở định dạng `URI` (dạng `postgresql://postgres:[YOUR-PASSWORD]@db.[PROJECT-REF].supabase.co:5432/postgres`). Đây chính là giá trị của biến môi trường `DATABASE_URL`.
8. Vào **Project Settings** -> **API**:
   - Sao chép **Project URL** (đây là `SUPABASE_URL`).
   - Sao chép **Project API anon key** (đây là `SUPABASE_KEY`).

---

## Bước 2: Triển khai Backend API (Render)

Render hỗ trợ triển khai Blueprint tự động bằng file cấu hình `render.yaml` đã được thiết lập sẵn trong mã nguồn.

1. Đẩy toàn bộ dự án lên một repo cá nhân trên GitHub hoặc GitLab.
2. Truy cập [Render](https://render.com) và đăng nhập bằng tài khoản GitHub.
3. Trên dashboard Render, click **New** (nút màu tím) -> **Blueprint**.
4. Kết nối tài khoản Git của bạn và chọn repo chứa mã nguồn dự án.
5. Render sẽ tự động phát hiện file [backend/render.yaml](file:///c:/Users/45666665466646564666/Desktop/webtoan/backend/render.yaml) và điền các cấu hình cần thiết.
6. Điền mật khẩu/các biến môi trường bí mật trong phần **Environment Variables**:
   - `DATABASE_URL`: URI kết nối PostgreSQL của Supabase đã lấy ở Bước 1.
   - `SUPABASE_URL`: Project URL của Supabase.
   - `SUPABASE_KEY`: Anon key của Supabase.
7. Nhấn **Apply**. Dịch vụ web backend sẽ được khởi tạo và deploy tự động.
8. Sau khi deploy thành công, sao chép URL backend của bạn (dạng `https://toan5-backend.onrender.com`). Đây sẽ là `NEXT_PUBLIC_API_URL` cho Frontend.

---

## Bước 3: Triển khai Frontend (Vercel)

Vercel là nền tảng tối ưu nhất để triển khai Next.js miễn phí.

1. Truy cập [Vercel](https://vercel.com) và đăng nhập bằng tài khoản GitHub.
2. Click **Add New** -> **Project**.
3. Chọn repo chứa dự án của bạn từ danh sách kết nối.
4. Cấu hình Project:
   - **Root Directory**: Chọn thư mục `frontend` (Vercel sẽ tự động tìm Next.js app bên trong).
   - **Framework Preset**: Next.js.
5. Mở phần **Environment Variables** (Biến môi trường) và thêm:
   - `NEXT_PUBLIC_API_URL`: URL Backend API vừa copy trên Render ở Bước 2.
6. Click **Deploy**. Dự án Next.js của bạn sẽ được biên dịch và chạy trên CDN toàn cầu của Vercel.
7. Khi hoàn tất, Vercel sẽ cấp cho bạn một tên miền miễn phí (dạng `https://webtoan.vercel.app`).

---

## Bước 4: Kiểm tra và Vận hành

1. Truy cập tên miền Vercel của bạn.
2. Thử đăng nhập bằng mã QR hoặc nhập tên đăng nhập mẫu (Ví dụ: `beminh`).
3. Điểm số, huy hiệu, và tiến trình học tập của bé khi làm bài tập sẽ được lưu trữ đồng bộ và bảo mật trực tiếp trên Supabase PostgreSQL của bạn!
