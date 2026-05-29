-- ============================================================
-- schema.sql - Database Schema cho Hệ thống E-Learning Toán Lớp 5
-- ============================================================
-- SGK: Kết nối tri thức với cuộc sống
-- Database: Supabase (PostgreSQL)
-- 
-- HƯỚNG DẪN SỬ DỤNG:
-- 1. Mở Supabase Dashboard → SQL Editor
-- 2. Copy toàn bộ nội dung file này
-- 3. Nhấn "Run" để tạo tất cả bảng
-- ============================================================


-- ============================================================
-- BẢNG 1: users - Thông tin học sinh
-- ============================================================
-- Mỗi học sinh có mã QR riêng để đăng nhập nhanh (không cần nhớ mật khẩu)
-- Điểm tích lũy (points) được cộng tự động khi hoàn thành bài tập
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    username VARCHAR(100) NOT NULL UNIQUE,
    display_name VARCHAR(100),
    avatar_url TEXT,
    qr_token VARCHAR(255) UNIQUE,           -- Mã token cho đăng nhập QR
    points INTEGER DEFAULT 0,               -- Tổng điểm tích lũy (Gamification)
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Index tăng tốc tra cứu đăng nhập bằng QR
CREATE INDEX IF NOT EXISTS idx_users_qr_token ON users(qr_token);


-- ============================================================
-- BẢNG 2: topics - Chủ đề học tập (theo mục lục SGK)
-- ============================================================
-- Các chủ đề chính trong SGK Toán 5 Tập 1 (Kết nối tri thức):
-- 1. Ôn tập và bổ sung
-- 2. Số thập phân
-- 3. Hình học và Đo lường
-- 4. Một số yếu tố thống kê và xác suất
CREATE TABLE IF NOT EXISTS topics (
    id SERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    order_index INTEGER NOT NULL,           -- Thứ tự hiển thị theo đúng SGK
    slug VARCHAR(100) NOT NULL UNIQUE       -- URL-friendly (VD: "hinh-hoc-do-luong")
);


