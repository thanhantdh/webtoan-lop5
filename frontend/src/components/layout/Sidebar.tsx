"use client";

/**
 * Sidebar.tsx - Thanh điều hướng bên trái
 * 
 * Hiển thị các mục chính: Dashboard, danh sách chủ đề, bài tập.
 * Thiết kế bo tròn, icon sinh động, animation mượt mà.
 * Responsive: slide-in trên mobile, cố định trên desktop.
 */

import { usePathname } from "next/navigation";
import Link from "next/link";
import {
  LayoutDashboard,
  BookOpen,
  Trophy,
  PencilRuler,
  Calculator,
  Shapes,
  BarChart3,
  ChevronRight,
  Settings,
} from "lucide-react";

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

/** Danh sách mục trong sidebar */
const menuItems = [
  {
    label: "Tổng quan",
    href: "/dashboard",
    icon: LayoutDashboard,
    color: "text-sky-500",
    bg: "bg-sky-50",
  },
  {
    label: "Bài học",
    href: "/lessons",
    icon: BookOpen,
    color: "text-emerald-500",
    bg: "bg-emerald-50",
  },
  {
    label: "Bài tập",
    href: "/exercises",
    icon: PencilRuler,
    color: "text-violet-500",
    bg: "bg-violet-50",
  },
  {
    label: "Huy hiệu",
    href: "/badges",
    icon: Trophy,
    color: "text-amber-500",
    bg: "bg-amber-50",
  },
  {
    label: "Quản trị Admin",
    href: "/admin",
    icon: Settings,
    color: "text-rose-500",
    bg: "bg-rose-50",
  },
];

/** Danh sách chủ đề SGK (theo thứ tự mục lục) */
const topicItems = [
  {
    label: "Ôn tập & Bổ sung",
    href: "/topics/on-tap-va-bo-sung",
    icon: Calculator,
    color: "text-blue-500",
  },
  {
    label: "Số thập phân",
    href: "/topics/so-thap-phan",
    icon: Calculator,
    color: "text-teal-500",
  },
  {
    label: "Hình học & Đo lường",
    href: "/topics/hinh-hoc-va-do-luong",
    icon: Shapes,
    color: "text-orange-500",
  },
  {
    label: "Thống kê & Xác suất",
    href: "/topics/thong-ke-va-xac-suat",
    icon: BarChart3,
    color: "text-pink-500",
  },
];

export default function Sidebar({ isOpen, onClose }: SidebarProps) {
  const pathname = usePathname();

  return (
    <>
      {/* Overlay mờ khi sidebar mở trên mobile */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/20 backdrop-blur-sm z-40 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar chính */}
      <aside
        className={`
          fixed top-16 left-0 bottom-0 z-40 w-[260px]
          bg-white border-r border-slate-100
          overflow-y-auto
          transition-transform duration-300 ease-in-out
          ${isOpen ? "translate-x-0" : "-translate-x-full"}
          lg:translate-x-0
        `}
      >
        <nav className="p-4 space-y-6">
          {/* === MENU CHÍNH === */}
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 px-3">
              Menu chính
            </p>
            <ul className="space-y-1">
              {menuItems.map((item) => {
                const isActive = pathname === item.href;
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={onClose}
                      className={`
                        flex items-center gap-3 px-3 py-2.5 rounded-xl
                        transition-all duration-200 group
                        ${isActive
                          ? "bg-sky-50 text-sky-700 font-semibold shadow-sm"
                          : "text-slate-600 hover:bg-slate-50"
                        }
                      `}
                    >
                      {/* Icon với nền tròn */}
                      <span className={`w-8 h-8 rounded-lg ${isActive ? "bg-sky-100" : item.bg} flex items-center justify-center transition-colors`}>
                        <item.icon className={`w-4.5 h-4.5 ${isActive ? "text-sky-600" : item.color}`} />
                      </span>
                      <span className="text-sm">{item.label}</span>
                      {isActive && (
                        <ChevronRight className="w-4 h-4 ml-auto text-sky-400" />
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* === DANH SÁCH CHỦ ĐỀ SGK === */}
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 px-3">
              Chủ đề SGK
            </p>
            <ul className="space-y-1">
              {topicItems.map((item) => {
                const isActive = pathname.startsWith(item.href);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={onClose}
                      className={`
                        flex items-center gap-3 px-3 py-2 rounded-xl
                        transition-all duration-200
                        ${isActive
                          ? "bg-sky-50 text-sky-700 font-medium"
                          : "text-slate-500 hover:bg-slate-50 hover:text-slate-700"
                        }
                      `}
                    >
                      <item.icon className={`w-4 h-4 ${item.color}`} />
                      <span className="text-sm">{item.label}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* === BANNER KHUYẾN KHÍCH HỌC TẬP === */}
          <div className="mx-2 p-4 rounded-2xl bg-gradient-to-br from-sky-400 to-indigo-500 text-white">
            <div className="text-2xl mb-2">🌟</div>
            <p className="text-sm font-semibold mb-1">Tiếp tục học nhé!</p>
            <p className="text-xs opacity-80">
              Hoàn thành bài tập mỗi ngày để nhận huy hiệu đặc biệt
            </p>
          </div>
        </nav>
      </aside>
    </>
  );
}
