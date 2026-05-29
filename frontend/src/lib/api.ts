/**
 * api.ts - Module gọi API Backend (FastAPI) từ Frontend (Next.js)
 * 
 * Tập trung toàn bộ logic gọi API tại đây để:
 * - Dễ thay đổi base URL khi chuyển môi trường (dev → production)
 * - Xử lý lỗi chung (CORS, timeout, 500...)
 * - Thêm headers tự động (auth token, content-type)
 */

// Base URL của Backend API
// Development: http://localhost:8000
// Production: https://your-api.onrender.com
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

import { Topic, Lesson, Badge, DashboardStats, User, Exercise } from "./types";

/**
 * Interface cho response lỗi từ API
 */
interface ApiError {
  detail: string;
  status: number;
}

/**
 * Hàm fetch cơ bản - Gọi API Backend với xử lý lỗi tự động
 * 
 * @param endpoint - Đường dẫn API (VD: "/api/auth/qr-login")
 * @param options - Tùy chọn fetch (method, body, headers...)
 * @returns Dữ liệu JSON từ API
 * @throws ApiError nếu request thất bại
 */
async function fetchAPI<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const url = `${API_BASE_URL}${endpoint}`;

  // Thiết lập headers mặc định
  const headers: HeadersInit = {
    "Content-Type": "application/json",
    ...options.headers,
  };

  try {
    const response = await fetch(url, {
      ...options,
      headers,
    });

    // Xử lý lỗi HTTP (4xx, 5xx)
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({
        detail: "Đã xảy ra lỗi kết nối tới server",
      }));
      throw {
        detail: errorData.detail || `Lỗi ${response.status}`,
        status: response.status,
      } as ApiError;
    }

    return await response.json();
  } catch (error) {
    // Xử lý lỗi mạng (CORS, timeout, server không phản hồi)
    if (error && typeof error === "object" && "status" in error) {
      throw error; // Đã là ApiError, throw lại
    }
    throw {
      detail: "Không thể kết nối tới server. Vui lòng kiểm tra kết nối mạng.",
      status: 0,
    } as ApiError;
  }
}

// ============================================================
// CÁC HÀM GỌI API CỤ THỂ
// ============================================================

/**
 * API Đăng nhập bằng mã QR
 * @param qrToken - Mã token giải mã từ QR code
 */
export async function loginWithQR(qrToken: string) {
  return fetchAPI<{ id: string; username: string; display_name: string; avatar_url: string | null; points: number; message: string }>("/api/auth/qr-login", {
    method: "POST",
    body: JSON.stringify({ qr_token: qrToken }),
  });
}

/**
 * API Đăng nhập bằng tên đăng nhập và mật khẩu
 * @param username - Tên đăng nhập của học sinh
 * @param password - Mật khẩu của học sinh
 */
export async function loginWithUsername(username: string, password?: string) {
  return fetchAPI<{ id: string; username: string; display_name: string; avatar_url: string | null; points: number; message: string }>("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({ username, password }),
  });
}

/**
 * API Đăng ký tài khoản học sinh mới
 * @param username - Tên đăng nhập
 * @param password - Mật khẩu
 * @param displayName - Tên hiển thị của bé
 * @param avatarUrl - Đường dẫn ảnh đại diện
 */
export async function registerUser(username: string, password: string, displayName: string, avatarUrl?: string) {
  return fetchAPI<{ id: string; username: string; display_name: string; avatar_url: string | null; points: number; message: string }>("/api/auth/register", {
    method: "POST",
    body: JSON.stringify({
      username,
      password,
      display_name: displayName,
      avatar_url: avatarUrl || null,
    }),
  });
}

/**
 * API Lấy thông tin Dashboard của học sinh
 * @param userId - ID của học sinh
 */
export async function getDashboardStats(userId: string) {
  return fetchAPI<DashboardStats>(`/api/users/${userId}/dashboard`);
}

/**
 * API Lấy danh sách huy hiệu của học sinh
 * @param userId - ID của học sinh
 */
export async function getUserBadges(userId: string) {
  return fetchAPI<Badge[]>(`/api/users/${userId}/badges`);
}

/**
 * API Lấy danh sách chủ đề
 */
export async function getTopics() {
  return fetchAPI<Topic[]>("/api/topics");
}

/**
 * API Lấy danh sách bài học theo chủ đề
 * @param topicId - ID chủ đề
 * @param userId - ID tùy chọn của học sinh để lấy trạng thái bài học tương ứng
 */
export async function getLessonsByTopic(topicId: number, userId?: string) {
  const query = userId ? `?user_id=${userId}` : "";
  return fetchAPI<any[]>(`/api/topics/${topicId}/lessons${query}`);
}

