"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import MathRenderer from "./MathRenderer";

interface GeometrySimulationProps {
  visualType: "geometry_types" | "height_explore" | "cut_and_merge" | "formula";
}

export default function GeometrySimulation({ visualType }: GeometrySimulationProps) {
  // 1. State cho phần "geometry_types" (Nhận diện tam giác)
  const [selectedTriangleType, setSelectedTriangleType] = useState<"acute" | "right" | "obtuse">("acute");

  // 2. State cho phần "height_explore" (Khám phá đường cao)
  const [selectedVertex, setSelectedVertex] = useState<"A" | "B" | "C">("A");

  // 3. State cho phần "cut_and_merge" (Cắt ghép hình)
  const [mergeStep, setMergeStep] = useState<"initial" | "cut" | "merged">("initial");

  // 4. State cho phần "formula" (Nhập số tính toán)
  const [baseValue, setBaseValue] = useState<number>(6);
  const [heightValue, setHeightValue] = useState<number>(4);

  // --- RENDER 1: NHẬN DIỆN TAM GIÁC ---
  if (visualType === "geometry_types") {
    const triangleDescriptions = {
      acute: "Tam giác nhọn: Có 3 góc nhọn (góc nhỏ hơn 90°). Đây là loại tam giác phổ biến nhất.",
      right: "Tam giác vuông: Có 1 góc vuông (90°) và 2 góc nhọn. Cạnh đối diện góc vuông là cạnh huyền.",
      obtuse: "Tam giác tù: Có 1 góc tù (lớn hơn 90°) và 2 góc nhọn. Trông tam giác như đang nghiêng sang một bên."
    };

    return (
      <div className="bg-white/80 backdrop-blur-md rounded-2xl p-6 border border-sky-100 shadow-sm flex flex-col items-center">
        <h4 className="font-bold text-slate-700 mb-4 text-center">Nhấp chọn loại tam giác để xem hình vẽ:</h4>
        
        {/* Nút điều khiển */}
        <div className="flex gap-2 mb-6 w-full max-w-md justify-center">
          <button
            onClick={() => setSelectedTriangleType("acute")}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all shadow-sm ${
              selectedTriangleType === "acute"
                ? "bg-sky-500 text-white transform scale-105"
                : "bg-slate-50 text-slate-600 hover:bg-slate-100"
            }`}
          >
            📐 Tam giác Nhọn
          </button>
          <button
            onClick={() => setSelectedTriangleType("right")}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all shadow-sm ${
              selectedTriangleType === "right"
                ? "bg-amber-500 text-white transform scale-105"
                : "bg-slate-50 text-slate-600 hover:bg-slate-100"
            }`}
          >
            📐 Tam giác Vuông
          </button>
          <button
            onClick={() => setSelectedTriangleType("obtuse")}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all shadow-sm ${
              selectedTriangleType === "obtuse"
                ? "bg-emerald-500 text-white transform scale-105"
                : "bg-slate-50 text-slate-600 hover:bg-slate-100"
            }`}
          >
            📐 Tam giác Tù
          </button>
        </div>

        {/* Khung vẽ SVG */}
        <div className="w-full max-w-sm h-64 bg-slate-50 rounded-2xl relative overflow-hidden flex items-center justify-center border border-slate-100">
          <svg width="300" height="240" viewBox="0 0 300 240" className="drop-shadow-md">
            {/* Tam giác Nhọn */}
            {selectedTriangleType === "acute" && (
              <motion.polygon
                points="150,40 50,200 250,200"
                fill="rgba(14, 165, 233, 0.15)"
                stroke="#0284c7"
                strokeWidth="4"
                strokeLinejoin="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.6 }}
              />
            )}

            {/* Tam giác Vuông */}
            {selectedTriangleType === "right" && (
              <>
                <motion.polygon
                  points="70,40 70,200 230,200"
                  fill="rgba(245, 158, 11, 0.15)"
                  stroke="#d97706"
                  strokeWidth="4"
                  strokeLinejoin="round"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.6 }}
                />
                {/* Ký hiệu góc vuông */}
                <motion.path
                  d="M 70 180 L 90 180 L 90 200"
                  fill="none"
                  stroke="#d97706"
                  strokeWidth="2"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.5 }}
                />
              </>
            )}

            {/* Tam giác Tù */}
            {selectedTriangleType === "obtuse" && (
              <motion.polygon
                points="90,40 160,200 270,200"
                fill="rgba(16, 185, 129, 0.15)"
                stroke="#059669"
                strokeWidth="4"
                strokeLinejoin="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.6 }}
              />
            )}

            {/* Các đỉnh */}
            <g className="text-xs font-bold font-sans fill-slate-700">
              {selectedTriangleType === "acute" && (
                <>
                  <text x="145" y="30">A</text>
                  <text x="35" y="210">B</text>
                  <text x="255" y="210">C</text>
                </>
              )}
              {selectedTriangleType === "right" && (
                <>
                  <text x="65" y="30">A</text>
                  <text x="55" y="210">B</text>
                  <text x="235" y="210">C</text>
                </>
              )}
              {selectedTriangleType === "obtuse" && (
                <>
                  <text x="85" y="30">A</text>
                  <text x="145" y="210">B</text>
                  <text x="275" y="210">C</text>
                </>
              )}
            </g>
          </svg>
        </div>

        {/* Chú thích mô tả */}
        <p className="mt-4 text-sm text-slate-500 bg-slate-50 border border-slate-100 rounded-xl p-3 text-center w-full max-w-md min-h-[4.5rem] flex items-center justify-center font-medium">
          {triangleDescriptions[selectedTriangleType]}
        </p>
      </div>
    );
  }

  // --- RENDER 2: ĐÁY VÀ CHIỀU CAO ---
  if (visualType === "height_explore") {
    // Tọa độ tam giác cố định: A(150, 50), B(60, 210), C(240, 210)
    // Đường cao:
    // Đỉnh A: xuống H(150, 210)
    // Đỉnh B: xuống K(196.7, 133.0)
    // Đỉnh C: xuống L(103.3, 133.0)
    
    return (
      <div className="bg-white/80 backdrop-blur-md rounded-2xl p-6 border border-sky-100 shadow-sm flex flex-col items-center">
        <h4 className="font-bold text-slate-700 mb-4 text-center">Chọn đỉnh để xem Đường cao và Cạnh đáy tương ứng:</h4>

        <div className="flex gap-2 mb-6 justify-center">
          <button
            onClick={() => setSelectedVertex("A")}
            className={`w-12 h-12 rounded-2xl font-bold transition-all shadow-sm flex items-center justify-center border text-sm ${
              selectedVertex === "A"
                ? "bg-rose-500 border-rose-500 text-white scale-110"
                : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100"
            }`}
          >
            Đỉnh A
          </button>
          <button
            onClick={() => setSelectedVertex("B")}
            className={`w-12 h-12 rounded-2xl font-bold transition-all shadow-sm flex items-center justify-center border text-sm ${
              selectedVertex === "B"
                ? "bg-rose-500 border-rose-500 text-white scale-110"
                : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100"
            }`}
          >
            Đỉnh B
          </button>
          <button
            onClick={() => setSelectedVertex("C")}
            className={`w-12 h-12 rounded-2xl font-bold transition-all shadow-sm flex items-center justify-center border text-sm ${
              selectedVertex === "C"
                ? "bg-rose-500 border-rose-500 text-white scale-110"
                : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100"
            }`}
          >
            Đỉnh C
          </button>
        </div>

        {/* Khung vẽ SVG */}
        <div className="w-full max-w-sm h-64 bg-slate-50 rounded-2xl relative overflow-hidden flex items-center justify-center border border-slate-100">
          <svg width="300" height="240" viewBox="0 0 300 240" className="drop-shadow-md">
            {/* Tam giác chính */}
            <polygon
              points="150,50 60,210 240,210"
              fill="rgba(14, 165, 233, 0.08)"
              stroke="#cbd5e1"
              strokeWidth="2"
              strokeLinejoin="round"
            />

            {/* highlight cạnh đáy tương ứng */}
            {selectedVertex === "A" && (
              <motion.line
                x1="60" y1="210" x2="240" y2="210"
                stroke="#0ea5e9" strokeWidth="5" strokeLinecap="round"
                initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              />
            )}
            {selectedVertex === "B" && (
              <motion.line
                x1="150" y1="50" x2="240" y2="210"
                stroke="#0ea5e9" strokeWidth="5" strokeLinecap="round"
                initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              />
            )}
            {selectedVertex === "C" && (
              <motion.line
                x1="150" y1="50" x2="60" y2="210"
                stroke="#0ea5e9" strokeWidth="5" strokeLinecap="round"
                initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              />
            )}

            {/* Vẽ đường cao động */}
            {selectedVertex === "A" && (
              <>
                <motion.line
                  x1="150" y1="50" x2="150" y2="210"
                  stroke="#f43f5e" strokeWidth="3" strokeDasharray="5,5"
                  initial={{ y2: 50 }} animate={{ y2: 210 }}
                  transition={{ duration: 0.5 }}
                />
                <motion.circle cx="150" cy="210" r="4" fill="#f43f5e" />
                <text x="145" y="225" className="text-[10px] font-bold font-sans fill-rose-600">H</text>
                {/* Ký hiệu vuông góc */}
                <path d="M 150 200 L 160 200 L 160 210" fill="none" stroke="#f43f5e" strokeWidth="1.5" />
              </>
            )}

            {selectedVertex === "B" && (
              <>
                <motion.line
                  x1="60" y1="210" x2="196.7" y2="133.0"
                  stroke="#f43f5e" strokeWidth="3" strokeDasharray="5,5"
                  initial={{ x2: 60, y2: 210 }} animate={{ x2: 196.7, y2: 133.0 }}
                  transition={{ duration: 0.5 }}
                />
                <motion.circle cx="196.7" cy="133" r="4" fill="#f43f5e" />
                <text x="204" y="132" className="text-[10px] font-bold font-sans fill-rose-600">K</text>
                {/* Ký hiệu vuông góc bằng cách xoay nhẹ */}
                <path d="M 196.7 133.0 L 188.0 117.8 L 178.0 123.4" fill="none" stroke="#f43f5e" strokeWidth="1.5" />
              </>
            )}

            {selectedVertex === "C" && (
              <>
                <motion.line
                  x1="240" y1="210" x2="103.3" y2="133.0"
                  stroke="#f43f5e" strokeWidth="3" strokeDasharray="5,5"
                  initial={{ x2: 240, y2: 210 }} animate={{ x2: 103.3, y2: 133.0 }}
                  transition={{ duration: 0.5 }}
                />
                <motion.circle cx="103.3" cy="133" r="4" fill="#f43f5e" />
                <text x="90" y="132" className="text-[10px] font-bold font-sans fill-rose-600">L</text>
                {/* Ký hiệu vuông góc */}
                <path d="M 103.3 133.0 L 112.0 117.8 L 122.0 123.4" fill="none" stroke="#f43f5e" strokeWidth="1.5" />
              </>
            )}

            {/* Các đỉnh nhãn */}
            <g className="text-xs font-bold font-sans fill-slate-700">
              <text x="145" y="40">A</text>
              <text x="45" y="215">B</text>
              <text x="245" y="215">C</text>
            </g>
          </svg>
        </div>

        {/* Chú thích chi tiết đáy - cao */}
        <div className="mt-4 w-full max-w-md bg-sky-50/50 border border-sky-100 rounded-xl p-3.5 flex flex-col gap-1 text-sm text-slate-700">
          {selectedVertex === "A" && (
            <>
              <p>📍 Đỉnh được chọn: <span className="font-bold text-rose-500">Đỉnh A</span></p>
              <p>📏 Đường cao: <span className="font-bold text-rose-500">AH</span> (đoạn thẳng vuông góc hạ xuống BC)</p>
              <p>📐 Cạnh đáy tương ứng: <span className="font-bold text-sky-600">BC</span></p>
            </>
          )}
          {selectedVertex === "B" && (
            <>
              <p>📍 Đỉnh được chọn: <span className="font-bold text-rose-500">Đỉnh B</span></p>
              <p>📏 Đường cao: <span className="font-bold text-rose-500">BK</span> (đoạn thẳng vuông góc hạ xuống AC)</p>
              <p>📐 Cạnh đáy tương ứng: <span className="font-bold text-sky-600">AC</span></p>
            </>
          )}
          {selectedVertex === "C" && (
            <>
              <p>📍 Đỉnh được chọn: <span className="font-bold text-rose-500">Đỉnh C</span></p>
              <p>📏 Đường cao: <span className="font-bold text-rose-500">CL</span> (đoạn thẳng vuông góc hạ xuống AB)</p>
              <p>📐 Cạnh đáy tương ứng: <span className="font-bold text-sky-600">AB</span></p>
            </>
          )}
        </div>
      </div>
    );
  }

  // --- RENDER 3: CẮT GHÉP HÌNH ---
  if (visualType === "cut_and_merge") {
    // Tọa độ tam giác chính ABC: (120, 50), (30, 210), (210, 210)
    // Đáy BC = 180, Cao AH = 160. H là (120, 210)
    //
    // Quy trình cắt ghép:
    // Ta có tam giác chính ABC (màu xanh lục nhạt) cố định.
    // Mảnh trái (ABH) và Mảnh phải (ACH) của tam giác thứ hai (màu cam)
    // - Trạng thái initial: Nằm đè lên tam giác chính, hoặc nằm riêng. Cho nằm đè lên để học sinh thấy 2 tam giác bằng nhau hoàn toàn.
    // - Trạng thái cut: Vẽ đường nét đứt đỏ AH và hiển thị vết cắt.
    // - Trạng thái merged:
    //   + Mảnh trái ABH xoay 180 độ quanh trung điểm AB. Trung điểm AB là ((120+30)/2, (50+210)/2) = (75, 130).
    //     Khi xoay 180 độ, đỉnh A(120, 50) -> B(30, 210), đỉnh B(30, 210) -> A(120, 50), đỉnh H(120, 210) -> H'(30, 50).
    //     Vị trí mới là tam giác vuông B A H' với H'(30, 50). Góc vuông tại H' và góc vuông tại B (cạnh BH' thẳng đứng).
    //   + Mảnh phải ACH xoay 180 độ quanh trung điểm AC. Trung điểm AC là ((120+210)/2, (50+210)/2) = (165, 130).
    //     Đỉnh A(120, 50) -> C(210, 210), đỉnh C(210, 210) -> A(120, 50), đỉnh H(120, 210) -> H''(210, 50).
    //     Vị trí mới là tam giác vuông C A H'' với H''(210, 50). Góc vuông tại H'' và góc vuông tại C.
    //   + Kết quả là tạo ra hình chữ nhật H' H'' C B có chiều dài là đáy BC (180), chiều cao là H'B (160 - chiều cao tam giác).

    return (
      <div className="bg-white/80 backdrop-blur-md rounded-2xl p-6 border border-sky-100 shadow-sm flex flex-col items-center">
        <h4 className="font-bold text-slate-700 mb-4 text-center">Hoạt ảnh cắt ghép 2 tam giác thành 1 hình chữ nhật:</h4>

        <div className="flex gap-2 mb-6 justify-center">
          <button
            onClick={() => setMergeStep("initial")}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all border ${
              mergeStep === "initial"
                ? "bg-slate-700 border-slate-700 text-white scale-105"
                : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100"
            }`}
          >
            🔄 Reset hình dạng
          </button>
          <button
            onClick={() => setMergeStep("cut")}
            disabled={mergeStep === "merged"}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all border ${
              mergeStep === "cut"
                ? "bg-amber-500 border-amber-500 text-white scale-105"
                : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100 disabled:opacity-40"
            }`}
          >
            ✂️ Cắt theo đường cao
          </button>
          <button
            onClick={() => setMergeStep("merged")}
            disabled={mergeStep === "initial"}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all border ${
              mergeStep === "merged"
                ? "bg-emerald-500 border-emerald-500 text-white scale-105"
                : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100 disabled:opacity-40"
            }`}
          >
            🧩 Ghép thành Hình chữ nhật
          </button>
        </div>

        {/* Khung vẽ SVG */}
        <div className="w-full max-w-sm h-64 bg-slate-50 rounded-2xl relative overflow-hidden flex items-center justify-center border border-slate-100">
          <svg width="260" height="240" viewBox="0 0 260 240" className="drop-shadow-sm">
            {/* Tam giác I (Cố định, màu xanh lục) */}
            <polygon
              points="130,50 40,210 220,210"
              fill="rgba(16, 185, 129, 0.2)"
              stroke="#059669"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            
            {/* Mảnh 1 (ABH - màu vàng cam) */}
            <motion.polygon
              points="130,50 40,210 130,210"
              fill="rgba(245, 158, 11, 0.3)"
              stroke="#d97706"
              strokeWidth="2"
              animate={
                mergeStep === "merged"
                  ? {
                      // Quay 180 độ quanh trung điểm AB (85, 130)
                      rotate: 180,
                      x: -5,
                      y: 0,
                    }
                  : { rotate: 0, x: 0, y: 0 }
              }
              style={{ transformOrigin: "85px 130px" }}
              transition={{ duration: 1 }}
            />

            {/* Mảnh 2 (ACH - màu vàng cam) */}
            <motion.polygon
              points="130,50 220,210 130,210"
              fill="rgba(245, 158, 11, 0.3)"
              stroke="#d97706"
              strokeWidth="2"
              animate={
                mergeStep === "merged"
                  ? {
                      // Quay 180 độ quanh trung điểm AC (175, 130)
                      rotate: -180,
                      x: 5,
                      y: 0,
                    }
                  : { rotate: 0, x: 0, y: 0 }
              }
              style={{ transformOrigin: "175px 130px" }}
              transition={{ duration: 1 }}
            />

            {/* Đường nét đứt thể hiện vết cắt */}
            {(mergeStep === "cut" || mergeStep === "initial") && (
              <motion.line
                x1="130" y1="50" x2="130" y2="210"
                stroke="#ef4444" strokeWidth="2.5"
                strokeDasharray={mergeStep === "cut" ? "5,5" : "none"}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              />
            )}

            {/* Nhãn ký hiệu góc/cạnh khi đã ghép thành hình chữ nhật */}
            {mergeStep === "merged" && (
              <>
                {/* Đoạn kích thước Chiều cao h */}
                <line x1="28" y1="50" x2="28" y2="210" stroke="#f43f5e" strokeWidth="1.5" />
                <line x1="23" y1="50" x2="33" y2="50" stroke="#f43f5e" strokeWidth="1.5" />
                <line x1="23" y1="210" x2="33" y2="210" stroke="#f43f5e" strokeWidth="1.5" />
                <text x="15" y="135" className="text-[11px] font-bold font-sans fill-rose-500">h</text>
                
                {/* Đoạn kích thước Cạnh đáy a */}
                <line x1="40" y1="225" x2="220" y2="225" stroke="#0284c7" strokeWidth="1.5" />
                <line x1="40" y1="220" x2="40" y2="230" stroke="#0284c7" strokeWidth="1.5" />
                <line x1="220" y1="220" x2="220" y2="230" stroke="#0284c7" strokeWidth="1.5" />
                <text x="127" y="238" className="text-[11px] font-bold font-sans fill-sky-600 text-center">a</text>
              </>
            )}

            {/* Nhãn các đỉnh */}
            <g className="text-xs font-bold font-sans fill-slate-700 select-none">
              <text x="125" y="42">A</text>
              <text x="25" y="215">B</text>
              <text x="225" y="215">C</text>
              {mergeStep !== "merged" && <text x="125" y="222">H</text>}
            </g>
          </svg>
        </div>

        {/* Phân tích mô tả từng bước */}
        <div className="mt-4 text-sm text-slate-600 bg-slate-50 border border-slate-100 rounded-xl p-3 w-full max-w-md text-center min-h-[5.5rem] flex items-center justify-center font-medium">
          {mergeStep === "initial" && (
            <p>Ta có 2 hình tam giác bằng nhau (Xanh và Cam). Chúng xếp đè lên nhau.</p>
          )}
          {mergeStep === "cut" && (
            <p className="text-amber-600">Đường cao màu đỏ chia hình tam giác màu cam thành 2 nửa vuông bằng nhau. Click nút tiếp theo để xem điều kỳ diệu!</p>
          )}
          {mergeStep === "merged" && (
            <div className="text-emerald-700 text-left space-y-1 text-xs md:text-sm">
              <p>✨ Kìa! Chúng ghép lại thành <strong>Hình chữ nhật</strong>!</p>
              <p>📏 Chiều dài bằng cạnh đáy <span className="font-bold text-sky-600">a</span>.</p>
              <p>📐 Chiều rộng bằng chiều cao <span className="font-bold text-rose-500">h</span>.</p>
              <div className="flex items-center flex-wrap gap-1">
                <span>💡 Diện tích hình chữ nhật là </span>
                <MathRenderer math="a \times h" />
                <span>. Suy ra diện tích một tam giác là </span>
                <MathRenderer math="\frac{a \times h}{2}" />
                <span>.</span>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // --- RENDER 4: CÔNG THỨC & TÍNH TOÁN ĐỘNG ---
  if (visualType === "formula") {
    const area = (baseValue * heightValue) / 2;

    return (
      <div className="bg-white/80 backdrop-blur-md rounded-2xl p-6 border border-sky-100 shadow-sm flex flex-col items-center w-full max-w-md mx-auto">
        <h4 className="font-bold text-slate-700 mb-4 text-center">Bảng Tính Diện Tích Tam Giác Tự Động</h4>

        {/* Ô nhập liệu */}
        <div className="grid grid-cols-2 gap-4 w-full mb-6">
          <div className="space-y-1">
            <label className="text-xs font-bold text-sky-600 block">Độ dài Đáy (a) - cm</label>
            <input
              type="number"
              min="1"
              max="20"
              value={baseValue}
              onChange={(e) => setBaseValue(Math.max(1, Math.min(20, parseInt(e.target.value) || 1)))}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm font-semibold text-slate-700 focus:outline-none focus:border-sky-400"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-bold text-rose-500 block">Chiều cao (h) - cm</label>
            <input
              type="number"
              min="1"
              max="20"
              value={heightValue}
              onChange={(e) => setHeightValue(Math.max(1, Math.min(20, parseInt(e.target.value) || 1)))}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm font-semibold text-slate-700 focus:outline-none focus:border-rose-400"
            />
          </div>
        </div>

        {/* Tam giác co giãn theo slider */}
        <div className="w-full h-36 bg-slate-50 rounded-2xl relative flex items-center justify-center border border-slate-100 mb-6">
          {/* Tỷ lệ co giãn: 150px ứng với 10cm */}
          {/* Đáy a: x từ (130 - a*7.5) đến (130 + a*7.5) */}
          {/* Cao h: đỉnh A có y = (180 - h*7.5) */}
          <svg width="260" height="150" className="drop-shadow-sm">
            {/* Tam giác thay đổi kích thước */}
            <motion.polygon
              points={`130,${120 - heightValue * 5} ${130 - baseValue * 5},120 ${130 + baseValue * 5},120`}
              fill="rgba(244, 63, 94, 0.1)"
              stroke="#f43f5e"
              strokeWidth="3"
              strokeLinejoin="round"
              layout
              transition={{ type: "spring", stiffness: 100 }}
            />
            {/* Đường cao */}
            <motion.line
              x1="130" y1={120 - heightValue * 5} x2="130" y2="120"
              stroke="#64748b" strokeWidth="2" strokeDasharray="3,3"
              layout
              transition={{ type: "spring", stiffness: 100 }}
            />
            
            {/* Ký hiệu đáy */}
            <text x="130" y="135" className="text-[10px] font-bold fill-sky-600 text-center font-sans" textAnchor="middle">
              đáy a = {baseValue} cm
            </text>
            
            {/* Ký hiệu cao */}
            <text x="140" y={120 - (heightValue * 5) / 2} className="text-[10px] font-bold fill-slate-500 font-sans">
              h = {heightValue} cm
            </text>
          </svg>
        </div>

        {/* Lời giải chi tiết */}
        <div className="w-full bg-emerald-50/60 border border-emerald-100 rounded-2xl p-4 space-y-3">
          <div className="text-xs font-bold text-emerald-700 uppercase tracking-wider">Phép tính trực quan:</div>
          <div className="flex flex-col gap-2 font-medium text-slate-700 text-sm">
            <div>Áp dụng công thức tính diện tích hình tam giác:</div>
            <MathRenderer math="S = \frac{a \times h}{2}" block className="text-lg text-emerald-800" />
            <div>Thay các số đo vào công thức:</div>
            <MathRenderer 
              math={`S = \\frac{${baseValue} \\times ${heightValue}}{2} = \\frac{${baseValue * heightValue}}{2} = ${area}\\text{ (cm}^2\\text{)}`} 
              block 
              className="text-lg text-emerald-800 font-bold"
            />
            <div className="text-center font-semibold text-emerald-800 bg-emerald-100/50 py-1.5 rounded-xl mt-1">
              Đáp số: {area} cm²
            </div>
          </div>
        </div>
      </div>
    );
  }

  return null;
}
