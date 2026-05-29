"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, ArrowRight, Award, BookOpen } from "lucide-react";
import { Lesson } from "@/lib/types";
import MathRenderer from "./MathRenderer";
import GeometrySimulation from "./GeometrySimulation";

interface LessonSummaryProps {
  lesson: Lesson;
  onComplete: () => void;
}

export default function LessonSummary({ lesson, onComplete }: LessonSummaryProps) {
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);
  const [direction, setDirection] = useState(0); // -1: slide trước, 1: slide sau

  const slides = lesson.content.slides || [];
  const currentSlide = slides[currentSlideIndex];

  const handleNext = () => {
    if (currentSlideIndex < slides.length - 1) {
      setDirection(1);
      setCurrentSlideIndex((prev) => prev + 1);
    } else {
      // Khi đã học xong slide cuối
      onComplete();
    }
  };

  const handlePrev = () => {
    if (currentSlideIndex > 0) {
      setDirection(-1);
      setCurrentSlideIndex((prev) => prev - 1);
    }
  };

  // Định nghĩa animation cho chuyển slide dạng trượt
  const slideVariants = {
    enter: (dir: number) => ({
      x: dir > 0 ? 100 : -100,
      opacity: 0
    }),
    center: {
      x: 0,
      opacity: 1,
      transition: { duration: 0.35, ease: "easeInOut" as const }
    },
    exit: (dir: number) => ({
      x: dir > 0 ? -100 : 100,
      opacity: 0,
      transition: { duration: 0.3, ease: "easeInOut" as const }
    })
  };

  // Helper để format nội dung slide hỗ trợ xuống dòng
  const renderSlideContent = (text: string) => {
    return text.split("\n").map((line, idx) => {
      // Nhận diện định dạng in đậm đơn giản **text**
      const boldRegex = /\*\*(.*?)\*\*/g;
      const parts = [];
      let lastIndex = 0;
      let match;

      while ((match = boldRegex.exec(line)) !== null) {
        if (match.index > lastIndex) {
          parts.push(line.substring(lastIndex, match.index));
        }
        parts.push(<strong key={match.index} className="text-slate-800 font-bold">{match[1]}</strong>);
        lastIndex = boldRegex.lastIndex;
      }

      if (lastIndex < line.length) {
        parts.push(line.substring(lastIndex));
      }

      return (
        <p key={idx} className="text-slate-600 text-sm md:text-base leading-relaxed mb-3">
          {parts.length > 0 ? parts : line}
        </p>
      );
    });
  };

  if (slides.length === 0) {
    return (
      <div className="text-center p-8 bg-white rounded-3xl border border-slate-100">
        <p className="text-slate-500 font-medium">Chưa có nội dung lý thuyết cho bài học này.</p>
      </div>
    );
  }

  // Tỷ lệ tiến độ học tập trong bài thuyết học
  const progressPercentage = ((currentSlideIndex + 1) / slides.length) * 100;

  return (
    <div className="flex flex-col gap-6 max-w-4xl mx-auto">
      {/* 1. Header bài học & Tiến độ */}
      <div className="bg-white rounded-2xl p-4 md:p-6 border border-slate-100 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-sky-500 text-white flex items-center justify-center shadow-md shadow-sky-500/20">
            <BookOpen className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xs font-bold text-sky-500 uppercase tracking-wider">Học lý thuyết</span>
            <h2 className="font-bold text-slate-800 text-base md:text-lg leading-tight">{lesson.title}</h2>
          </div>
        </div>

        {/* Tiến trình học tập dạng thanh ngang */}
        <div className="flex flex-col gap-1.5 min-w-[8rem] md:min-w-[12rem]">
          <div className="flex justify-between text-xs font-bold text-slate-500">
            <span>Tiến độ lý thuyết</span>
            <span>{currentSlideIndex + 1} / {slides.length}</span>
          </div>
          <div className="h-3 w-full bg-slate-100 rounded-full overflow-hidden">
            <motion.div 
              className="h-full bg-sky-500 rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${progressPercentage}%` }}
              transition={{ duration: 0.3 }}
            />
          </div>
        </div>
      </div>

      {/* 2. Khung nội dung slide (Sử dụng AnimatePresence để tạo hiệu ứng chuyển slide) */}
      <div className="grid md:grid-cols-12 gap-6 items-stretch min-h-[25rem]">
        {/* Cột 1: Nội dung văn bản & Thuyết học (Cột 5/12 hoặc 6/12) */}
        <div className="md:col-span-6 bg-white rounded-3xl p-6 md:p-8 border border-slate-100 shadow-sm flex flex-col justify-between">
          <div className="relative overflow-hidden flex-1 flex flex-col">
            <AnimatePresence mode="wait" custom={direction}>
              <motion.div
                key={currentSlideIndex}
                custom={direction}
                variants={slideVariants}
                initial="enter"
                animate="center"
                exit="exit"
                className="flex-1 flex flex-col justify-center"
              >
                {/* Tiêu đề slide */}
                <h3 className="text-lg md:text-xl font-extrabold text-slate-800 mb-4 border-b border-slate-50 pb-2 flex items-center gap-2">
                  <span className="text-sky-500">●</span> {currentSlide.title}
                </h3>
                
                {/* Nội dung giảng giải */}
                <div className="flex-1 overflow-y-auto max-h-[16rem] pr-2">
                  {renderSlideContent(currentSlide.content)}
                </div>

                {/* Công thức LaTeX nếu có */}
                {currentSlide.latex && (
                  <div className="mt-4 p-4 bg-sky-50/50 rounded-2xl border border-sky-100">
                    <p className="text-xs font-bold text-sky-600 mb-1">Công thức cốt lõi:</p>
                    <MathRenderer math={currentSlide.latex} block className="text-xl md:text-2xl text-sky-800" />
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Nút điều hướng Slide */}
          <div className="flex items-center justify-between border-t border-slate-100 pt-6 mt-4">
            <button
              onClick={handlePrev}
              disabled={currentSlideIndex === 0}
              className="btn bg-slate-50 border border-slate-200 text-slate-600 hover:bg-slate-100 disabled:opacity-40 disabled:hover:bg-slate-50 flex items-center gap-2 px-4 py-2.5 rounded-2xl text-sm font-bold transition-all"
            >
              <ArrowLeft className="w-4 h-4" /> Trước
            </button>

            <button
              onClick={handleNext}
              className={`btn flex items-center gap-2 px-5 py-2.5 rounded-2xl text-sm font-bold text-white transition-all shadow-md ${
                currentSlideIndex === slides.length - 1
                  ? "bg-emerald-500 hover:bg-emerald-600 shadow-emerald-500/20"
                  : "bg-sky-500 hover:bg-sky-600 shadow-sky-500/20"
              }`}
            >
              {currentSlideIndex === slides.length - 1 ? (
                <>
                  Luyện tập <Award className="w-4 h-4" />
                </>
              ) : (
                <>
                  Tiếp theo <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        </div>

        {/* Cột 2: Hình vẽ/Mô phỏng trực quan tương tác (Cột 6/12) */}
        <div className="md:col-span-6 flex flex-col">
          {currentSlide.visual_type && currentSlide.visual_type !== "text_only" ? (
            <GeometrySimulation 
              visualType={currentSlide.visual_type as "geometry_types" | "height_explore" | "cut_and_merge" | "formula"} 
            />
          ) : (
            // Nếu không có visual đặc biệt, hiển thị banner giới thiệu đẹp mắt
            <div className="bg-gradient-to-br from-sky-50 to-indigo-50 border border-sky-100/50 rounded-3xl p-8 flex flex-col items-center justify-center text-center flex-1">
              <div className="w-20 h-20 rounded-3xl bg-white flex items-center justify-center shadow-lg shadow-sky-500/5 mb-4">
                <BookOpen className="w-10 h-10 text-sky-500" />
              </div>
              <h4 className="font-extrabold text-slate-800 text-lg mb-2">Bài học toán học lý thú</h4>
              <p className="text-slate-500 text-sm max-w-xs leading-relaxed">
                Đọc kỹ lý thuyết bên trái để hiểu bài tốt hơn nhé bé yêu!
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