/**
 * API Lấy chi tiết 1 bài học
 * @param lessonId - ID bài học
 */
export async function getLessonDetail(lessonId: number) {
  return fetchAPI<Lesson>(`/api/lessons/${lessonId}`);
}

/**
 * API Lấy danh sách bài tập của bài học
 * @param lessonId - ID bài học
 */
export async function getExercisesByLesson(lessonId: number) {
  return fetchAPI<Exercise[]>(`/api/lessons/${lessonId}/exercises`);
}

/**
 * API Gửi đáp án bài tập
 * @param exerciseId - ID bài tập
 * @param userId - ID học sinh
 * @param answer - Đáp án của học sinh
 */
export async function submitExercise(exerciseId: string, userId: string, answer: unknown) {
  return fetchAPI("/api/exercises/submit", {
    method: "POST",
    body: JSON.stringify({
      exercise_id: exerciseId,
      user_id: userId,
      answer,
    }),
  });
}

/**
 * API Health check - Kiểm tra server có hoạt động không
 */
export async function healthCheck() {
  return fetchAPI("/api/health");
}

// ============================================================
// === CÁC HÀM GỌI API ADMIN ===
// ============================================================

/**
 * Lấy tất cả chủ đề cho admin
 */
export async function adminGetTopics() {
  return fetchAPI<Topic[]>("/api/admin/topics");
}

/**
 * Tạo chủ đề mới
 */
export async function adminCreateTopic(topic: { title: string; description?: string; order_index: number; slug: string }) {
  return fetchAPI<Topic>("/api/admin/topics", {
    method: "POST",
    body: JSON.stringify(topic),
  });
}

/**
 * Cập nhật chủ đề
 */
export async function adminUpdateTopic(topicId: number, topic: Partial<{ title: string; description?: string; order_index: number; slug: string }>) {
  return fetchAPI<Topic>(`/api/admin/topics/${topicId}`, {
    method: "PUT",
    body: JSON.stringify(topic),
  });
}

/**
 * Xóa chủ đề
 */
export async function adminDeleteTopic(topicId: number) {
  return fetchAPI<{ message: string }>(`/api/admin/topics/${topicId}`, {
    method: "DELETE",
  });
}

/**
 * Lấy tất cả bài học cho admin
 */
export async function adminGetLessons() {
  return fetchAPI<Lesson[]>("/api/admin/lessons");
}

/**
 * Tạo bài học mới
 */
export async function adminCreateLesson(lesson: { topic_id: number; title: string; content: { slides: any[] }; order_index: number }) {
  return fetchAPI<Lesson>("/api/admin/lessons", {
    method: "POST",
    body: JSON.stringify(lesson),
  });
}

/**
 * Cập nhật bài học
 */
export async function adminUpdateLesson(lessonId: number, lesson: Partial<{ topic_id: number; title: string; content: { slides: any[] }; order_index: number }>) {
  return fetchAPI<Lesson>(`/api/admin/lessons/${lessonId}`, {
    method: "PUT",
    body: JSON.stringify(lesson),
  });
}

/**
 * Xóa bài học
 */
export async function adminDeleteLesson(lessonId: number) {
  return fetchAPI<{ message: string }>(`/api/admin/lessons/${lessonId}`, {
    method: "DELETE",
  });
}

/**
 * Lấy tất cả bài tập cho admin
 */
export async function adminGetExercises() {
  return fetchAPI<Exercise[]>("/api/admin/exercises");
}

/**
 * Tạo bài tập mới
 */
export async function adminCreateExercise(exercise: { lesson_id: number; question_text: string; question_type: string; options?: any; correct_answer: any; explanation?: string; hint?: string; points_reward: number }) {
  return fetchAPI<Exercise>("/api/admin/exercises", {
    method: "POST",
    body: JSON.stringify(exercise),
  });
}

/**
 * Cập nhật bài tập
 */
export async function adminUpdateExercise(exerciseId: string, exercise: Partial<{ lesson_id: number; question_text: string; question_type: string; options?: any; correct_answer: any; explanation?: string; hint?: string; points_reward: number }>) {
  return fetchAPI<Exercise>(`/api/admin/exercises/${exerciseId}`, {
    method: "PUT",
    body: JSON.stringify(exercise),
  });
}

/**
 * Xóa bài tập
 */
export async function adminDeleteExercise(exerciseId: string) {
  return fetchAPI<{ message: string }>(`/api/admin/exercises/${exerciseId}`, {
    method: "DELETE",
  });
}

export { API_BASE_URL };
export type { ApiError };

