-- ============================================================
-- seed.sql - Chèn Dữ liệu Bài học và Bài tập Mẫu thực tế
-- ============================================================
-- Cơ sở dữ liệu: Supabase PostgreSQL
-- Chạy script này TRONG SQL Editor sau khi đã chạy schema.sql
-- ============================================================

-- 1. Đảm bảo chủ đề 'Hình học và Đo lường' đã tồn tại (id = 3)
INSERT INTO topics (id, title, description, order_index, slug)
VALUES (3, 'Hình học và Đo lường', 'Hình tam giác, diện tích tam giác, hình thang, diện tích hình thang, hình tròn.', 3, 'hinh-hoc-va-do-luong')
ON CONFLICT (slug) DO NOTHING;


-- 2. Chèn Bài học số 25: Hình tam giác. Diện tích hình tam giác
-- (Cấu trúc slides nội dung thuyết học dạng JSONB tương thích với Frontend)
INSERT INTO lessons (id, topic_id, title, content, order_index)
VALUES (
    25,
    3,
    'Bài 25: Hình tam giác. Diện tích hình tam giác',
    '{
        "slides": [
            {
                "title": "1. Khám phá Hình Tam Giác",
                "content": "Chào mừng các em! Hình tam giác là một hình có 3 cạnh, 3 đỉnh và 3 góc. Em hãy nhấp vào các nút bên dưới để làm quen với 3 loại hình tam giác thường gặp nhé!",
                "latex": null,
                "image_url": null,
                "visual_type": "geometry_types"
            },
            {
                "title": "2. Đáy và Chiều Cao",
                "content": "Trong một hình tam giác, khi ta chọn một cạnh làm đáy, thì đoạn thẳng vuông góc kẻ từ đỉnh đối diện xuống đáy đó được gọi là đường cao. Độ dài của đường cao gọi là chiều cao.\n\nNhấp chọn các đỉnh khác nhau của tam giác để xem đường cao tương ứng hạ xuống đáy nhé!",
                "latex": null,
                "image_url": null,
                "visual_type": "height_explore"
            },
            {
                "title": "3. Cắt Ghép Hình Sáng Tạo",
                "content": "Làm thế nào để tính diện tích hình tam giác? Hãy cùng cắt và ghép hình nhé!\nTa lấy 2 hình tam giác bằng nhau. Cắt 1 hình dọc theo đường cao thành 2 mảnh rồi ghép chúng vào hình tam giác còn lại. Ta sẽ nhận được một hình chữ nhật rất quen thuộc đấy!",
                "latex": null,
                "image_url": null,
                "visual_type": "cut_and_merge"
            },
            {
                "title": "4. Công Thức Tính Diện Tích",
                "content": "Từ việc cắt ghép, diện tích hình chữ nhật là a x h. Vì hình chữ nhật được ghép từ 2 hình tam giác bằng nhau, nên diện tích hình tam giác bằng một nửa diện tích hình chữ nhật đó!\n\n**Quy tắc:** Muốn tính diện tích hình tam giác ta lấy độ dài đáy nhân với chiều cao (cùng một đơn vị đo) rồi chia cho 2.",
                "latex": "S = \\frac{a \\times h}{2}",
                "image_url": null,
                "visual_type": "formula"
            }
        ]
    }'::jsonb,
    1
)
ON CONFLICT (id) DO UPDATE 
SET content = EXCLUDED.content, title = EXCLUDED.title;


-- 3. Chèn 3 bài tập tương tác của Bài 25
-- (Dùng UUID tự tạo cố định để không bị trùng lặp khi chạy lại nhiều lần)

-- CÂU 1: Trắc nghiệm (UUID: 'de305d54-75b4-431b-adb2-eb6b9e546001')
INSERT INTO exercises (id, lesson_id, question_text, question_type, options, correct_answer, explanation, hint, points_reward)
VALUES (
    'de305d54-75b4-431b-adb2-eb6b9e546001',
    25,
    'Cho hình tam giác có độ dài đáy là $8\text{ cm}$ và chiều cao tương ứng là $5\text{ cm}$. Diện tích của hình tam giác đó là bao nhiêu?',
    'multiple_choice',
    '[
        {"id": "A", "text": "40 cm²"},
        {"id": "B", "text": "20 cm"},
        {"id": "C", "text": "20 cm²"},
        {"id": "D", "text": "10 cm²"}
    ]'::jsonb,
    '{"answer": "C"}'::jsonb,
    'Diện tích hình tam giác được tính theo công thức: $S = \frac{a \times h}{2}$ với đáy $a = 8\text{ cm}$ và chiều cao $h = 5\text{ cm}$.\n\nTa có:\n$S = \frac{8 \times 5}{2} = 20\text{ (cm}^2\text{)}$.\n\nLưu ý: Đơn vị đo diện tích phải là xăng-ti-mét vuông ($\text{cm}^2$). Phương án B sai đơn vị đo.',
    'Bé hãy nhớ công thức tính diện tích hình tam giác: Đáy nhân chiều cao rồi chia cho 2. Và chú ý kĩ đơn vị đo diện tích nhé!',
    10
)
ON CONFLICT (id) DO NOTHING;


