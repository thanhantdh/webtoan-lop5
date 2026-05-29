import uuid
from sqlalchemy.orm import Session
from app.models.user import User
from app.models.lesson import Topic, Lesson, Exercise
from app.routers.auth import hash_password

def seed_db(db: Session):
    # 1. Kiểm tra xem đã có dữ liệu chưa
    if db.query(Topic).first() is not None:
        print("Database already has data. Skipping seed.")
        return

    print("Starting database seed for Math Grade 5 KNTT...")

    # 2. Tạo các chủ đề (Topics)
    topic1 = Topic(
        id=1,
        title="Chủ đề 1: Ôn tập và Bổ sung",
        description="Ôn tập về phân số, các phép tính với phân số, giải toán về tỉ số.",
        order_index=1,
        slug="on-tap-va-bo-sung"
    )
    topic2 = Topic(
        id=2,
        title="Chủ đề 2: Số thập phân",
        description="Khái niệm số thập phân, hàng của số thập phân, viết và so sánh số thập phân.",
        order_index=2,
        slug="so-thap-phan"
    )
    topic3 = Topic(
        id=3,
        title="Chủ đề 3: Hình học và Đo lường",
        description="Hình tam giác, diện tích tam giác, hình thang, diện tích hình thang, hình tròn.",
        order_index=3,
        slug="hinh-hoc-va-do-luong"
    )
    topic4 = Topic(
        id=4,
        title="Chủ đề 4: Một số yếu tố Thống kê và Xác suất",
        description="Biểu đồ hình quạt tròn, số trung bình cộng, khả năng xảy ra của một sự kiện.",
        order_index=4,
        slug="thong-ke-va-xac-suat"
    )

    db.add_all([topic1, topic2, topic3, topic4])
    db.commit()

    # 3. Tạo các bài học (Lessons) và bài tập (Exercises)
    # --- CHỦ ĐỀ 1 ---
    # Bài 1: Ôn tập về phân số
    lesson1 = Lesson(
        id=1,
        topic_id=1,
        title="Bài 1: Ôn tập về phân số",
        order_index=1,
        content={
            "slides": [
                {
                    "title": "1. Khái niệm phân số",
                    "content": "Chào mừng các em! Phân số gồm có tử số và mẫu số. Tử số là số tự nhiên viết trên gạch ngang, chỉ số phần được lấy ra. Mẫu số là số tự nhiên khác 0 viết dưới gạch ngang, chỉ tổng số phần bằng nhau được chia đều.",
                    "latex": "\\frac{a}{b} \\quad (b \\neq 0)",
                    "visual_type": "text_only"
                },
                {
                    "title": "2. Tính chất cơ bản",
                    "content": "Nếu nhân hoặc chia cả tử số và mẫu số của một phân số với cùng một số tự nhiên khác 0 thì ta được một phân số mới bằng phân số đã cho.\n- Rút gọn phân số: Chia cả tử và mẫu cho ước chung.\n- Quy đồng mẫu số: Nhân tử và mẫu với thừa số thích hợp để đưa về mẫu số chung.",
                    "latex": "\\frac{a}{b} = \\frac{a \\times m}{b \\times m} \\quad \\text{và} \\quad \\frac{a}{b} = \\frac{a : n}{b : n}",
                    "visual_type": "text_only"
                }
            ]
        }
    )

    # Bài 2: Phân số thập phân
    lesson2 = Lesson(
        id=2,
        topic_id=1,
        title="Bài 2: Phân số thập phân",
        order_index=2,
        content={
            "slides": [
                {
                    "title": "1. Định nghĩa phân số thập phân",
                    "content": "Các phân số có mẫu số là 10, 100, 1000, ... được gọi là các phân số thập phân. Ví dụ: ba phần mười, bốn mươi lăm phần trăm,...",
                    "latex": "\\frac{3}{10}, \\quad \\frac{45}{100}, \\quad \\frac{125}{1000}",
                    "visual_type": "text_only"
                },
                {
                    "title": "2. Chuyển đổi sang phân số thập phân",
                    "content": "Một số phân số có thể viết thành phân số thập phân bằng cách nhân hoặc chia cả tử số và mẫu số cho cùng một số thích hợp để được mẫu số là 10, 100, 1000,... ",
                    "latex": "\\frac{3}{5} = \\frac{3 \\times 2}{5 \\times 2} = \\frac{6}{10}",
                    "visual_type": "text_only"
                }
            ]
        }
    )

    # --- CHỦ ĐỀ 2 ---
    # Bài 10: Khái niệm số thập phân
    lesson10 = Lesson(
        id=10,
        topic_id=2,
        title="Bài 10: Khái niệm số thập phân",
        order_index=1,
        content={
            "slides": [
                {
                    "title": "1. Khám phá số thập phân",
                    "content": "Một số thập phân gồm hai phần: phần nguyên và phần thập phân, được phân cách nhau bởi dấu phẩy. Các phần số thập phân có thể viết dưới dạng số thập phân.",
                    "latex": "\\frac{5}{10} = 0,5 \\quad \\text{và} \\quad \\frac{37}{100} = 0,37",
                    "visual_type": "text_only"
                },
                {
                    "title": "2. Cấu tạo hàng số thập phân",
                    "content": "Mỗi chữ số ở bên trái dấu phẩy thuộc về phần nguyên (đơn vị, chục, trăm,...). Mỗi chữ số ở bên phải thuộc về phần thập phân (hàng phần mười, hàng phần trăm, hàng phần nghìn,...).",
                    "latex": "12,34 = 1 \\text{ chục } + 2 \\text{ đơn vị } + 3 \\text{ phần mười } + 4 \\text{ phần trăm}",
                    "visual_type": "text_only"
                }
            ]
        }
    )

    # Bài 11: So sánh hai số thập phân
    lesson11 = Lesson(
        id=11,
        topic_id=2,
        title="Bài 11: So sánh hai số thập phân",
        order_index=2,
        content={
            "slides": [
                {
                    "title": "1. So sánh phần nguyên",
                    "content": "Trong hai số thập phân có phần nguyên khác nhau, số thập phân nào có phần nguyên lớn hơn thì số đó lớn hơn.",
                    "latex": "8,15 > 7,96 \\quad \\text{vì} \\quad 8 > 7",
                    "visual_type": "text_only"
                },
                {
                    "title": "2. So sánh phần thập phân",
                    "content": "Nếu phần nguyên của hai số đó bằng nhau, ta so sánh phần thập phân, lần lượt từ hàng phần mười, hàng phần trăm, hàng phần nghìn... cho đến khi xuất hiện cặp chữ số đầu tiên khác nhau. Chữ số nào lớn hơn thì số thập phân đó lớn hơn.",
                    "latex": "12,54 < 12,58 \\quad \\text{vì hàng phần trăm } 4 < 8",
                    "visual_type": "text_only"
                }
            ]
        }
    )

    # --- CHỦ ĐỀ 3 ---
    # Bài 25: Hình tam giác. Diện tích hình tam giác
    lesson25 = Lesson(
        id=25,
        topic_id=3,
        title="Bài 25: Hình tam giác. Diện tích hình tam giác",
        order_index=1,
        content={
            "slides": [
                {
                    "title": "1. Khám phá Hình Tam Giác",
                    "content": "Chào mừng các em! Hình tam giác là một hình có 3 cạnh, 3 đỉnh và 3 góc. Em hãy nhấp vào các nút bên dưới để làm quen với 3 loại hình tam giác thường gặp nhé!",
                    "latex": None,
                    "image_url": None,
                    "visual_type": "geometry_types"
                },
                {
                    "title": "2. Đáy và Chiều Cao",
                    "content": "Trong một hình tam giác, khi ta chọn một cạnh làm đáy, thì đoạn thẳng vuông góc kẻ từ đỉnh đối diện xuống đáy đó được gọi là đường cao. Độ dài của đường cao gọi là chiều cao.\n\nNhấp chọn các đỉnh khác nhau của tam giác để xem đường cao tương ứng hạ xuống đáy nhé!",
                    "latex": None,
                    "image_url": None,
                    "visual_type": "height_explore"
                },
                {
                    "title": "3. Cắt Ghép Hình Sáng Tạo",
                    "content": "Làm thế nào để tính diện tích hình tam giác? Hãy cùng cắt và ghép hình nhé!\nTa lấy 2 hình tam giác bằng nhau. Cắt 1 hình dọc theo đường cao thành 2 mảnh rồi ghép chúng vào hình tam giác còn lại. Ta sẽ nhận được một hình chữ nhật rất quen thuộc đấy!",
                    "latex": None,
                    "image_url": None,
                    "visual_type": "cut_and_merge"
                },
                {
                    "title": "4. Công Thức Tính Diện Tích",
                    "content": "Từ việc cắt ghép, diện tích hình chữ nhật là a x h. Vì hình chữ nhật được ghép từ 2 hình tam giác bằng nhau, nên diện tích hình tam giác bằng một nửa diện tích hình chữ nhật đó!\n\n**Quy tắc:** Muốn tính diện tích hình tam giác ta lấy độ dài đáy nhân với chiều cao (cùng một đơn vị đo) rồi chia cho 2.",
                    "latex": "S = \\frac{a \\times h}{2}",
                    "image_url": None,
                    "visual_type": "formula"
                }
            ]
        }
    )

    # Bài 26: Hình thang. Diện tích hình thang
    lesson26 = Lesson(
        id=26,
        topic_id=3,
        title="Bài 26: Hình thang. Diện tích hình thang",
        order_index=2,
        content={
            "slides": [
                {
                    "title": "1. Định nghĩa hình thang",
                    "content": "Hình thang là hình tứ giác có một cặp cạnh đối diện song song. Hai cạnh song song này gọi là hai cạnh đáy (đáy lớn, đáy nhỏ). Hai cạnh còn lại gọi là hai cạnh bên.",
                    "latex": None,
                    "visual_type": "text_only"
                },
                {
                    "title": "2. Đường cao hình thang",
                    "content": "Đoạn thẳng kẻ vuông góc giữa hai cạnh đáy của hình thang gọi là đường cao. Độ dài của đường cao gọi là chiều cao h.",
                    "latex": None,
                    "visual_type": "text_only"
                },
                {
                    "title": "3. Công thức tính diện tích",
                    "content": "Diện tích hình thang bằng tổng độ dài hai đáy nhân với chiều cao (cùng một đơn vị đo) rồi chia cho 2.\n\n**Quy tắc (Bài thơ dễ nhớ):**\n*Muốn tính diện tích hình thang*\n*Đáy lớn, đáy nhỏ ta đem cộng vào*\n*Cộng rồi nhân với chiều cao*\n*Chia đôi lấy nửa, thế nào cũng ra!*",
                    "latex": "S = \\frac{(a + b) \\times h}{2}",
                    "visual_type": "text_only"
                }
            ]
        }
    )

    # --- CHỦ ĐỀ 4 ---
    # Bài 40: Biểu đồ hình quạt tròn
    lesson40 = Lesson(
        id=40,
        topic_id=4,
        title="Bài 40: Biểu đồ hình quạt tròn",
        order_index=1,
        content={
            "slides": [
                {
                    "title": "1. Khái niệm biểu đồ quạt",
                    "content": "Biểu đồ hình quạt tròn dùng để biểu thị tỉ lệ phần trăm của các đối tượng so với toàn thể. Cả hình tròn biểu diễn cho 100% tổng số đối tượng.",
                    "latex": "100\\%",
                    "visual_type": "text_only"
                },
                {
                    "title": "2. Cách đọc biểu đồ hình quạt",
                    "content": "Nhìn vào biểu đồ, các em sẽ thấy các phần hình quạt khác nhau được tô màu khác nhau. Tỉ lệ phần trăm ghi trên mỗi hình quạt cho ta biết đối tượng đó chiếm bao nhiêu phần trăm trong tổng thể.",
                    "latex": None,
                    "visual_type": "text_only"
                }
            ]
        }
    )

    db.add_all([lesson1, lesson2, lesson10, lesson11, lesson25, lesson26, lesson40])
    db.commit()

    # 4. Tạo các bài tập (Exercises)
    exercises = [
        # --- BÀI 1: Ôn tập phân số ---
        Exercise(
            id=uuid.UUID("c001a111-1111-1111-1111-111111111111"),
            lesson_id=1,
            question_text="Phân số nào dưới đây là phân số tối giản (không thể rút gọn thêm)?",
            question_type="multiple_choice",
            options=[
                {"id": "A", "text": "4/6"},
                {"id": "B", "text": "3/5"},
                {"id": "C", "text": "10/15"},
                {"id": "D", "text": "9/12"}
            ],
            correct_answer={"answer": "B"},
            explanation="Phân số tối giản là phân số mà cả tử số và mẫu số không cùng chia hết cho số tự nhiên nào lớn hơn 1.\n- 4/6 cùng chia hết cho 2 (bằng 2/3)\n- 10/15 cùng chia hết cho 5 (bằng 2/3)\n- 9/12 cùng chia hết cho 3 (bằng 3/4)\n- 3/5 là tối giản vì 3 và 5 không cùng chia hết cho số nào khác 1.",
            hint="Em hãy xem phân số nào có cả tử và mẫu không thể cùng chia cho số nào khác 1 nhé!",
            points_reward=10
        ),
        Exercise(
            id=uuid.UUID("c001a111-1111-1111-1111-222222222222"),
            lesson_id=1,
            question_text="Rút gọn phân số $\\frac{15}{25}$ ta được phân số tối giản nào? (Em chỉ cần điền kết quả dạng tử số/mẫu số, ví dụ 1/2 vào ô trống)",
            question_type="fill_blank",
            options=None,
            correct_answer={"answer": "3/5"},
            explanation="Chia cả tử số và mẫu số của $\\frac{15}{25}$ cho 5 (vì cả 15 và 25 đều chia hết cho 5):\n- Tử số: $15 : 5 = 3$\n- Mẫu số: $25 : 5 = 5$\nVậy kết quả rút gọn là $\\frac{3}{5}$.",
            hint="Em hãy tìm ước chung lớn nhất của 15 và 25, sau đó chia cả tử và mẫu cho số đó nhé!",
            points_reward=15
        ),

        # --- BÀI 2: Phân số thập phân ---
        Exercise(
            id=uuid.UUID("c001a111-2222-2222-2222-111111111111"),
            lesson_id=2,
            question_text="Phân số nào sau đây là phân số thập phân?",
            question_type="multiple_choice",
            options=[
                {"id": "A", "text": "10/3"},
                {"id": "B", "text": "3/10"},
                {"id": "C", "text": "100/7"},
                {"id": "D", "text": "5/20"}
            ],
            correct_answer={"answer": "B"},
            explanation="Phân số thập phân bắt buộc phải có mẫu số là 10, 100, 1000,... Ở đây chỉ có phân số $\\frac{3}{10}$ có mẫu số là 10. Phân số $\\frac{10}{3}$ có mẫu số là 3 nên không phải.",
            hint="Phân số thập phân phải có mẫu số là 10, 100, 1000... Em chú ý nhìn vào mẫu số nhé!",
            points_reward=10
        ),
        Exercise(
            id=uuid.UUID("c001a111-2222-2222-2222-222222222222"),
            lesson_id=2,
            question_text="Viết phân số $\\frac{7}{25}$ dưới dạng phân số thập phân có mẫu số là 100. (Điền tử số thích hợp vào ô trống, ví dụ: nếu kết quả là 14/100 em điền 14)",
            question_type="fill_blank",
            options={"unit": "/100"},
            correct_answer={"answer": "28"},
            explanation="Để có mẫu số là 100, ta nhân cả tử số và mẫu số của $\\frac{7}{25}$ với 4 (vì $100 : 25 = 4$):\n- Tử số: $7 \\times 4 = 28$\n- Mẫu số: $25 \\times 4 = 100$\nVậy ta được phân số thập phân $\\frac{28}{100}$. Kết quả điền vào ô trống là 28.",
            hint="Em hãy lấy 100 chia cho 25 xem được bao nhiêu, rồi lấy cả tử số nhân với số đó nhé!",
            points_reward=15
        ),

        # --- BÀI 10: Khái niệm số thập phân ---
        Exercise(
            id=uuid.UUID("c002a222-1111-1111-1111-111111111111"),
            lesson_id=10,
            question_text="Trong số thập phân $45,678$ chữ số $7$ nằm ở hàng nào?",
            question_type="multiple_choice",
            options=[
                {"id": "A", "text": "Hàng phần mười"},
                {"id": "B", "text": "Hàng chục"},
                {"id": "C", "text": "Hàng phần trăm"},
                {"id": "D", "text": "Hàng phần nghìn"}
            ],
            correct_answer={"answer": "C"},
            explanation="Trong số thập phân 45,678:\n- Số 4 ở hàng chục, số 5 ở hàng đơn vị (phần nguyên)\n- Số 6 ở hàng phần mười, số 7 ở hàng phần trăm, số 8 ở hàng phần nghìn (phần thập phân).\nDo đó chữ số 7 nằm ở hàng phần trăm.",
            hint="Chữ số đầu tiên bên phải dấu phẩy là phần mười, chữ số thứ hai là phần trăm, chữ số thứ ba là phần nghìn.",
            points_reward=10
        ),
        Exercise(
            id=uuid.UUID("c002a222-1111-1111-1111-222222222222"),
            lesson_id=10,
            question_text="Viết phân số thập phân $\\frac{85}{10}$ dưới dạng số thập phân. (Điền số kết quả, sử dụng dấu phẩy để ngăn cách, ví dụ: 3,5)",
            question_type="fill_blank",
            options=None,
            correct_answer={"answer": "8,5"},
            explanation="Ta có $\\frac{85}{10} = 8\\text{ và }\\frac{5}{10} = 8,5$.",
            hint="Phân số chia cho 10 nên ta sẽ lùi dấu phẩy sang bên trái 1 chữ số nhé!",
            points_reward=10
        ),

        # --- BÀI 11: So sánh hai số thập phân ---
        Exercise(
            id=uuid.UUID("c002a222-2222-2222-2222-111111111111"),
            lesson_id=11,
            question_text="Phép so sánh nào dưới đây là ĐÚNG?",
            question_type="multiple_choice",
            options=[
                {"id": "A", "text": "5,6 > 5,61"},
                {"id": "B", "text": "3,45 < 3,42"},
                {"id": "C", "text": "12,05 > 12,5"},
                {"id": "D", "text": "7,89 < 7,9"}
            ],
            correct_answer={"answer": "D"},
            explanation="So sánh từng câu hỏi:\n- 5,6 = 5,60 < 5,61 (A sai)\n- 3,45 > 3,42 (B sai)\n- 12,05 < 12,50 (C sai)\n- 7,89 < 7,90 (D đúng vì phần nguyên bằng nhau là 7, hàng phần mười có 8 < 9).",
            hint="Em hãy viết thêm chữ số 0 vào bên phải số thập phân để so sánh cho dễ nhé: ví dụ 7,9 đổi thành 7,90.",
            points_reward=10
        ),

        # --- BÀI 25: Hình tam giác ---
        Exercise(
            id=uuid.UUID("de305d54-75b4-431b-adb2-eb6b9e546001"),
            lesson_id=25,
            question_text="Cho hình tam giác có độ dài đáy là $8\\text{ cm}$ và chiều cao tương ứng là $5\\text{ cm}$. Diện tích của hình tam giác đó là bao nhiêu?",
            question_type="multiple_choice",
            options=[
                {"id": "A", "text": "40 cm²"},
                {"id": "B", "text": "20 cm"},
                {"id": "C", "text": "20 cm²"},
                {"id": "D", "text": "10 cm²"}
            ],
            correct_answer={"answer": "C"},
            explanation="Diện tích hình tam giác được tính theo công thức: $S = \\frac{a \\times h}{2}$ với đáy $a = 8\\text{ cm}$ và chiều cao $h = 5\\text{ cm}$.\n\nTa có:\n$S = \\frac{8 \\times 5}{2} = 20\\text{ (cm}^2\\text{)}$.\n\nLưu ý: Đơn vị đo diện tích phải là xăng-ti-mét vuông ($\\text{cm}^2$). Phương án B sai đơn vị đo.",
            hint="Bé hãy nhớ công thức tính diện tích hình tam giác: Đáy nhân chiều cao rồi chia cho 2. Và chú ý kĩ đơn vị đo diện tích nhé!",
            points_reward=10
        ),
        Exercise(
            id=uuid.UUID("de305d54-75b4-431b-adb2-eb6b9e546002"),
            lesson_id=25,
            question_text="Tính diện tích hình tam giác vuông có độ dài hai cạnh góc vuông lần lượt là $6\\text{ dm}$ và $4\\text{ dm}$. (Bé chỉ cần điền số kết quả vào ô trống nhé)",
            question_type="fill_blank",
            options={"unit": "dm²"},
            correct_answer={"answer": "12"},
            explanation="Trong tam giác vuông, hai cạnh góc vuông đóng vai trò là cạnh đáy và chiều cao tương ứng của nhau.\n\nDiện tích hình tam giác vuông đó là:\n$S = \\frac{6 \\times 4}{2} = 12\\text{ (dm}^2\\text{)}$.\n\nĐáp số: 12 dm².",
            hint="Trong tam giác vuông, hai cạnh góc vuông chính là đáy và chiều cao. Bé áp dụng công thức đáy nhân chiều cao chia 2 nhé!",
            points_reward=15
        ),
        Exercise(
            id=uuid.UUID("de305d54-75b4-431b-adb2-eb6b9e546003"),
            lesson_id=25,
            question_text="Bé hãy nối (ghép cặp) các hình tam giác ở cột bên trái với diện tích tương ứng của chúng ở cột bên phải nhé:",
            question_type="drag_drop",
            options={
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
            },
            correct_answer={
                "positions": {
                    "item1": "target1",
                    "item2": "target2",
                    "item3": "target3"
                }
            },
            explanation="Tính diện tích từng hình tam giác:\n1. Tam giác 1: $S = \\frac{10 \\times 6}{2} = 30\\text{ (cm}^2\\text{)}$ -> Ghép với 30 cm².\n2. Tam giác 2: $S = \\frac{4 \\times 9}{2} = 18\\text{ (cm}^2\\text{)}$ -> Ghép với 18 cm².\n3. Tam giác 3: $S = \\frac{8 \\times 7}{2} = 28\\text{ (cm}^2\\text{)}$ -> Ghép với 28 cm².",
            hint="Bé hãy tính diện tích của từng hình tam giác một theo công thức $S = \\frac{a \\times h}{2}$ rồi nối với đáp án thích hợp.",
            points_reward=20
        ),

        # --- BÀI 26: Hình thang ---
        Exercise(
            id=uuid.UUID("c003a333-2222-2222-2222-111111111111"),
            lesson_id=26,
            question_text="Tính diện tích hình thang có đáy lớn $12\\text{ cm}$, đáy nhỏ $8\\text{ cm}$ và chiều cao $6\\text{ cm}$.",
            question_type="multiple_choice",
            options=[
                {"id": "A", "text": "120 cm²"},
                {"id": "B", "text": "60 cm²"},
                {"id": "C", "text": "60 cm"},
                {"id": "D", "text": "48 cm²"}
            ],
            correct_answer={"answer": "B"},
            explanation="Diện tích hình thang là: $S = \\frac{(a + b) \\times h}{2}$ với $a = 12$, $b = 8$, $h = 6$.\nTa có: $S = \\frac{(12 + 8) \\times 6}{2} = \\frac{20 \\times 6}{2} = 60\\text{ (cm}^2\\text{)}$.\nChú ý đơn vị là cm².",
            hint="Công thức: (Đáy lớn cộng đáy nhỏ) rồi nhân với chiều cao, sau đó chia cho 2. Nhớ đơn vị đo diện tích nhé!",
            points_reward=10
        ),
        Exercise(
            id=uuid.UUID("c003a333-2222-2222-2222-222222222222"),
            lesson_id=26,
            question_text="Một hình thang có diện tích $50\\text{ dm}^2$, tổng độ dài hai đáy là $20\\text{ dm}$. Chiều cao của hình thang đó là bao nhiêu đề-xi-mét? (Chỉ điền kết quả là số)",
            question_type="fill_blank",
            options={"unit": "dm"},
            correct_answer={"answer": "5"},
            explanation="Từ công thức $S = \\frac{\\text{tổng hai đáy} \\times h}{2}$, ta suy ra:\nChiều cao $h = \\frac{2 \\times S}{\\text{tổng hai đáy}} = \\frac{2 \\times 50}{20} = \\frac{100}{20} = 5\\text{ (dm)}$.\nĐáp số: 5.",
            hint="Em nhân đôi diện tích rồi chia cho tổng độ dài hai đáy sẽ tìm được chiều cao nhé!",
            points_reward=15
        ),

        # --- BÀI 40: Biểu đồ hình quạt tròn ---
        Exercise(
            id=uuid.UUID("c004a444-1111-1111-1111-111111111111"),
            lesson_id=40,
            question_text="Biểu đồ hình quạt tròn biểu diễn môn thể thao yêu thích của 200 học sinh: Bóng đá chiếm 50%, Cầu lông chiếm 30%, Bóng rổ chiếm 20%. Hỏi có bao nhiêu học sinh thích môn Bóng đá?",
            question_type="multiple_choice",
            options=[
                {"id": "A", "text": "50 học sinh"},
                {"id": "B", "text": "100 học sinh"},
                {"id": "C", "text": "60 học sinh"},
                {"id": "D", "text": "40 học sinh"}
            ],
            correct_answer={"answer": "B"},
            explanation="Số học sinh thích bóng đá chiếm 50% tổng số học sinh.\nSố học sinh thích bóng đá là: $200 \\times 50\\% = 100$ (học sinh).",
            hint="Bóng đá chiếm 50% nghĩa là chiếm một nửa tổng số học sinh. Em hãy lấy tổng số học sinh chia cho 2 nhé!",
            points_reward=10
        )
    ]

    db.add_all(exercises)
    db.commit()

    # 5. Tạo người dùng mẫu (Users)
    user1 = User(
        id=uuid.UUID("d0011111-1111-1111-1111-111111111111"),
        username="beminh",
        display_name="Bé Minh",
        hashed_password=hash_password("123456"),
        avatar_url=None,
        qr_token="TOAN5-MINH-2025",
        points=450
    )
    user2 = User(
        id=uuid.UUID("d0022222-2222-2222-2222-222222222222"),
        username="behoa",
        display_name="Bé Hoa",
        hashed_password=hash_password("123456"),
        avatar_url=None,
        qr_token="TOAN5-HOA-2025",
        points=320
    )
    user3 = User(
        id=uuid.UUID("d0033333-3333-3333-3333-333333333333"),
        username="beduc",
        display_name="Bé Đức",
        hashed_password=hash_password("123456"),
        avatar_url=None,
        qr_token="TOAN5-DUC-2025",
        points=580
    )

    db.add_all([user1, user2, user3])
    db.commit()
    print("Database seeding completed successfully!")
