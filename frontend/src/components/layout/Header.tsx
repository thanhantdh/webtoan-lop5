"use client";

/**
 * Header.tsx - Thanh Header chính (thanh trên cùng)
 * 
 * Hiển thị logo, tên ứng dụng, thông tin học sinh và điểm số.
 * Thiết kế thân thiện trẻ em với màu gradient và icon vui nhộn.
 */

import { useState } from "react";
import { Menu, X, Star, LogOut, User as UserIcon } from "lucide-react";
import type { User } from "@/lib/types";

interface HeaderProps {
  user: User | null;
  onToggleSidebar: () => void;
  isSidebarOpen: boolean;
  onLogout: () => void;
}

export default function Header({ user, onToggleSidebar, isSidebarOpen, onLogout }: HeaderProps) {
  const [showUserMenu, setShowUserMenu] = useState(false);

  return (
    <header className="fixed top-0 left-0 right-0 z-50 h-16 glass border-b border-white/20">
      <div className="flex items-center justify-between h-full px-4 md:px-6">
        {/* === BÊN TRÁI: Nút menu + Logo === */}
        <div className="flex items-center gap-3">
          {/* Nút mở/đóng Sidebar (chỉ hiện trên mobile) */}
          <button
            onClick={onToggleSidebar}
            className="p-2 rounded-xl hover:bg-sky-100 transition-colors lg:hidden"
            aria-label="Toggle menu"
          >
            {isSidebarOpen ? (
              <X className="w-6 h-6 text-sky-600" />
            ) : (
              <Menu className="w-6 h-6 text-sky-600" />
            )}
          </button>

          {/* Logo và tên ứng dụng */}
          <div className="flex items-center gap-2">
            {/* Emoji toán học làm logo */}
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-sky-400 to-blue-600 flex items-center justify-center text-white text-xl shadow-md">
              📐
            </div>
            <div className="hidden sm:block">
              <h1 className="text-lg font-bold gradient-text leading-tight">
                Toán Lớp 5
              </h1>
              <p className="text-xs text-slate-400 leading-tight">
                Kết nối tri thức
              </p>
            </div>
          </div>
        </div>

        {/* === BÊN PHẢI: Điểm số + Thông tin user === */}
        {user ? (
          <div className="flex items-center gap-3">
            {/* Hiển thị điểm số */}
            <div className="flex items-center gap-1.5 bg-amber-50 border border-amber-200 rounded-full px-3 py-1.5">
              <Star className="w-4 h-4 text-amber-500 fill-amber-400" />
              <span className="text-sm font-bold text-amber-700">
                {user.points.toLocaleString()}
              </span>
            </div>

            {/* Avatar + Menu user */}
            <div className="relative">
              <button
                onClick={() => setShowUserMenu(!showUserMenu)}
                className="flex items-center gap-2 p-1.5 rounded-2xl hover:bg-sky-50 transition-colors"
              >
                {/* Avatar - Hiển thị ảnh/emoji nếu có, ngược lại hiển thị chữ cái đầu */}
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-sky-400 to-indigo-500 flex items-center justify-center text-white text-lg font-bold shadow-sm select-none">
                  {user.avatar_url && user.avatar_url.length < 5 
                    ? user.avatar_url 
                    : (user.display_name?.[0] || user.username[0].toUpperCase())}
                </div>
                <span className="hidden md:block text-sm font-medium text-slate-700 max-w-[120px] truncate">
                  {user.display_name || user.username}
                </span>
              </button>

              {/* Dropdown Menu */}
              {showUserMenu && (
                <div className="absolute right-0 top-full mt-2 w-48 bg-white rounded-2xl shadow-lg border border-slate-100 py-2 animate-fade-in-up">
                  <div className="px-4 py-2 border-b border-slate-100">
                    <p className="text-sm font-semibold text-slate-700">
                      {user.display_name || user.username}
                    </p>
                    <p className="text-xs text-slate-400">Học sinh</p>
                  </div>
                  <button className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-slate-600 hover:bg-sky-50 transition-colors">
                    <UserIcon className="w-4 h-4" />
                    Trang cá nhân
                  </button>
                  <button
                    onClick={onLogout}
                    className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-red-500 hover:bg-red-50 transition-colors"
                  >
                    <LogOut className="w-4 h-4" />
                    Đăng xuất
                  </button>
                </div>
              )}
            </div>
          </div>
        ) : (
          /* Nút đăng nhập khi chưa login */
          <a href="/login" className="btn-primary text-sm py-2 px-5">
            Đăng nhập
          </a>
        )}
      </div>
    </header>
  );
}