-- CÂU 2: Điền số vào ô trống (UUID: 'de305d54-75b4-431b-adb2-eb6b9e546002')
INSERT INTO exercises (id, lesson_id, question_text, question_type, options, correct_answer, explanation, hint, points_reward)
VALUES (
    'de305d54-75b4-431b-adb2-eb6b9e546002',
    25,
    'Tính diện tích hình tam giác vuông có độ dài hai cạnh góc vuông lần lượt là $6\text{ dm}$ và $4\text{ dm}$. (Bé chỉ cần điền số kết quả vào ô trống nhé)',
    'fill_blank',
    '{"unit": "dm²"}'::jsonb,
    '{"answer": "12"}'::jsonb,
    'Trong tam giác vuông, hai cạnh góc vuông đóng vai trò là cạnh đáy và chiều cao tương ứng của nhau.\n\nDiện tích hình tam giác vuông đó là:\n$S = \frac{6 \times 4}{2} = 12\text{ (dm}^2\text{)}$.\n\nĐáp số: 12 dm².',
    'Trong tam giác vuông, hai cạnh góc vuông chính là đáy và chiều cao. Bé áp dụng công thức đáy nhân chiều cao chia 2 nhé!',
    15
)
ON CONFLICT (id) DO NOTHING;


-- CÂU 3: Chọn nối ghép đôi (UUID: 'de305d54-75b4-431b-adb2-eb6b9e546003')
INSERT INTO exercises (id, lesson_id, question_text, question_type, options, correct_answer, explanation, hint, points_reward)
VALUES (
    'de305d54-75b4-431b-adb2-eb6b9e546003',
    25,
    'Bé hãy nối (ghép cặp) các hình tam giác ở cột bên trái với diện tích tương ứng của chúng ở cột bên phải nhé:',
    'drag_drop',
    '{
        "items": [
            {"id": "item1", "text": "Tam giác có đáy 10 cm, cao 6 cm"},
            {"id": "item2", "text": "Tam giác có đáy 4 cm, cao 9 cm"},
            {"id": "item3", "text": "Tam giác có đáy 8 cm, cao 7 cm"}
        ],
        "targets": [
            {"id": "target1", "label": "30 cm²"},
            {"id": "target2", "label": "18 cm²"},
            {"id": "target3", "label": "28 cm²"}
        ]
    }'::jsonb,
    '{
        "positions": {
            "item1": "target1",
            "item2": "target2",
            "item3": "target3"
        }
    }'::jsonb,
    'Tính diện tích từng hình tam giác:\n1. Tam giác 1: $S = \frac{10 \times 6}{2} = 30\text{ (cm}^2\text{)}$ -> Ghép với 30 cm².\n2. Tam giác 2: $S = \frac{4 \times 9}{2} = 18\text{ (cm}^2\text{)}$ -> Ghép với 18 cm².\n3. Tam giác 3: $S = \frac{8 \times 7}{2} = 28\text{ (cm}^2\text{)}$ -> Ghép với 28 cm².',
    'Bé hãy tính diện tích của từng hình tam giác một theo công thức $S = \frac{a \times h}{2}$ rồi nối với đáp án thích hợp.',
    20
)
ON CONFLICT (id) DO NOTHING;


-- 4. Chèn người dùng mẫu để test (beminh, behoa, beduc)
INSERT INTO users (id, username, display_name, avatar_url, qr_token, points)
VALUES 
    ('user-001', 'beminh', 'Bé Minh', null, 'TOAN5-MINH-2025', 450),
    ('user-002', 'behoa', 'Bé Hoa', null, 'TOAN5-HOA-2025', 320),
    ('user-003', 'beduc', 'Bé Đức', null, 'TOAN5-DUC-2025', 580)
ON CONFLICT (username) DO NOTHING;
