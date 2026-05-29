"use client";

/**
 * AppLayout.tsx - Layout tổng thể kết hợp Header + Sidebar + Content
 * 
 * Quản lý trạng thái mở/đóng sidebar, thông tin user đăng nhập,
 * và bao bọc (wrap) tất cả các trang con.
 */

import { useState, useEffect } from "react";
import Header from "./Header";
import Sidebar from "./Sidebar";
import type { User } from "@/lib/types";

interface AppLayoutProps {
  children: React.ReactNode;
}

export default function AppLayout({ children }: AppLayoutProps) {
  // Trạng thái sidebar (mở/đóng trên mobile)
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Thông tin user hiện tại (lấy từ localStorage sau khi login)
  const [user, setUser] = useState<User | null>(null);

  // Đọc thông tin user từ localStorage khi component mount
  useEffect(() => {
    const savedUser = localStorage.getItem("toan5_user");
    if (savedUser) {
      try {
        setUser(JSON.parse(savedUser));
      } catch {
        // Dữ liệu localStorage bị hỏng → xóa đi
        localStorage.removeItem("toan5_user");
      }
    }
  }, []);

  // Xử lý đăng xuất
  const handleLogout = () => {
    localStorage.removeItem("toan5_user");
    setUser(null);
    window.location.href = "/login";
  };

  return (
    <div className="min-h-screen bg-[var(--background)]">
      {/* Header cố định trên cùng */}
      <Header
        user={user}
        onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
        isSidebarOpen={isSidebarOpen}
        onLogout={handleLogout}
      />

      {/* Sidebar cố định bên trái */}
      <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />

      {/* Vùng nội dung chính - Đẩy sang phải trên desktop */}
      <main className="pt-16 lg:pl-[260px] min-h-screen">
        <div className="p-4 md:p-6 lg:p-8 max-w-6xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
}
