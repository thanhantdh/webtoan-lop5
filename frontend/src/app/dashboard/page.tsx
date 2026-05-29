"use client";

/**
 * Dashboard Page - Trang tổng quan học sinh
 * 
 * Sử dụng AppLayout (Header + Sidebar) bao bọc,
 * hiển thị StudentDashboard component bên trong.
 */

import AppLayout from "@/components/layout/AppLayout";
import StudentDashboard from "@/components/dashboard/StudentDashboard";

export default function DashboardPage() {
  return (
    <AppLayout>
      <StudentDashboard />
    </AppLayout>
  );
}
