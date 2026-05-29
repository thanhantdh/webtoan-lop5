"use client";

import { useEffect, useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import AppLayout from "@/components/layout/AppLayout";
import InteractiveExercise from "@/components/lessons/InteractiveExercise";
import { getExercisesByLesson, getLessonDetail } from "@/lib/api";
import { Exercise, Lesson, User } from "@/lib/types";
import { Loader2, ArrowLeft, Trophy, Sparkles, BookOpen, Star, HelpCircle } from "lucide-react";
import { motion } from "framer-motion";
import confetti from "canvas-confetti";

// Component chính chứa nội dung tải và hiển thị bài tập
function ExerciseContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const lessonIdStr = searchParams.get("lessonId");
  const lessonId = lessonIdStr ? parseInt(lessonIdStr) : null;

  const [user, setUser] = useState<User | null>(null);
  const [lesson, setLesson] = useState<Lesson | null>(null);
  const [exercises, setExercises] = useState<Exercise[]>([]);
  
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [finished, setFinished] = useState(false);
  const [earnedPoints, setEarnedPoints] = useState(0);

  useEffect(() => {
    // 1. Kiểm tra đăng nhập
    const storedUser = localStorage.getItem("toan5_user");
    if (!storedUser) {
      router.push("/login");
      return;
    }
    setUser(JSON.parse(storedUser));

    if (!lessonId) {
      setError("Bé cần chọn một bài học cụ thể để làm bài tập nhé.");
      setIsLoading(false);
      return;
    }

    // 2. Tải bài học và danh sách bài tập từ API Backend
    const loadExercisesData = async () => {
      try {
        setIsLoading(true);
        setError("");

        // Tải thông tin bài học để hiển thị tiêu đề
        const lessonDetail = await getLessonDetail(lessonId);
        setLesson(lessonDetail);

        // Tải danh sách bài tập
        const list = await getExercisesByLesson(lessonId);
        setExercises(list);
      } catch (err: any) {
        console.error("Lỗi tải bài tập:", err);
        setError(err?.detail || "Không thể tải danh sách bài tập từ máy chủ.");
      } finally {
        setIsLoading(false);
      }
    };

    loadExercisesData();
  }, [lessonId, router]);

  const handleFinished = (points: number) => {
    setEarnedPoints(points);
    setFinished(true);

    // Kích hoạt pháo hoa confetti ăn mừng cực đẹp (bắn liên tục từ 2 góc trong 3 giây)
    const duration = 3 * 1000;
    const animationEnd = Date.now() + duration;
    const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 100 };

    const randomInRange = (min: number, max: number) => {
      return Math.random() * (max - min) + min;
    };

    const interval = setInterval(() => {
      const timeLeft = animationEnd - Date.now();

      if (timeLeft <= 0) {
        return clearInterval(interval);
      }

      const particleCount = 50 * (timeLeft / duration);
      // Bắn pháo hoa từ góc dưới bên trái và bên phải màn hình
      confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 } });
      confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 } });
    }, 250);
  };

  // --- TRẠNG THÁI LOADING ---
  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-3">
        <Loader2 className="w-10 h-10 text-amber-500 animate-spin" />
        <p className="text-slate-500 font-semibold">Đang tải thử thách toán học cho bé...</p>
      </div>
    );
  }

  // --- TRẠNG THÁI LỖI ---
  if (error || !lessonId) {
    return (
      <div className="max-w-md mx-auto text-center py-12 px-6 bg-white rounded-3xl border border-slate-100 shadow-sm mt-8 space-y-5">
        <HelpCircle className="w-16 h-16 text-slate-300 mx-auto" />
        <h2 className="text-lg font-bold text-slate-800">Thông báo từ lớp học</h2>
        <p className="text-slate-500 text-sm leading-relaxed">{error || "Thiếu thông tin bài học."}</p>
        <button
          onClick={() => router.push("/lessons")}
          className="btn-primary py-2.5 w-full text-sm font-bold flex items-center justify-center gap-2"
        >
          <ArrowLeft className="w-4 h-4" /> Đi xem danh sách bài học
        </button>
      </div>
    );
  }

  // --- TRẠNG THÁI KHÔNG CÓ BÀI TẬP ---
  if (exercises.length === 0 && !finished) {
    return (
      <div className="max-w-md mx-auto text-center py-12 px-6 bg-white rounded-3xl border border-slate-100 shadow-sm mt-8 space-y-5">
        <HelpCircle className="w-16 h-16 text-slate-300 mx-auto" />
        <h2 className="text-lg font-bold text-slate-800">Chưa có bài tập</h2>
        <p className="text-slate-500 text-sm leading-relaxed">
          Bài học này hiện chưa được cập nhật bài tập thực hành. Bé hãy học lý thuyết trước nhé!
        </p>
        <div className="flex gap-2">
          <button
            onClick={() => router.push(`/lessons/${lessonId}`)}
            className="flex-1 btn-primary py-2.5 text-xs font-bold flex items-center justify-center gap-1.5"
          >
            <BookOpen className="w-4 h-4" /> Học lý thuyết ngay
          </button>
          <button
            onClick={() => router.push("/lessons")}
            className="flex-1 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-500 py-2.5 rounded-2xl text-xs font-bold"
          >
            Về danh sách bài
          </button>
        </div>
      </div>
    );
  }

  // --- MÀN HÌNH TỔNG KẾT (SAU KHI HOÀN THÀNH TOÀN BỘ BÀI TẬP) ---
  if (finished) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-md mx-auto text-center py-12 px-8 bg-white rounded-3xl border border-slate-100 shadow-xl mt-6 space-y-6"
      >
        {/* Banner ăn mừng Cúp vàng */}
        <div className="w-24 h-24 bg-amber-50 rounded-full flex items-center justify-center mx-auto text-amber-500 border-4 border-amber-100 relative">
          <Trophy className="w-12 h-12 animate-bounce" />
          <motion.div 
            className="absolute inset-0 rounded-full border-2 border-amber-400"
            animate={{ scale: [1, 1.25, 1], opacity: [1, 0, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
          />
        </div>

        <div className="space-y-2">
          <h2 className="text-2xl font-black text-slate-800">Hoàn Thành Thử Thách!</h2>
          <p className="text-slate-500 text-sm font-semibold">
            Bé đã hoàn thành xuất sắc tất cả câu hỏi của bài:
          </p>
          <p className="font-bold text-amber-600 text-sm py-1 px-4 bg-amber-50 rounded-xl inline-block max-w-full truncate">
            {lesson?.title}
          </p>
        </div>

        {/* Điểm thưởng nhận được */}
        <div className="bg-amber-50/50 border border-amber-100 rounded-3xl p-5 flex justify-around items-center max-w-sm mx-auto shadow-sm">
          <div className="text-center">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Điểm vừa nhận</span>
            <span className="text-3xl font-black text-amber-500 flex items-center justify-center gap-1 mt-1">
              +{earnedPoints} <Star className="w-6 h-6 fill-amber-300 stroke-amber-500" />
            </span>
          </div>
          <div className="w-px h-10 bg-amber-200" />
          <div className="text-center">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Tổng điểm hiện tại</span>
            <span className="text-3xl font-black text-emerald-500 flex items-center justify-center gap-1 mt-1">
              {(user?.points || 0)} ⭐
            </span>
          </div>
        </div>

        <p className="text-slate-400 text-xs leading-relaxed max-w-xs mx-auto">
          Điểm số của bé đã được ghi nhận trên bảng xếp hạng. Hãy tiếp tục cày thêm nhiều bài học mới nhé!
        </p>

        <div className="flex flex-col gap-2">
          <button
            onClick={() => router.push("/dashboard")}
            className="w-full btn-primary py-3 flex items-center justify-center gap-2 text-base font-extrabold shadow-lg shadow-sky-500/10"
          >
            Xem bảng thành tích 🏆
          </button>
          <button
            onClick={() => router.push("/lessons")}
            className="w-full bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-500 py-2.5 rounded-2xl text-sm font-bold transition-all"
          >
            Làm bài học khác
          </button>
        </div>
      </motion.div>
    );
  }

  // --- TRẠNG THÁI LÀM BÀI TẬP ---
  return (
    <div className="space-y-6">
      {/* Khối tiêu đề bài học */}
      <div className="border-l-4 border-amber-500 pl-3 max-w-2xl mx-auto">
        <h1 className="text-lg md:text-xl font-extrabold text-slate-800 leading-tight">
          ✏️ Làm bài tập thực hành
        </h1>
        <p className="text-xs md:text-sm text-slate-400 font-medium mt-0.5">
          {lesson?.title}
        </p>
      </div>

      <InteractiveExercise 
        exercises={exercises} 
        lessonId={lessonId} 
        onFinished={handleFinished} 
      />
    </div>
  );
}

// Layout wrapper chính tích hợp Suspense boundary
export default function ExercisesPage() {
  return (
    <AppLayout>
      <Suspense fallback={
        <div className="flex flex-col items-center justify-center min-h-[60vh] gap-3">
          <Loader2 className="w-10 h-10 text-amber-500 animate-spin" />
          <p className="text-slate-500 font-semibold">Đang tải giao diện bài tập...</p>
        </div>
      }>
        <ExerciseContent />
      </Suspense>
    </AppLayout>
  );
}
