"use client";

import { useEffect, useState, use } from "react";
import { useRouter } from "next/navigation";
import AppLayout from "@/components/layout/AppLayout";
import LessonSummary from "@/components/lessons/LessonSummary";
import { getLessonDetail, getLessonsByTopic } from "@/lib/api";
import { Lesson, User } from "@/lib/types";
import { Lock, Sparkles, Loader2, ArrowLeft } from "lucide-react";
import { motion } from "framer-motion";

interface LessonPageProps {
  params: Promise<{ id: string }>;
}

export default function LessonPage({ params }: LessonPageProps) {
  const router = useRouter();
  
  // Unwrap params using React.use()
  const resolvedParams = use(params);
  const lessonId = parseInt(resolvedParams.id);

  const [user, setUser] = useState<User | null>(null);
  const [lesson, setLesson] = useState<Lesson | null>(null);
  const [isLocked, setIsLocked] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [showCongrats, setShowCongrats] = useState(false);

  useEffect(() => {
    // 1. Kiểm tra đăng nhập
    const storedUser = localStorage.getItem("toan5_user");
    if (!storedUser) {
      router.push("/login");
      return;
    }
    const currentUser = JSON.parse(storedUser) as User;
    setUser(currentUser);

    // 2. Tải chi tiết bài học và kiểm tra trạng thái mở khóa
    const loadLessonData = async () => {
      try {
        setIsLoading(true);
        setError("");

        // Tải chi tiết bài học
        const lessonData = await getLessonDetail(lessonId);
        
        // Kiểm tra xem bài học có bị khóa với user này không
        const topicLessons = await getLessonsByTopic(lessonData.topic_id, currentUser.id);
        const currentLessonStatus = topicLessons.find((l) => l.id === lessonId);
        
        if (currentLessonStatus && currentLessonStatus.status === "locked") {
          setIsLocked(true);
        } else {
          setLesson(lessonData);
        }
      } catch (err: unknown) {
        console.error("Lỗi tải bài học:", err);
        const errMsg = err && typeof err === "object" && "detail" in err
          ? (err as { detail: string }).detail
          : "Không thể tải nội dung bài học. Vui lòng thử lại sau.";
        setError(errMsg);
      } finally {
        setIsLoading(false);
      }
    };

    if (lessonId) {
      loadLessonData();
    }
  }, [lessonId, router]);

  const handleLessonComplete = () => {
    // Kích hoạt hoạt ảnh chúc mừng hoàn thành phần lý thuyết
    setShowCongrats(true);
  };

  const handleGoToExercises = () => {
    // Chuyển hướng sang phần bài tập thực hành (Batch 4)
    router.push(`/exercises?lessonId=${lessonId}`);
  };

  // --- MÀN HÌNH LOADING ---
  if (isLoading) {
    return (
      <AppLayout>
        <div className="flex flex-col items-center justify-center min-h-[60vh] gap-3">
          <Loader2 className="w-10 h-10 text-sky-500 animate-spin" />
          <p className="text-slate-500 font-semibold">Đang chuẩn bị bài học cho bé...</p>
        </div>
      </AppLayout>
    );
  }

  // --- MÀN HÌNH BỊ KHÓA ---
  if (isLocked) {
    return (
      <AppLayout>
        <div className="max-w-md mx-auto text-center py-12 px-6 bg-white rounded-3xl border border-slate-100 shadow-sm mt-8 space-y-6">
          <div className="w-16 h-16 bg-amber-50 rounded-2xl flex items-center justify-center mx-auto text-amber-500 border border-amber-100">
            <Lock className="w-8 h-8" />
          </div>
          <div className="space-y-2">
            <h2 className="text-xl font-bold text-slate-800">🔒 Bài học chưa mở khóa</h2>
            <p className="text-slate-500 text-sm leading-relaxed">
              Bé yêu ơi! Bé cần hoàn thành các bài học trước trong chủ đề này để mở khóa bài học này nhé. Cố lên nào!
            </p>
          </div>
          <button
            onClick={() => router.push("/lessons")}
            className="btn-primary py-2.5 w-full text-sm font-bold flex items-center justify-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" /> Quay lại danh sách bài học
          </button>
        </div>
      </AppLayout>
    );
  }

  // --- MÀN HÌNH LỖI ---
  if (error || !lesson) {
    return (
      <AppLayout>
        <div className="max-w-md mx-auto text-center py-12 px-6 bg-white rounded-3xl border border-slate-100 shadow-sm mt-8 space-y-4">
          <div className="text-red-500 text-3xl">⚠️</div>
          <h2 className="text-lg font-bold text-slate-800">Đã xảy ra lỗi</h2>
          <p className="text-slate-500 text-sm leading-relaxed">{error}</p>
          <button
            onClick={() => router.push("/lessons")}
            className="btn bg-slate-50 border border-slate-200 text-slate-600 hover:bg-slate-100 py-2.5 w-full text-sm font-bold"
          >
            Quay lại danh sách bài học
          </button>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="relative">
        {/* Component Lý thuyết Slide */}
        {!showCongrats ? (
          <LessonSummary lesson={lesson} onComplete={handleLessonComplete} />
        ) : (
          /* Màn hình chúc mừng khi xong học thuyết */
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="max-w-md mx-auto text-center py-12 px-8 bg-white rounded-3xl border border-slate-100 shadow-xl mt-8 space-y-6"
          >
            <div className="w-20 h-20 bg-emerald-50 rounded-full flex items-center justify-center mx-auto text-emerald-500 border-4 border-emerald-100 relative">
              <Sparkles className="w-10 h-10 animate-pulse" />
              <motion.div 
                className="absolute inset-0 rounded-full border-2 border-emerald-400"
                animate={{ scale: [1, 1.2, 1], opacity: [1, 0, 1] }}
                transition={{ duration: 1.5, repeat: Infinity }}
              />
            </div>
            
            <div className="space-y-2">
              <h2 className="text-2xl font-extrabold text-slate-800">🎉 Tuyệt vời quá!</h2>
              <p className="text-slate-600 font-medium">
                Bé đã hoàn thành xuất sắc phần tìm hiểu lý thuyết của bài học:
              </p>
              <p className="font-bold text-emerald-600 text-base py-1 px-3 bg-emerald-50 rounded-xl inline-block">
                {lesson.title}
              </p>
            </div>

            <p className="text-slate-400 text-xs leading-relaxed">
              Bây giờ chúng ta cùng thực hành làm các bài tập thú vị để ghi nhớ kiến thức và nhận thêm điểm thưởng nhé!
            </p>

            <div className="flex flex-col gap-2">
              <button
                onClick={handleGoToExercises}
                className="w-full btn-primary py-3 flex items-center justify-center gap-2 text-base font-extrabold shadow-lg shadow-sky-500/20"
              >
                Luyện tập ngay thôi! 🚀
              </button>
              <button
                onClick={() => router.push("/lessons")}
                className="w-full bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-500 py-2.5 rounded-2xl text-sm font-bold transition-all"
              >
                Quay lại danh sách bài học
              </button>
            </div>
          </motion.div>
        )}
      </div>
    </AppLayout>
  );
}
