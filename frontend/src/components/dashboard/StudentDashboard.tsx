"use client";

/**
 * StudentDashboard.tsx - Trang tổng quan học sinh
 * 
 * Hiển thị:
 * 1. Lời chào thân thiện với tên học sinh
 * 2. Thẻ thống kê (Tổng điểm, Bài đã học, Huy hiệu, Tiến độ)
 * 3. Thanh tiến trình (Progress bar) theo từng chủ đề
 * 4. Lưới huy hiệu đã đạt được
 * 5. Hoạt động gần đây
 */

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Star,
  BookOpen,
  Trophy,
  TrendingUp,
  Flame,
  Medal,
  Crown,
  Target,
  Sparkles,
  ArrowRight,
} from "lucide-react";
import type { User, Badge, DashboardStats } from "@/lib/types";
import { getDashboardStats, getUserBadges } from "@/lib/api";

// === DỮ LIỆU MẪU (Mock data - sẽ thay bằng API thực ở Batch sau) ===

const MOCK_STATS: DashboardStats = {
  total_points: 450,
  lessons_completed: 8,
  total_lessons: 25,
  badges_count: 5,
  progress_percentage: 32,
};

const MOCK_BADGES: Badge[] = [
  {
    id: "1",
    badge_name: "Khởi Đầu",
    badge_description: "Hoàn thành bài học đầu tiên",
    icon_url: null,
    earned_at: "2025-01-15T10:00:00Z",
  },
  {
    id: "2",
    badge_name: "Thợ Săn Hình Học",
    badge_description: "Hoàn thành 3 bài hình học",
    icon_url: null,
    earned_at: "2025-02-01T14:30:00Z",
  },
  {
    id: "3",
    badge_name: "Siêu Tính Nhẩm",
    badge_description: "Trả lời đúng 10 câu liên tiếp",
    icon_url: null,
    earned_at: "2025-02-10T09:15:00Z",
  },
  {
    id: "4",
    badge_name: "Chăm Chỉ",
    badge_description: "Học 7 ngày liên tục",
    icon_url: null,
    earned_at: "2025-02-20T16:00:00Z",
  },
  {
    id: "5",
    badge_name: "Ngôi Sao Mới",
    badge_description: "Đạt 100 điểm đầu tiên",
    icon_url: null,
    earned_at: "2025-01-20T11:00:00Z",
  },
];

/** Icon emoji cho từng huy hiệu */
const BADGE_ICONS: Record<string, string> = {
  "Khởi Đầu": "🚀",
  "Thợ Săn Hình Học": "📐",
  "Siêu Tính Nhẩm": "⚡",
  "Chăm Chỉ": "🔥",
  "Ngôi Sao Mới": "⭐",
  "Vua Số Thập Phân": "👑",
  "Thiên Tài Toán Học": "🧠",
};

/** Tiến trình theo từng chủ đề */
const TOPIC_PROGRESS = [
  { name: "Ôn tập & Bổ sung", completed: 5, total: 8, color: "from-blue-400 to-blue-600" },
  { name: "Số thập phân", completed: 2, total: 7, color: "from-teal-400 to-teal-600" },
  { name: "Hình học & Đo lường", completed: 1, total: 6, color: "from-orange-400 to-orange-600" },
  { name: "Thống kê & Xác suất", completed: 0, total: 4, color: "from-pink-400 to-pink-600" },
];

// === ANIMATION VARIANTS (Framer Motion) ===

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.1 },
  },
} as const;

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: "easeOut" as const } },
} as const;

