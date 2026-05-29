/**
 * types.ts - Định nghĩa TypeScript types cho toàn bộ ứng dụng
 * 
 * Tập trung tất cả interface/type tại đây để dễ quản lý
 * và đồng bộ với schema backend (Pydantic).
 */

// === USER ===

/** Thông tin người dùng (học sinh) */
export interface User {
  id: string;
  username: string;
  display_name: string | null;
  avatar_url: string | null;
  points: number;
  created_at: string;
}

/** Thông tin huy hiệu đã đạt được */
export interface Badge {
  id: string;
  badge_name: string;
  badge_description: string | null;
  icon_url: string | null;
  earned_at: string;
}

// === TOPICS & LESSONS ===

/** Chủ đề học tập (theo mục lục SGK) */
export interface Topic {
  id: number;
  title: string;
  description: string | null;
  order_index: number;
  slug: string;
}

/** Bài học chi tiết */
export interface Lesson {
  id: number;
  topic_id: number;
  title: string;
  content: LessonContent;
  order_index: number;
  created_at: string;
}

/** Cấu trúc nội dung bài học (JSONB) */
export interface LessonContent {
  slides: Slide[];
}

/** Một slide trong bài học */
export interface Slide {
  title: string;
  content: string;
  latex?: string;
  image_url?: string;
  visual_type?: string;
}

/** Bài học rút gọn (dùng trong danh sách) */
export interface LessonListItem {
  id: number;
  title: string;
  order_index: number;
  topic_id: number;
}

// === EXERCISES ===

/** Bài tập tương tác */
export interface Exercise {
  id: string;
  lesson_id: number;
  question_text: string;
  question_type: "multiple_choice" | "drag_drop" | "fill_blank";
  options: any;
  hint: string | null;
  points_reward: number;
  correct_answer?: any;
  explanation?: string | null;
}

/** Lựa chọn trắc nghiệm */
export interface MultipleChoiceOption {
  id: string;
  text: string;
  image_url?: string;
}

/** Cấu trúc kéo thả */
export interface DragDropOptions {
  items: { id: string; text: string }[];
  targets: { id: string; label: string }[];
}

/** Kết quả chấm điểm bài tập */
export interface ExerciseResult {
  is_correct: boolean;
  correct_answer: unknown;
  explanation: string | null;
  hint: string | null;
  points_earned: number;
  total_points: number;
}

// === PROGRESS & DASHBOARD ===

/** Tiến trình học tập */
export interface UserProgress {
  id: string;
  user_id: string;
  lesson_id: number;
  status: "in_progress" | "completed";
  score: number;
  completed_at: string | null;
  last_studied_at: string;
}

/** Thống kê Dashboard tổng quan */
export interface DashboardStats {
  total_points: number;
  lessons_completed: number;
  total_lessons: number;
  badges_count: number;
  progress_percentage: number;
}
