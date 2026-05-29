"use client";

/**
 * Trang Huy hiệu - Hiển thị bộ sưu tập huy hiệu
 */

import AppLayout from "@/components/layout/AppLayout";
import { motion } from "framer-motion";
import { Trophy } from "lucide-react";

// Danh sách tất cả huy hiệu (đã mở khóa + chưa mở khóa)
const ALL_BADGES = [
  { name: "Khởi Đầu", desc: "Hoàn thành bài học đầu tiên", emoji: "🚀", unlocked: true },
  { name: "Thợ Săn Hình Học", desc: "Hoàn thành 3 bài hình học", emoji: "📐", unlocked: true },
  { name: "Siêu Tính Nhẩm", desc: "Trả lời đúng 10 câu liên tiếp", emoji: "⚡", unlocked: true },
  { name: "Chăm Chỉ", desc: "Học 7 ngày liên tục", emoji: "🔥", unlocked: true },
  { name: "Ngôi Sao Mới", desc: "Đạt 100 điểm đầu tiên", emoji: "⭐", unlocked: true },
  { name: "Vua Số Thập Phân", desc: "Đạt điểm tuyệt đối phần thập phân", emoji: "👑", unlocked: false },
  { name: "Thiên Tài Toán Học", desc: "Hoàn thành tất cả bài học", emoji: "🧠", unlocked: false },
  { name: "Siêu Sao", desc: "Tích lũy 1000 điểm", emoji: "🌟", unlocked: false },
  { name: "Nhà Thám Hiểm", desc: "Khám phá tất cả chủ đề", emoji: "🗺️", unlocked: false },
  { name: "Huyền Thoại", desc: "Đạt tất cả huy hiệu khác", emoji: "🏆", unlocked: false },
];

export default function BadgesPage() {
  const unlockedCount = ALL_BADGES.filter((b) => b.unlocked).length;

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">🏆 Bộ sưu tập Huy hiệu</h1>
            <p className="text-slate-500 mt-1">
              Đã đạt được {unlockedCount}/{ALL_BADGES.length} huy hiệu
            </p>
          </div>
          {/* Thanh tiến trình huy hiệu */}
          <div className="w-48">
            <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-amber-400 to-amber-600"
                style={{ width: `${(unlockedCount / ALL_BADGES.length) * 100}%` }}
              />
            </div>
          </div>
        </div>

        {/* Lưới huy hiệu */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {ALL_BADGES.map((badge, index) => (
            <motion.div
              key={badge.name}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.05 }}
              whileHover={badge.unlocked ? { scale: 1.08, y: -6 } : {}}
              className={`card p-4 text-center ${
                badge.unlocked
                  ? "border border-amber-100 hover:border-amber-300 cursor-pointer"
                  : "opacity-40 grayscale"
              }`}
            >
              <div className={`w-16 h-16 mx-auto rounded-2xl flex items-center justify-center text-3xl mb-3 ${
                badge.unlocked
                  ? "bg-gradient-to-br from-amber-100 to-amber-50"
                  : "bg-slate-100"
              }`}>
                {badge.unlocked ? badge.emoji : "🔒"}
              </div>
              <p className="text-sm font-bold text-slate-700">{badge.name}</p>
              <p className="text-xs text-slate-400 mt-1">{badge.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </AppLayout>
  );
}