-- ============================================================
-- BẢNG 3: lessons - Bài học chi tiết
-- ============================================================
-- Nội dung được lưu dạng JSONB để linh hoạt chứa slides, LaTeX, hình ảnh
-- Cấu trúc content (JSONB):
-- {
--   "slides": [
--     {
--       "title": "Khám phá",
--       "content": "Tam giác có 3 cạnh, 3 đỉnh, 3 góc.",
--       "latex": "S = \\frac{a \\times h}{2}",
--       "image_url": "/images/tam-giac.png"
--     }
--   ]
-- }
CREATE TABLE IF NOT EXISTS lessons (
    id SERIAL PRIMARY KEY,
    topic_id INTEGER NOT NULL REFERENCES topics(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    content JSONB NOT NULL,                 -- Nội dung bài học (slides, LaTeX, hình vẽ)
    order_index INTEGER NOT NULL,           -- Thứ tự bài trong chủ đề
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Index tăng tốc truy vấn bài học theo chủ đề
CREATE INDEX IF NOT EXISTS idx_lessons_topic_id ON lessons(topic_id);


-- ============================================================
-- BẢNG 4: exercises - Bài tập tương tác
-- ============================================================
-- Hỗ trợ 3 loại câu hỏi:
-- 1. 'multiple_choice' - Trắc nghiệm (chọn A/B/C/D)
-- 2. 'drag_drop'       - Kéo thả vào vị trí đúng
-- 3. 'fill_blank'      - Điền kết quả tính toán
--
-- Ví dụ options cho multiple_choice:
-- [
--   {"id": "A", "text": "12 cm²"},
--   {"id": "B", "text": "24 cm²"},
--   {"id": "C", "text": "6 cm²"},
--   {"id": "D", "text": "48 cm²"}
-- ]
--
-- Ví dụ correct_answer:
-- {"answer": "B"}  (trắc nghiệm)
-- {"answer": "24", "unit": "cm²"}  (điền kết quả)
CREATE TABLE IF NOT EXISTS exercises (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    lesson_id INTEGER NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
    question_text TEXT NOT NULL,             -- Nội dung câu hỏi (hỗ trợ LaTeX)
    question_type VARCHAR(50) NOT NULL       -- 'multiple_choice' | 'drag_drop' | 'fill_blank'
        CHECK (question_type IN ('multiple_choice', 'drag_drop', 'fill_blank')),
    options JSONB,                           -- Các lựa chọn (null nếu là fill_blank)
    correct_answer JSONB NOT NULL,           -- Đáp án đúng
    explanation TEXT,                        -- Lời giải chi tiết (LaTeX)
    hint TEXT,                               -- Gợi ý khi làm sai
    points_reward INTEGER DEFAULT 10,        -- Điểm thưởng khi đúng
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Index tăng tốc truy vấn bài tập theo bài học
CREATE INDEX IF NOT EXISTS idx_exercises_lesson_id ON exercises(lesson_id);


-- ============================================================
-- BẢNG 5: user_progress - Tiến trình học tập
-- ============================================================
-- Theo dõi trạng thái và điểm số của mỗi học sinh cho từng bài học
-- Ràng buộc UNIQUE đảm bảo 1 học sinh chỉ có 1 bản ghi/bài học
CREATE TABLE IF NOT EXISTS user_progress (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    lesson_id INTEGER NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
    status VARCHAR(50) DEFAULT 'in_progress'
        CHECK (status IN ('in_progress', 'completed')),
    score INTEGER DEFAULT 0,                 -- Điểm đạt được trong bài
    completed_at TIMESTAMP WITH TIME ZONE,   -- Thời điểm hoàn thành (null nếu chưa)
    last_studied_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    
    -- Mỗi học sinh chỉ có 1 bản ghi tiến trình cho 1 bài học
    CONSTRAINT unique_user_lesson UNIQUE (user_id, lesson_id)
);

-- Index tăng tốc truy vấn tiến trình theo học sinh
CREATE INDEX IF NOT EXISTS idx_progress_user_id ON user_progress(user_id);


-- ============================================================
-- BẢNG 6: user_badges - Huy hiệu (Gamification)
-- ============================================================
-- Huy hiệu được trao khi đạt thành tích đặc biệt, ví dụ:
-- "Thợ Săn Hình Học"    - Hoàn thành tất cả bài hình học
-- "Vua Số Thập Phân"    - Đạt điểm tuyệt đối phần số thập phân
-- "Siêu Sao Toán Học"   - Tích lũy 1000 điểm
-- "Chăm Chỉ Mỗi Ngày"  - Học liên tục 7 ngày
CREATE TABLE IF NOT EXISTS user_badges (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    badge_name VARCHAR(100) NOT NULL,
    badge_description TEXT,
    icon_url TEXT,
    earned_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Index tăng tốc truy vấn huy hiệu theo học sinh
CREATE INDEX IF NOT EXISTS idx_badges_user_id ON user_badges(user_id);


-- ============================================================
-- DỮ LIỆU MẪU: Tạo sẵn các chủ đề theo SGK Toán 5 Tập 1
-- ============================================================
INSERT INTO topics (title, description, order_index, slug) VALUES
    ('Ôn tập và bổ sung', 'Ôn lại kiến thức lớp 4, bổ sung phân số, tỉ số', 1, 'on-tap-va-bo-sung'),
    ('Số thập phân', 'Khái niệm, so sánh, cộng trừ nhân chia số thập phân', 2, 'so-thap-phan'),
    ('Hình học và Đo lường', 'Hình tam giác, hình thang, hình tròn, hình hộp chữ nhật', 3, 'hinh-hoc-va-do-luong'),
    ('Một số yếu tố Thống kê và Xác suất', 'Biểu đồ, xác suất thực nghiệm', 4, 'thong-ke-va-xac-suat')
ON CONFLICT (slug) DO NOTHING;


-- ============================================================
-- HOÀN THÀNH! Kiểm tra bằng cách chạy:
-- SELECT table_name FROM information_schema.tables WHERE table_schema = 'public';
-- ============================================================
