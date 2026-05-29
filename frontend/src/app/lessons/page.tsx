"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import AppLayout from "@/components/layout/AppLayout";
import { getTopics, getLessonsByTopic } from "@/lib/api";
import { Topic, User } from "@/lib/types";
import { BookOpen, Lock, CheckCircle2, ChevronRight, Loader2, Sparkles } from "lucide-react";
import { motion } from "framer-motion";

// Định nghĩa kiểu dữ liệu bài học kèm trạng thái trả về từ API
interface LessonWithStatus {
  id: number;
  topic_id: number;
  title: string;
  order_index: number;
  status: "completed" | "in_progress" | "locked";
}

// Kiểu dữ liệu cấu trúc gom nhóm theo chủ đề
interface TopicWithLessons extends Topic {
  lessons: LessonWithStatus[];
}

export default function LessonsPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [topicsData, setTopicsData] = useState<TopicWithLessons[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    // 1. Kiểm tra đăng nhập
    const storedUser = localStorage.getItem("toan5_user");
    if (!storedUser) {
      router.push("/login");
      return;
    }
    const currentUser = JSON.parse(storedUser) as User;
    setUser(currentUser);

    // 2. Fetch chủ đề và danh sách bài học tương ứng từ API Backend
    const fetchData = async () => {
      try {
        setIsLoading(true);
        setError("");

        // Lấy danh sách các chủ đề
        const topics = await getTopics();
        
        // Với mỗi chủ đề, lấy danh sách bài học kèm trạng thái học tập của user
        const topicsWithLessonsPromises = topics.map(async (topic) => {
          const lessons = await getLessonsByTopic(topic.id, currentUser.id);
          return {
            ...topic,
            lessons: lessons as LessonWithStatus[],
          };
        });

        const resolvedData = await Promise.all(topicsWithLessonsPromises);
        
        // Sắp xếp các chủ đề theo order_index
        const sortedData = resolvedData.sort((a, b) => a.order_index - b.order_index);
        setTopicsData(sortedData);
      } catch (err: unknown) {
        console.error("Lỗi tải dữ liệu khóa học:", err);
        setError("Không thể tải danh sách bài học. Vui lòng kết nối server Backend.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [router]);

  const handleLessonClick = (lesson: LessonWithStatus) => {
    if (lesson.status === "locked") {
      // Hiển thị thông báo hoặc rung lắc nhẹ thẻ thể hiện không vào được
      return;
    }
    // Chuyển hướng sang trang chi tiết bài học
    router.push(`/lessons/${lesson.id}`);
  };

  return (
    <AppLayout>
      <div className="space-y-8 max-w-4xl mx-auto">
        {/* Banner tiêu đề */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-gradient-to-r from-sky-400 to-indigo-500 rounded-3xl p-6 md:p-8 text-white shadow-lg shadow-sky-500/10 relative overflow-hidden">
          <div className="space-y-2 relative z-10">
            <h1 className="text-2xl md:text-3xl font-extrabold flex items-center gap-2">
              📚 Lộ Trình Học Toán Lớp 5 <Sparkles className="w-6 h-6 animate-pulse" />
            </h1>
            <p className="text-sky-50 text-sm md:text-base font-medium max-w-md">
              Học lý thuyết siêu tốc bằng slide tương tác và tham gia làm bài tập vui nhộn cùng {user?.display_name}!
            </p>
          </div>
          
          <div className="hidden md:flex items-center gap-2 bg-white/10 backdrop-blur-md px-4 py-2.5 rounded-2xl border border-white/10 relative z-10 self-center">
            <span className="text-sm font-extrabold">Điểm tích lũy:</span>
            <span className="text-xl font-black text-amber-300">{user?.points || 0} ⭐</span>
          </div>

          {/* Trang trí nền banner */}
          <div className="absolute -right-10 -bottom-10 w-40 h-40 bg-white/5 rounded-full blur-2xl pointer-events-none" />
          <div className="absolute left-1/3 -top-10 w-32 h-32 bg-sky-300/20 rounded-full blur-2xl pointer-events-none" />
        </div>

        {/* --- TRẠNG THÁI LOADING --- */}
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-3">
            <Loader2 className="w-10 h-10 text-sky-500 animate-spin" />
            <p className="text-slate-500 font-semibold">Đang tải danh sách bài học...</p>
          </div>
        ) : error ? (
          /* --- TRẠNG THÁI LỖI --- */
          <div className="bg-red-50 border border-red-200 text-red-600 rounded-3xl p-6 text-center shadow-sm">
            <p className="font-semibold text-base mb-1">⚠️ Lỗi kết nối API Backend</p>
            <p className="text-sm opacity-90 mb-4">{error}</p>
            <button
              onClick={() => window.location.reload()}
              className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold transition-all"
            >
              Thử tải lại trang
            </button>
          </div>
        ) : (
          /* --- TRẠNG THÁI HIỂN THỊ DỮ LIỆU --- */
          <div className="space-y-8">
            {topicsData.map((topic, topicIdx) => (
              <motion.div
                key={topic.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: topicIdx * 0.1 }}
                className="space-y-4"
              >
                {/* Tiêu đề Chủ đề lớn */}
                <div className="border-l-4 border-sky-500 pl-3">
                  <h2 className="text-lg md:text-xl font-extrabold text-slate-800 leading-tight">
                    {topic.title}
                  </h2>
                  {topic.description && (
                    <p className="text-xs md:text-sm text-slate-400 font-medium mt-0.5">
                      {topic.description}
                    </p>
                  )}
                </div>

                {/* Danh sách bài học của chủ đề */}
                <div className="grid gap-3.5">
                  {topic.lessons.length === 0 ? (
                    <div className="p-4 text-center text-xs text-slate-400 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                      Chủ đề này chưa có bài học nào.
                    </div>
                  ) : (
                    topic.lessons.map((lesson) => {
                      const isCompleted = lesson.status === "completed";
                      const isInProgress = lesson.status === "in_progress";
                      const isLocked = lesson.status === "locked";

                      return (
                        <div
                          key={lesson.id}
                          onClick={() => handleLessonClick(lesson)}
                          className={`card p-4 flex items-center justify-between gap-4 transition-all duration-300 relative overflow-hidden group ${
                            isLocked
                              ? "bg-slate-50/70 border-slate-200/50 opacity-70 cursor-not-allowed select-none"
                              : "hover:-translate-y-1 hover:shadow-lg hover:shadow-sky-500/5 cursor-pointer border-slate-100 hover:border-sky-200/60"
                          }`}
                        >
                          {/* Trạng thái đường viền nhỏ bên hông */}
                          <div className={`absolute left-0 top-0 bottom-0 w-1.5 ${
                            isCompleted ? "bg-emerald-500" : isInProgress ? "bg-sky-500 animate-pulse" : "bg-slate-300"
                          }`} />

                          <div className="flex items-center gap-4 pl-1.5">
                            {/* Icon tròn thể hiện trạng thái */}
                            <div className={`w-11 h-11 rounded-2xl flex items-center justify-center shadow-sm border transition-colors ${
                              isCompleted
                                ? "bg-emerald-50 border-emerald-100 text-emerald-600"
                                : isInProgress
                                ? "bg-sky-50 border-sky-100 text-sky-600 group-hover:bg-sky-500 group-hover:text-white"
                                : "bg-slate-100 border-slate-200 text-slate-400"
                            }`}>
                              {isLocked ? (
                                <Lock className="w-5 h-5" />
                              ) : isCompleted ? (
                                <CheckCircle2 className="w-5 h-5" />
                              ) : (
                                <BookOpen className="w-5 h-5" />
                              )}
                            </div>

                            {/* Thông tin tiêu đề bài học */}
                            <div>
                              <h3 className={`font-extrabold text-sm md:text-base transition-colors ${
                                isLocked ? "text-slate-500" : "text-slate-700 group-hover:text-sky-600"
                              }`}>
                                {lesson.title}
                              </h3>
                              <p className="text-[10px] md:text-xs text-slate-400 font-bold uppercase tracking-wider mt-0.5">
                                Thứ tự: Bài {lesson.order_index}
                              </p>
                            </div>
                          </div>

                          {/* Nhãn trạng thái bên phải */}
                          <div className="flex items-center gap-2">
                            <span className={`text-[10px] md:text-xs font-extrabold px-3 py-1.5 rounded-xl border ${
                              isCompleted
                                ? "bg-emerald-50 border-emerald-100 text-emerald-600"
                                : isInProgress
                                ? "bg-sky-50 border-sky-100 text-sky-600"
                                : "bg-slate-100 border-slate-200 text-slate-400"
                            }`}>
                              {isCompleted ? "✓ Đã học xong" : isInProgress ? "✏️ Vào học ngay" : "🔒 Đang khóa"}
                            </span>
                            {!isLocked && (
                              <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-sky-500 transition-colors" />
                            )}
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