export default function StudentDashboard() {
  // Lấy thông tin user từ localStorage và API
  const [user, setUser] = useState<User | null>(null);
  const [stats, setStats] = useState<DashboardStats>({
    total_points: 0,
    lessons_completed: 0,
    total_lessons: 25,
    badges_count: 0,
    progress_percentage: 0,
  });
  const [badges, setBadges] = useState<Badge[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const savedUser = localStorage.getItem("toan5_user");
    if (savedUser) {
      try {
        const parsedUser = JSON.parse(savedUser);
        setUser(parsedUser);
        
        // Cập nhật điểm ban đầu từ localStorage trước khi API phản hồi
        setStats(prev => ({ ...prev, total_points: parsedUser.points || 0 }));
        
        // Gọi API song song lấy thống kê và huy hiệu thực tế
        Promise.all([
          getDashboardStats(parsedUser.id),
          getUserBadges(parsedUser.id)
        ]).then(([liveStats, liveBadges]) => {
          setStats(liveStats);
          setBadges(liveBadges);
          setIsLoading(false);
        }).catch(err => {
          console.error("Lỗi tải thông tin Dashboard từ API:", err);
          setIsLoading(false);
        });
      } catch {
        setIsLoading(false);
      }
    } else {
      setIsLoading(false);
    }
  }, []);

  // Xác định lời chào theo thời gian trong ngày
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Chào buổi sáng";
    if (hour < 18) return "Chào buổi chiều";
    return "Chào buổi tối";
  };

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="space-y-6"
    >
      {/* === 1. LỜI CHÀO + TÊN HỌC SINH === */}
      <motion.div variants={itemVariants}>
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-slate-800">
              {getGreeting()},{" "}
              <span className="gradient-text">
                {user?.display_name || user?.username || "Bạn nhỏ"}
              </span>{" "}
              👋
            </h1>
            <p className="text-slate-500 mt-1">
              Hãy tiếp tục hành trình chinh phục Toán học nào! 🎯
            </p>
          </div>
          {/* Streak badge */}
          <div className="flex items-center gap-2 bg-orange-50 border border-orange-200 rounded-2xl px-4 py-2">
            <Flame className="w-5 h-5 text-orange-500" />
            <div>
              <p className="text-xs text-orange-400 font-medium">Chuỗi học</p>
              <p className="text-lg font-bold text-orange-600">7 ngày</p>
            </div>
          </div>
        </div>
      </motion.div>

      {/* === 2. THẺ THỐNG KÊ === */}
      <motion.div
        variants={itemVariants}
        className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4"
      >
        {/* Tổng điểm */}
        <StatCard
          icon={<Star className="w-6 h-6" />}
          iconColor="text-amber-500"
          iconBg="bg-amber-50"
          label="Tổng điểm"
          value={stats.total_points.toLocaleString()}
          decoration={<Sparkles className="w-4 h-4 text-amber-300 absolute top-3 right-3" />}
        />
        {/* Bài đã học */}
        <StatCard
          icon={<BookOpen className="w-6 h-6" />}
          iconColor="text-emerald-500"
          iconBg="bg-emerald-50"
          label="Bài đã học"
          value={`${stats.lessons_completed}/${stats.total_lessons}`}
        />
        {/* Huy hiệu */}
        <StatCard
          icon={<Trophy className="w-6 h-6" />}
          iconColor="text-violet-500"
          iconBg="bg-violet-50"
          label="Huy hiệu"
          value={stats.badges_count.toString()}
        />
        {/* Tiến độ */}
        <StatCard
          icon={<TrendingUp className="w-6 h-6" />}
          iconColor="text-sky-500"
          iconBg="bg-sky-50"
          label="Tiến độ"
          value={`${stats.progress_percentage}%`}
        />
      </motion.div>

      {/* === 3. TIẾN TRÌNH THEO CHỦ ĐỀ === */}
      <motion.div variants={itemVariants} className="card p-5 md:p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
            <Target className="w-5 h-5 text-sky-500" />
            Tiến trình học tập
          </h2>
          <button className="text-sm text-sky-500 hover:text-sky-600 font-medium flex items-center gap-1">
            Xem tất cả <ArrowRight className="w-4 h-4" />
          </button>
        </div>
        <div className="space-y-4">
          {TOPIC_PROGRESS.map((topic, index) => {
            const percent = topic.total > 0 ? Math.round((topic.completed / topic.total) * 100) : 0;
            return (
              <motion.div
                key={topic.name}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 + index * 0.1 }}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-sm font-medium text-slate-700">
                    {topic.name}
                  </span>
                  <span className="text-xs font-semibold text-slate-500">
                    {topic.completed}/{topic.total} bài
                  </span>
                </div>
                {/* Thanh tiến trình */}
                <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                  <motion.div
                    className={`h-full rounded-full bg-gradient-to-r ${topic.color}`}
                    initial={{ width: 0 }}
                    animate={{ width: `${percent}%` }}
                    transition={{ duration: 1, delay: 0.5 + index * 0.15, ease: "easeOut" as const }}
                  />
                </div>
              </motion.div>
            );
          })}
        </div>
      </motion.div>

      {/* === 4. LƯỚI HUY HIỆU === */}
      <motion.div variants={itemVariants} className="card p-5 md:p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
            <Medal className="w-5 h-5 text-amber-500" />
            Bộ sưu tập Huy hiệu
          </h2>
          <span className="text-xs font-semibold bg-amber-50 text-amber-600 px-2.5 py-1 rounded-full">
            {badges.length} đạt được
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
          {badges.map((badge, index) => (
            <motion.div
              key={badge.id}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.4 + index * 0.08 }}
              whileHover={{ scale: 1.05, y: -4 }}
              className="flex flex-col items-center p-3 rounded-2xl bg-gradient-to-b from-slate-50 to-white border border-slate-100 hover:border-amber-200 hover:shadow-md transition-all cursor-pointer group"
            >
              {/* Icon huy hiệu */}
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-100 to-amber-50 flex items-center justify-center text-2xl mb-2 group-hover:animate-bounce-soft">
                {BADGE_ICONS[badge.badge_name] || "🏅"}
              </div>
              <p className="text-xs font-semibold text-slate-700 text-center leading-tight">
                {badge.badge_name}
              </p>
              <p className="text-[10px] text-slate-400 text-center mt-0.5 leading-tight">
                {badge.badge_description}
              </p>
            </motion.div>
          ))}

          {/* Huy hiệu ẩn (chưa đạt được) */}
          {[1, 2, 3].map((i) => (
            <div
              key={`locked-${i}`}
              className="flex flex-col items-center p-3 rounded-2xl bg-slate-50/50 border border-dashed border-slate-200 opacity-50"
            >
              <div className="w-12 h-12 rounded-2xl bg-slate-100 flex items-center justify-center text-2xl mb-2">
                🔒
              </div>
              <p className="text-xs font-semibold text-slate-400 text-center">
                ???
              </p>
              <p className="text-[10px] text-slate-300 text-center mt-0.5">
                Tiếp tục học để mở khóa
              </p>
            </div>
          ))}
        </div>
      </motion.div>

      {/* === 5. NÚT TIẾP TỤC HỌC === */}
      <motion.div variants={itemVariants}>
        <div className="card p-5 bg-gradient-to-r from-sky-500 to-indigo-600 text-white border-0">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-white/20 flex items-center justify-center text-2xl">
                <Crown className="w-7 h-7" />
              </div>
              <div>
                <h3 className="text-lg font-bold">Tiếp tục bài học</h3>
                <p className="text-sm opacity-80">
                  Bài 25: Hình tam giác. Diện tích hình tam giác
                </p>
              </div>
            </div>
            <button className="bg-white text-sky-600 font-bold px-6 py-3 rounded-2xl hover:bg-sky-50 transition-colors shadow-lg flex items-center gap-2">
              Học tiếp
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

// === COMPONENT CON: Thẻ thống kê ===

interface StatCardProps {
  icon: React.ReactNode;
  iconColor: string;
  iconBg: string;
  label: string;
  value: string;
  decoration?: React.ReactNode;
}

function StatCard({ icon, iconColor, iconBg, label, value, decoration }: StatCardProps) {
  return (
    <div className="card p-4 relative overflow-hidden">
      {decoration}
      <div className={`w-10 h-10 rounded-xl ${iconBg} flex items-center justify-center mb-3`}>
        <span className={iconColor}>{icon}</span>
      </div>
      <p className="text-2xl font-bold text-slate-800">{value}</p>
      <p className="text-xs text-slate-400 font-medium mt-0.5">{label}</p>
    </div>
  );
}
