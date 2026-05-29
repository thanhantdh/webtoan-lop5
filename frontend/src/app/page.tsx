"use client";

/**
 * Trang chủ - Redirect sang dashboard hoặc login
 * 
 * Kiểm tra nếu user đã đăng nhập → chuyển sang /dashboard
 * Chưa đăng nhập → chuyển sang /login
 */

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function HomePage() {
  const router = useRouter();

  useEffect(() => {
    // Kiểm tra user đã đăng nhập chưa
    const savedUser = localStorage.getItem("toan5_user");
    if (savedUser) {
      router.push("/dashboard");
    } else {
      router.push("/login");
    }
  }, [router]);

  // Hiển thị loading trong lúc redirect
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-sky-50 to-indigo-100">
      <div className="text-center">
        <div className="w-16 h-16 mx-auto mb-4 rounded-3xl bg-gradient-to-br from-sky-400 to-indigo-600 flex items-center justify-center text-3xl shadow-xl animate-pulse">
          📐
        </div>
        <p className="text-slate-500 animate-pulse">Đang tải...</p>
      </div>
    </div>
  );
}
