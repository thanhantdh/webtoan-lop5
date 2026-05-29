"use client";

/**
 * LoginPage - Trang đăng nhập & đăng ký tài khoản học sinh
 * 
 * Hỗ trợ các chức năng:
 * 1. Đăng nhập bằng tên đăng nhập & mật khẩu kết nối backend API.
 * 2. Đăng ký tài khoản mới tự chọn tên đăng nhập, mật khẩu, biệt danh và ảnh đại diện hoạt hình.
 * 3. Đăng nhập nhanh bằng quét mã QR của tài khoản.
 */

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  QrCode,
  User,
  ArrowRight,
  Camera,
  Keyboard,
  Sparkles,
  BookOpen,
  Star,
  Trophy,
  Lock,
  Smile,
  Eye,
  EyeOff
} from "lucide-react";
import { loginWithUsername, loginWithQR, registerUser } from "@/lib/api";

const AVATARS = [
  { emoji: "🦊", label: "Cáo thông thái" },
  { emoji: "🐱", label: "Mèo con" },
  { emoji: "🐼", label: "Gấu trúc" },
  { emoji: "🦁", label: "Sư tử" },
  { emoji: "🐨", label: "Koala" },
  { emoji: "🐰", label: "Thỏ con" }
];

export default function LoginPage() {
  const router = useRouter();

  // Chế độ: "login" hoặc "register"
  const [authMode, setAuthMode] = useState<"login" | "register">("login");

  // Tab đăng nhập: "username" hoặc "qrcode"
  const [activeTab, setActiveTab] = useState<"username" | "qrcode">("username");

  // Form đăng nhập
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  // Form đăng ký
  const [regUsername, setRegUsername] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [regDisplayName, setRegDisplayName] = useState("");
  const [regAvatar, setRegAvatar] = useState("🦊");

  // Form đăng nhập QR
  const [qrToken, setQrToken] = useState("");
  const [isScanning, setIsScanning] = useState(false);

  // Trạng thái xử lý
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const scannerRef = useRef<HTMLDivElement>(null);

  // Xử lý ĐĂNG NHẬP bằng username + password
  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setIsLoading(true);

    try {
      const response = await loginWithUsername(username.trim(), password);
      setSuccess(response.message || `Đăng nhập thành công! Chào ${response.display_name}! 🎉`);
      
      // Lưu thông tin học sinh
      const userData = {
        id: response.id,
        username: response.username,
        display_name: response.display_name,
        avatar_url: response.avatar_url,
        points: response.points
      };
      localStorage.setItem("toan5_user", JSON.stringify(userData));
      
      setTimeout(() => {
        router.push("/dashboard");
      }, 1000);
    } catch (err: any) {
      console.error(err);
      setError(err?.detail || "Tên đăng nhập hoặc mật khẩu không chính xác. Mật khẩu mặc định là 123456.");
    } finally {
      setIsLoading(false);
    }
  };

  // Xử lý ĐĂNG KÝ tài khoản mới
  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (regUsername.trim().length < 3) {
      setError("Tên đăng nhập phải chứa ít nhất 3 ký tự.");
      return;
    }
    if (regPassword.length < 6) {
      setError("Mật khẩu phải chứa ít nhất 6 ký tự.");
      return;
    }
    if (regDisplayName.trim().length < 2) {
      setError("Biệt danh hiển thị phải chứa ít nhất 2 ký tự.");
      return;
    }

    setIsLoading(true);

    try {
      const response = await registerUser(
        regUsername.trim(),
        regPassword,
        regDisplayName.trim(),
        regAvatar
      );
      setSuccess(response.message || "Đăng ký thành công! Đang tự động đăng nhập...");
      
      const userData = {
        id: response.id,
        username: response.username,
        display_name: response.display_name,
        avatar_url: response.avatar_url,
        points: response.points
      };
      localStorage.setItem("toan5_user", JSON.stringify(userData));
      
      setTimeout(() => {
        router.push("/dashboard");
      }, 1200);
    } catch (err: any) {
      console.error(err);
      setError(err?.detail || "Không thể đăng ký tài khoản. Tên đăng nhập có thể đã bị trùng.");
    } finally {
      setIsLoading(false);
    }
  };

  // Xử lý ĐĂNG NHẬP bằng mã QR
  const handleQRLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setIsLoading(true);

    try {
      const response = await loginWithQR(qrToken.trim().toUpperCase());
      setSuccess(response.message || `Đăng nhập QR thành công! Chào ${response.display_name}! 🎉`);
      
      const userData = {
        id: response.id,
        username: response.username,
        display_name: response.display_name,
        avatar_url: response.avatar_url,
        points: response.points
      };
      localStorage.setItem("toan5_user", JSON.stringify(userData));
      
      setTimeout(() => {
        router.push("/dashboard");
      }, 1000);
    } catch (err: any) {
      console.error(err);
      setError(err?.detail || "Mã QR không hợp lệ hoặc đã hết hạn.");
    } finally {
      setIsLoading(false);
    }
  };

  // Giả lập quét camera QR
  const startCameraScanning = () => {
    setIsScanning(true);
    setError("");
    setSuccess("");

    setTimeout(() => {
      // Tự động điền mã QR của Bé Minh sau khi giả lập quét camera thành công
      setQrToken("TOAN5-MINH-2025");
      setIsScanning(false);
      setSuccess("Đã quét được mã QR của Bé Minh!");
    }, 2000);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-50 via-blue-50 to-indigo-100 flex items-center justify-center p-4">
      {/* Các hình tròn trang trí nền */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-20 -right-20 w-80 h-80 bg-sky-200/30 rounded-full blur-3xl" />
        <div className="absolute -bottom-20 -left-20 w-96 h-96 bg-indigo-200/30 rounded-full blur-3xl" />
        <div className="absolute top-1/3 left-1/4 w-40 h-40 bg-amber-200/20 rounded-full blur-2xl" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="w-full max-w-md relative z-10"
      >
        {/* === HEADER - Logo & Tiêu đề === */}
        <div className="text-center mb-6">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 200, damping: 15, delay: 0.1 }}
            className="w-16 h-16 mx-auto mb-3 rounded-2xl bg-gradient-to-br from-sky-400 to-indigo-600 flex items-center justify-center text-3xl shadow-xl shadow-sky-300/30"
          >
            📐
          </motion.div>
          <h1 className="text-2xl font-black text-slate-800 tracking-tight">
            Lớp Học Toán 5
          </h1>
          <p className="text-xs text-slate-500 font-medium">
            Học tập thông minh - Tích điểm đổi quà
          </p>
        </div>

        {/* === THẺ ĐĂNG NHẬP / ĐĂNG KÝ === */}
        <div className="bg-white rounded-3xl shadow-xl shadow-slate-200/50 overflow-hidden border border-slate-100/50">
          
          {authMode === "login" ? (
            <>
              {/* Tab chuyển đổi Đăng nhập */}
              <div className="flex border-b border-slate-100 bg-slate-50/50">
                <button
                  onClick={() => { setActiveTab("username"); setError(""); setSuccess(""); }}
                  className={`flex-1 flex items-center justify-center gap-2 py-4 text-xs font-black uppercase tracking-wider transition-all ${
                    activeTab === "username"
                      ? "text-sky-600 border-b-2 border-sky-500 bg-white"
                      : "text-slate-400 hover:text-slate-600"
                  }`}
                >
                  <Keyboard className="w-4 h-4" />
                  Mật khẩu
                </button>
                <button
                  onClick={() => { setActiveTab("qrcode"); setError(""); setSuccess(""); }}
                  className={`flex-1 flex items-center justify-center gap-2 py-4 text-xs font-black uppercase tracking-wider transition-all ${
                    activeTab === "qrcode"
                      ? "text-sky-600 border-b-2 border-sky-500 bg-white"
                      : "text-slate-400 hover:text-slate-600"
                  }`}
                >
                  <QrCode className="w-4 h-4" />
                  Mã QR đăng nhập
                </button>
              </div>

              <div className="p-6">
                <AnimatePresence mode="wait">
                  {activeTab === "username" ? (
                    /* Form đăng nhập Username/Password */
                    <motion.form
                      key="login-username"
                      initial={{ opacity: 0, x: -15 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 15 }}
                      onSubmit={handleLoginSubmit}
                      className="space-y-4"
                    >
                      <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5 pl-1">
                          Tên đăng nhập
                        </label>
                        <div className="relative">
                          <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                          <input
                            type="text"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            placeholder="Nhập tên đăng nhập (ví dụ: beminh)..."
                            className="w-full pl-11 pr-4 py-3 rounded-2xl border border-slate-200 focus:border-sky-400 focus:ring-2 focus:ring-sky-100 outline-none transition-all text-sm text-slate-700 placeholder:text-slate-300"
                            required
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5 pl-1">
                          Mật khẩu
                        </label>
                        <div className="relative">
                          <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                          <input
                            type={showPassword ? "text" : "password"}
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="Nhập mật khẩu của bé..."
                            className="w-full pl-11 pr-10 py-3 rounded-2xl border border-slate-200 focus:border-sky-400 focus:ring-2 focus:ring-sky-100 outline-none transition-all text-sm text-slate-700 placeholder:text-slate-300"
                            required
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 focus:outline-none"
                          >
                            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                        </div>
                      </div>

                      <button
                        type="submit"
                        disabled={isLoading}
                        className="w-full btn-primary py-3.5 text-sm font-extrabold flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed shadow-md shadow-sky-500/10"
                      >
                        {isLoading ? (
                          <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        ) : (
                          <>
                            Vào học thôi! 🚀
                          </>
                        )}
                      </button>

                      {/* Gợi ý tài khoản mẫu */}
                      <div className="text-center bg-slate-50 rounded-2xl p-3 border border-slate-100">
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">Đăng nhập nhanh tài khoản mẫu (Mật khẩu: 123456):</p>
                        <div className="flex justify-center gap-2 flex-wrap">
                          <button
                            type="button"
                            onClick={() => { setUsername("beminh"); setPassword("123456"); }}
                            className="text-xs bg-white border border-slate-200 text-sky-600 px-3 py-1.5 rounded-xl hover:bg-sky-50 transition-colors font-bold shadow-xs"
                          >
                            🦊 Bé Minh
                          </button>
                          <button
                            type="button"
                            onClick={() => { setUsername("behoa"); setPassword("123456"); }}
                            className="text-xs bg-white border border-slate-200 text-sky-600 px-3 py-1.5 rounded-xl hover:bg-sky-50 transition-colors font-bold shadow-xs"
                          >
                            🐰 Bé Hoa
                          </button>
                        </div>
                      </div>
                    </motion.form>
                  ) : (
                    /* Form đăng nhập QR */
                    <motion.div
                      key="login-qrcode"
                      initial={{ opacity: 0, x: 15 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -15 }}
                      className="space-y-4"
                    >
                      <div
                        ref={scannerRef}
                        className="relative w-full aspect-square max-h-48 rounded-2xl bg-gradient-to-b from-slate-800 to-slate-900 overflow-hidden flex items-center justify-center border border-slate-700/30"
                      >
                        {isScanning ? (
                          <>
                            <motion.div
                              className="absolute inset-4 border-2 border-sky-400/50 rounded-xl"
                              animate={{ opacity: [0.3, 1, 0.3] }}
                              transition={{ duration: 1.5, repeat: Infinity }}
                            />
                            <motion.div
                              className="absolute left-4 right-4 h-0.5 bg-sky-400 shadow-lg shadow-sky-400/50"
                              animate={{ top: ["15%", "85%", "15%"] }}
                              transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
                            />
                            <p className="text-white/80 text-xs font-bold z-10 bg-slate-900/60 px-3 py-1.5 rounded-full">📷 Đang quét camera...</p>
                          </>
                        ) : (
                          <div className="text-center p-4">
                            <QrCode className="w-12 h-12 text-slate-500 mx-auto mb-1.5" />
                            <p className="text-slate-400 text-xs font-semibold">Đặt camera hướng về phía mã QR của bé</p>
                          </div>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={startCameraScanning}
                        disabled={isScanning}
                        className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl border-2 border-dashed border-sky-300 text-sky-600 font-bold hover:bg-sky-50 transition-all text-xs disabled:opacity-50"
                      >
                        <Camera className="w-4 h-4" />
                        {isScanning ? "Đang bật Camera..." : "Bật Camera Quét Mã"}
                      </button>

                      <div className="relative">
                        <div className="absolute inset-0 flex items-center">
                          <div className="w-full border-t border-slate-100" />
                        </div>
                        <div className="relative flex justify-center">
                          <span className="bg-white px-3 text-[10px] font-bold text-slate-400 uppercase tracking-wider">hoặc tự nhập mã</span>
                        </div>
                      </div>

                      <form onSubmit={handleQRLoginSubmit} className="space-y-3">
                        <div className="relative">
                          <QrCode className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                          <input
                            type="text"
                            value={qrToken}
                            onChange={(e) => setQrToken(e.target.value)}
                            placeholder="Nhập mã QR (ví dụ: TOAN5-MINH-2025)..."
                            className="w-full pl-11 pr-4 py-3 rounded-2xl border border-slate-200 focus:border-sky-400 focus:ring-2 focus:ring-sky-100 outline-none transition-all text-sm text-slate-700 placeholder:text-slate-300 font-mono"
                            required
                          />
                        </div>
                        <button
                          type="submit"
                          disabled={isLoading || !qrToken.trim()}
                          className="w-full btn-primary py-3 flex items-center justify-center gap-2 text-sm font-extrabold disabled:opacity-60"
                        >
                          {isLoading ? (
                            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                          ) : (
                            <>Xác thực mã QR</>
                          )}
                        </button>
                      </form>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Chuyển sang Đăng ký */}
                <div className="text-center mt-5 pt-4 border-t border-slate-100">
                  <p className="text-xs text-slate-400">
                    Bé chưa có tài khoản?{" "}
                    <button
                      onClick={() => { setAuthMode("register"); setError(""); setSuccess(""); }}
                      className="text-sky-500 font-bold hover:underline inline-flex items-center gap-0.5"
                    >
                      Đăng ký ngay tại đây <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </p>
                </div>
              </div>
            </>
          ) : (
            /* === MÀN HÌNH ĐĂNG KÝ TÀI KHOẢN MỚI === */
            <div className="p-6">
              <h2 className="text-lg font-black text-slate-800 mb-4 flex items-center gap-2">
                🌟 Tạo tài khoản mới cho bé
              </h2>

              <form onSubmit={handleRegisterSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5 pl-1">
                    Tên đăng nhập (viết liền không dấu)
                  </label>
                  <div className="relative">
                    <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                    <input
                      type="text"
                      value={regUsername}
                      onChange={(e) => setRegUsername(e.target.value.toLowerCase().replace(/[^a-z0-9]/g, ""))}
                      placeholder="ví dụ: bebinh123..."
                      className="w-full pl-11 pr-4 py-3 rounded-2xl border border-slate-200 focus:border-sky-400 focus:ring-2 focus:ring-sky-100 outline-none transition-all text-sm text-slate-700 placeholder:text-slate-300"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5 pl-1">
                    Mật khẩu (ít nhất 6 ký tự)
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                    <input
                      type={showPassword ? "text" : "password"}
                      value={regPassword}
                      onChange={(e) => setRegPassword(e.target.value)}
                      placeholder="Nhập mật khẩu bảo mật..."
                      className="w-full pl-11 pr-10 py-3 rounded-2xl border border-slate-200 focus:border-sky-400 focus:ring-2 focus:ring-sky-100 outline-none transition-all text-sm text-slate-700 placeholder:text-slate-300"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 focus:outline-none"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5 pl-1">
                    Biệt danh hiển thị của bé
                  </label>
                  <div className="relative">
                    <Smile className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                    <input
                      type="text"
                      value={regDisplayName}
                      onChange={(e) => setRegDisplayName(e.target.value)}
                      placeholder="ví dụ: Bé Minh, Hoa Lớp 5A..."
                      className="w-full pl-11 pr-4 py-3 rounded-2xl border border-slate-200 focus:border-sky-400 focus:ring-2 focus:ring-sky-100 outline-none transition-all text-sm text-slate-700 placeholder:text-slate-300"
                      required
                    />
                  </div>
                </div>

                {/* Chọn ảnh đại diện cartoon hoạt hình cực xinh */}
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 pl-1">
                    Chọn bạn đồng hành (Ảnh đại diện)
                  </label>
                  <div className="grid grid-cols-6 gap-2 bg-slate-50 p-2.5 rounded-2xl border border-slate-100">
                    {AVATARS.map((av) => {
                      const isSelected = regAvatar === av.emoji;
                      return (
                        <button
                          key={av.emoji}
                          type="button"
                          onClick={() => setRegAvatar(av.emoji)}
                          title={av.label}
                          className={`w-10 h-10 rounded-xl flex items-center justify-center text-2xl transition-all duration-200 ${
                            isSelected
                              ? "bg-sky-500 text-white scale-110 shadow-md shadow-sky-500/25 font-bold"
                              : "bg-white hover:bg-slate-100 text-slate-700 border border-slate-200"
                          }`}
                        >
                          {av.emoji}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full btn-primary py-3.5 text-sm font-extrabold flex items-center justify-center gap-2 disabled:opacity-60"
                >
                  {isLoading ? (
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <>Tạo tài khoản mới 🎁</>
                  )}
                </button>

                {/* Quay lại Đăng nhập */}
                <div className="text-center mt-4 pt-3 border-t border-slate-100">
                  <p className="text-xs text-slate-400">
                    Bé đã có tài khoản sẵn?{" "}
                    <button
                      type="button"
                      onClick={() => { setAuthMode("login"); setError(""); setSuccess(""); }}
                      className="text-sky-500 font-bold hover:underline"
                    >
                      Quay lại Đăng nhập
                    </button>
                  </p>
                </div>
              </form>
            </div>
          )}

          {/* === THÔNG BÁO LỖI / THÀNH CÔNG === */}
          <AnimatePresence>
            {error && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="mx-6 mb-6 p-3 rounded-2xl bg-rose-50 border border-rose-100 text-rose-600 text-xs font-semibold text-center"
              >
                ❌ {error}
              </motion.div>
            )}
            {success && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="mx-6 mb-6 p-3 rounded-2xl bg-emerald-50 border border-emerald-100 text-emerald-600 text-xs font-semibold text-center"
              >
                ✅ {success}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* === FOOTER - Các tính năng nổi bật === */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="mt-6 grid grid-cols-3 gap-3"
        >
          <div className="text-center p-3 rounded-2xl bg-white/60 backdrop-blur-sm border border-white/40">
            <BookOpen className="w-5 h-5 text-emerald-500 mx-auto mb-1" />
            <p className="text-[10px] font-black text-slate-500 uppercase tracking-wider">Học lý thuyết</p>
          </div>
          <div className="text-center p-3 rounded-2xl bg-white/60 backdrop-blur-sm border border-white/40">
            <Star className="w-5 h-5 text-amber-500 mx-auto mb-1" />
            <p className="text-[10px] font-black text-slate-500 uppercase tracking-wider">Làm bài tập</p>
          </div>
          <div className="text-center p-3 rounded-2xl bg-white/60 backdrop-blur-sm border border-white/40">
            <Trophy className="w-5 h-5 text-violet-500 mx-auto mb-1" />
            <p className="text-[10px] font-black text-slate-500 uppercase tracking-wider">Săn huy hiệu</p>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}
