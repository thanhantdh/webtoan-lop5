"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  CheckCircle2, 
  XCircle, 
  HelpCircle, 
  Award, 
  ArrowRight, 
  RefreshCw, 
  Lightbulb, 
  BookOpen, 
  Star,
  Check,
  ChevronRight
} from "lucide-react";
import { Exercise, ExerciseResult, User } from "@/lib/types";
import { submitExercise } from "@/lib/api";
import MathRenderer from "./MathRenderer";

interface InteractiveExerciseProps {
  exercises: Exercise[];
  lessonId: number;
  onFinished: (earnedPoints: number) => void;
}

export default function InteractiveExercise({ exercises, lessonId, onFinished }: InteractiveExerciseProps) {
  const [user, setUser] = useState<User | null>(null);
  const [currentIdx, setCurrentIdx] = useState(0);
  
  // State quản lý câu trả lời hiện tại
  const [selectedOptionId, setSelectedOptionId] = useState<string>(""); // trắc nghiệm
  const [fillBlankValue, setFillBlankValue] = useState<string>(""); // điền số
  
  // State cho Click-to-Move (drag_drop)
  const [selectedSourceItem, setSelectedSourceItem] = useState<string | null>(null); // item đang chọn bên trái
  // Lưu trữ cặp ghép: { [itemId]: targetId }
  const [dragDropMatches, setDragDropMatches] = useState<Record<string, string>>({});

  // Trạng thái chấm điểm
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [resultData, setResultData] = useState<ExerciseResult | null>(null);
  
  // Gợi ý & Thử lại
  const [attempts, setAttempts] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  // Điểm tích lũy trong lượt làm bài
  const [totalEarnedPoints, setTotalEarnedPoints] = useState(0);

  const currentExercise = exercises[currentIdx];
  console.log("DEBUG: currentExercise is:", currentExercise);

  useEffect(() => {
    const storedUser = localStorage.getItem("toan5_user");
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, []);

  // Reset các state khi chuyển câu hỏi
  useEffect(() => {
    setSelectedOptionId("");
    setFillBlankValue("");
    setSelectedSourceItem(null);
    setDragDropMatches({});
    setIsSubmitted(false);
    setIsCorrect(false);
    setResultData(null);
    setAttempts(0);
    setShowHint(false);
    setError("");
  }, [currentIdx]);

  if (!currentExercise) {
    return (
      <div className="text-center p-8 bg-white rounded-3xl border border-slate-100 max-w-md mx-auto">
        <HelpCircle className="w-12 h-12 text-slate-400 mx-auto mb-3" />
        <p className="text-slate-500 font-semibold">Chưa có bài tập cho bài học này.</p>
      </div>
    );
  }

  // --- XỬ LÝ CLICK-TO-MOVE (DRAG & DROP) ---
  const handleSourceItemClick = (itemId: string) => {
    if (isSubmitted) return;
    setSelectedSourceItem(itemId === selectedSourceItem ? null : itemId);
  };

  const handleTargetClick = (targetId: string) => {
    if (isSubmitted || !selectedSourceItem) return;
    
    // Gán item đang chọn cho target vừa click
    setDragDropMatches((prev) => {
      const updated = { ...prev };
      
      // Xóa gán cũ nếu target này đã được gán cho item khác
      Object.keys(updated).forEach((key) => {
        if (updated[key] === targetId) {
          delete updated[key];
        }
      });

      updated[selectedSourceItem] = targetId;
      return updated;
    });

    // Bỏ chọn nguồn sau khi gán
    setSelectedSourceItem(null);
  };

  const handleClearMatch = (itemId: string) => {
    if (isSubmitted) return;
    setDragDropMatches((prev) => {
      const updated = { ...prev };
      delete updated[itemId];
      return updated;
    });
  };

  // --- SUBMIT BÀI TẬP ---
  const handleSubmit = async () => {
    if (isSubmitted || !user) return;
    setIsLoading(false);
    setError("");

    // Chuẩn bị payload câu trả lời dựa trên loại câu hỏi
    let answerPayload: any = null;
    if (currentExercise.question_type === "multiple_choice") {
      if (!selectedOptionId) {
        setError("Bé hãy chọn một đáp án nhé!");
        return;
      }
      answerPayload = selectedOptionId;
    } else if (currentExercise.question_type === "fill_blank") {
      if (!fillBlankValue.trim()) {
        setError("Bé hãy điền kết quả vào ô trống nhé!");
        return;
      }
      answerPayload = fillBlankValue.trim();
    } else if (currentExercise.question_type === "drag_drop") {
      // Kiểm tra xem đã ghép đủ tất cả các mảnh chưa
      const itemsCount = (currentExercise.options as any)?.items?.length || 0;
      if (Object.keys(dragDropMatches).length < itemsCount) {
        setError("Bé hãy nối đầy đủ tất cả các cặp nhé!");
        return;
      }
      answerPayload = dragDropMatches;
    }

    try {
      setIsLoading(true);
      const result = await submitExercise(currentExercise.id, user.id, answerPayload);
      const res = result as ExerciseResult;
      
      setResultData(res);
      setIsCorrect(res.is_correct);
      setIsSubmitted(true);

      if (res.is_correct) {
        setTotalEarnedPoints((prev) => prev + res.points_earned);
        // Cập nhật điểm của user ở localStorage
        const updatedUser = {
          ...user,
          points: res.total_points
        };
        localStorage.setItem("toan5_user", JSON.stringify(updatedUser));
      } else {
        setAttempts((prev) => prev + 1);
      }
    } catch (err: any) {
      console.error("Lỗi nộp bài:", err);
      setError(err?.detail || "Không thể kết nối đến server để chấm điểm.");
    } finally {
      setIsLoading(false);
    }
  };

  // --- THỬ LẠI ---
  const handleRetry = () => {
    setIsSubmitted(false);
    setResultData(null);
    setError("");
    setSelectedSourceItem(null);
    // Nếu sai lần 1, tự động mở gợi ý
    setShowHint(true);
  };

  // --- CHUYỂN CÂU HỎI ---
  const handleNextQuestion = () => {
    if (currentIdx < exercises.length - 1) {
      setCurrentIdx((prev) => prev + 1);
    } else {
      // Đã làm hết tất cả các bài tập
      onFinished(totalEarnedPoints);
    }
  };

  return (
    <div className="max-w-2xl mx-auto flex flex-col gap-6">
      {/* 1. Header & Tiến trình câu hỏi */}
      <div className="bg-white rounded-2xl p-4 md:p-5 border border-slate-100 shadow-sm flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-500 text-white flex items-center justify-center shadow-md shadow-amber-500/20">
            <HelpCircle className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xs font-bold text-amber-500 uppercase tracking-wider">Thực hành luyện tập</span>
            <h3 className="font-extrabold text-slate-800 text-sm md:text-base leading-tight">Bài tập cày điểm</h3>
          </div>
        </div>

        {/* Tiến độ bài tập */}
        <div className="flex items-center gap-3">
          <span className="text-xs font-bold text-slate-500">
            Câu {currentIdx + 1} / {exercises.length}
          </span>
          <div className="flex gap-1">
            {exercises.map((_, i) => (
              <div 
                key={i} 
                className={`w-5 h-2.5 rounded-full transition-all duration-300 ${
                  i === currentIdx 
                    ? "bg-amber-500 w-8" 
                    : i < currentIdx 
                    ? "bg-emerald-500" 
                    : "bg-slate-100"
                }`}
              />
            ))}
          </div>
        </div>
      </div>

      {/* 2. Hộp Đề bài */}
      <div className="bg-white rounded-3xl p-6 md:p-8 border border-slate-100 shadow-sm space-y-6">
        <div className="text-slate-800 font-extrabold text-base md:text-lg leading-relaxed">
          <MathRenderer math={currentExercise.question_text} />
        </div>

        {/* --- DẠNG 1: TRẮC NGHIỆM --- */}
        {currentExercise.question_type === "multiple_choice" && (
          <div className="grid gap-3.5 mt-4">
            {(currentExercise.options as any[])?.map((option) => {
              const isSelected = selectedOptionId === option.id;
              
              // CSS màu sắc cho feedback
              let cardStyle = "border-slate-100 bg-slate-50/50 hover:bg-slate-50 hover:border-slate-200 text-slate-700 cursor-pointer";
              if (isSelected) {
                cardStyle = "border-sky-500 bg-sky-50 text-sky-700 font-bold scale-[1.01] shadow-sm";
              }
              if (isSubmitted) {
                const isCorrectOption = option.id === (resultData?.correct_answer as any)?.answer;
                if (isCorrectOption) {
                  cardStyle = "border-emerald-500 bg-emerald-50 text-emerald-700 font-bold cursor-default shadow-sm shadow-emerald-500/5";
                } else if (isSelected && !isCorrect) {
                  cardStyle = "border-rose-500 bg-rose-50 text-rose-700 font-bold cursor-default";
                } else {
                  cardStyle = "border-slate-100 bg-slate-50/30 text-slate-400 opacity-60 cursor-default";
                }
              }

              return (
                <div
                  key={option.id}
                  onClick={() => !isSubmitted && setSelectedOptionId(option.id)}
                  className={`p-4 rounded-2xl border-2 flex items-center gap-3.5 transition-all select-none ${cardStyle}`}
                >
                  <span className={`w-8 h-8 rounded-xl font-black text-sm flex items-center justify-center border-2 ${
                    isSelected 
                      ? "bg-sky-500 border-sky-500 text-white" 
                      : isSubmitted && option.id === (resultData?.correct_answer as any)?.answer
                      ? "bg-emerald-500 border-emerald-500 text-white"
                      : isSubmitted && isSelected && !isCorrect
                      ? "bg-rose-500 border-rose-500 text-white"
                      : "bg-white border-slate-200 text-slate-500 group-hover:border-slate-300"
                  }`}>
                    {option.id}
                  </span>
                  <span className="text-sm md:text-base font-semibold">{option.text}</span>
                </div>
              );
            })}
          </div>
        )}

        {/* --- DẠNG 2: ĐIỀN KẾT QUẢ --- */}
        {currentExercise.question_type === "fill_blank" && (
          <div className="mt-4 flex flex-col items-center gap-4 max-w-sm mx-auto">
            <div className="flex items-center gap-3 w-full">
              <input
                type="text"
                value={fillBlankValue}
                onChange={(e) => !isSubmitted && setFillBlankValue(e.target.value)}
                disabled={isSubmitted}
                placeholder="Nhập đáp án số..."
                className={`w-full px-5 py-4 rounded-2xl border-3 text-center text-xl font-bold focus:outline-none transition-all ${
                  isSubmitted
                    ? isCorrect
                      ? "border-emerald-500 bg-emerald-50 text-emerald-700 font-black shadow-sm"
                      : "border-rose-500 bg-rose-50 text-rose-700 font-black"
                    : "border-slate-200 focus:border-amber-400 focus:ring-4 focus:ring-amber-100 bg-slate-50 text-slate-700 placeholder:text-slate-300"
                }`}
              />
              {/* Đơn vị đo hiển thị bên cạnh */}
              {(currentExercise.options as any)?.unit && (
                <span className="text-lg font-black text-slate-500 bg-slate-100 px-4 py-3 rounded-2xl border border-slate-200 select-none">
                  {(currentExercise.options as any).unit}
                </span>
              )}
            </div>
            
            {/* Hiển thị đáp án đúng nếu sai */}
            {isSubmitted && !isCorrect && (
              <p className="text-xs font-bold text-rose-500">
                Đáp án đúng của hệ thống: <span className="bg-rose-100 px-2 py-0.5 rounded-lg font-mono text-sm">{(resultData?.correct_answer as any)?.answer}</span>
              </p>
            )}
          </div>
        )}

        {/* --- DẠNG 3: KÉO THẢ / CHỌN GHÉP (CLICK-TO-MOVE) --- */}
        {currentExercise.question_type === "drag_drop" && (
          <div className="mt-4 grid md:grid-cols-2 gap-6 select-none">
            {/* Cột trái: Danh sách các câu hỏi/mảnh ghép cần ghép */}
            <div className="space-y-3">
              <div className="text-xs font-bold text-slate-400 uppercase tracking-wider pl-1">Cột câu hỏi:</div>
              {((currentExercise.options as any)?.items as any[])?.map((item) => {
                const isAssigned = dragDropMatches[item.id] !== undefined;
                const isCurrentlySelected = selectedSourceItem === item.id;
                
                let styleStr = "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 cursor-pointer";
                if (isCurrentlySelected) {
                  styleStr = "border-sky-500 bg-sky-50 text-sky-700 font-bold scale-[1.01] shadow-sm";
                } else if (isAssigned) {
                  styleStr = "border-emerald-100 bg-emerald-50/30 text-slate-400 opacity-60";
                }
                if (isSubmitted) {
                  styleStr = "border-slate-100 bg-slate-50/10 text-slate-400 opacity-50 cursor-default";
                }

                return (
                  <div
                    key={item.id}
                    onClick={() => !isAssigned && handleSourceItemClick(item.id)}
                    className={`p-3.5 rounded-2xl border-2 transition-all text-xs font-bold flex items-center justify-between gap-2 ${styleStr}`}
                  >
                    <span>{item.text}</span>
                    {isAssigned && !isSubmitted && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleClearMatch(item.id);
                        }}
                        className="p-1 rounded-lg hover:bg-red-100 text-rose-500 transition-colors"
                      >
                        ✕
                      </button>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Cột phải: Danh sách các ô chứa kết quả đích */}
            <div className="space-y-3">
              <div className="text-xs font-bold text-slate-400 uppercase tracking-wider pl-1">Cột diện tích:</div>
              {((currentExercise.options as any)?.targets as any[])?.map((target) => {
                // Tìm xem item nào đang được gán cho target này
                const assignedItemId = Object.keys(dragDropMatches).find(
                  (key) => dragDropMatches[key] === target.id
                );
                const assignedItem = assignedItemId
                  ? ((currentExercise.options as any).items as any[]).find((i) => i.id === assignedItemId)
                  : null;

                // Xác định màu sắc chấm điểm
                let targetStyle = "border-dashed border-slate-300 bg-white text-slate-500 hover:border-sky-400 hover:bg-sky-50/20 cursor-pointer";
                
                if (selectedSourceItem) {
                  targetStyle = "border-dashed border-sky-400 bg-sky-50/30 text-sky-600 animate-pulse cursor-pointer hover:border-sky-500";
                }
                
                if (assignedItem) {
                  targetStyle = "border-solid border-sky-200 bg-sky-50/50 text-sky-700 font-extrabold cursor-pointer";
                }

                if (isSubmitted) {
                  // Kiểm tra xem gán này có đúng không
                  const correctPositions = (resultData?.correct_answer as any)?.positions || {};
                  const isMatchCorrect = assignedItemId && correctPositions[assignedItemId] === target.id;
                  
                  if (isMatchCorrect) {
                    targetStyle = "border-solid border-emerald-500 bg-emerald-50 text-emerald-700 font-extrabold cursor-default";
                  } else {
                    targetStyle = "border-solid border-rose-500 bg-rose-50 text-rose-700 font-extrabold cursor-default";
                  }
                }

                return (
                  <div
                    key={target.id}
                    onClick={() => handleTargetClick(target.id)}
                    className={`min-h-[3.8rem] p-3 rounded-2xl border-3 flex flex-col justify-center gap-1.5 transition-all text-center select-none ${targetStyle}`}
                  >
                    {/* Nhãn kết quả diện tích */}
                    <div className="text-sm font-black tracking-wide">{target.label}</div>
                    
                    {/* Hiển thị item được ghép vào */}
                    {assignedItem && (
                      <div className={`text-[10px] px-2 py-1.5 rounded-lg border text-left flex justify-between items-center ${
                        isSubmitted
                          ? "bg-white/60 border-transparent text-slate-500"
                          : "bg-white border-sky-200 text-sky-700"
                      }`}>
                        <span className="truncate max-w-[10rem]">{assignedItem.text}</span>
                        {isSubmitted && (
                          <span className="font-extrabold ml-1">
                            {isSubmitted && ((resultData?.correct_answer as any)?.positions[assignedItemId || ""] === target.id) ? "✓" : "✕"}
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* --- KHỐI LỖI PHÁT SINH KHI CHƯA CHỌN ĐÁP ÁN --- */}
        {error && (
          <div className="p-3 bg-red-50 border border-red-200 text-red-600 rounded-2xl text-xs font-semibold text-center animate-shake">
            ⚠️ {error}
          </div>
        )}

        {/* --- KHỐI ĐIỀU KHIỂN & SUBMIT --- */}
        {!isSubmitted && (
          <div className="flex justify-end pt-4">
            <button
              onClick={handleSubmit}
              disabled={isLoading}
              className="px-6 py-3 bg-amber-500 hover:bg-amber-600 text-white rounded-2xl text-sm font-black transition-all shadow-md shadow-amber-500/10 flex items-center gap-2"
            >
              {isLoading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  Nộp bài chấm điểm ✏️
                </>
              )}
            </button>
          </div>
        )}
      </div>

      {/* 3. Phản hồi kết quả (Feedback) */}
      <AnimatePresence>
        {isSubmitted && resultData && (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className={`rounded-3xl p-6 border shadow-sm ${
              isCorrect
                ? "bg-emerald-50/80 border-emerald-100 text-emerald-800"
                : "bg-rose-50/80 border-rose-100 text-rose-800"
            }`}
          >
            <div className="flex items-start gap-4">
              {/* Icon kết quả */}
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 border ${
                isCorrect 
                  ? "bg-emerald-500 border-emerald-500 text-white" 
                  : "bg-rose-500 border-rose-500 text-white"
              }`}>
                {isCorrect ? <CheckCircle2 className="w-6 h-6" /> : <XCircle className="w-6 h-6" />}
              </div>

              {/* Chi tiết phản hồi */}
              <div className="flex-1 space-y-3.5">
                <div>
                  <h4 className="font-extrabold text-base md:text-lg">
                    {isCorrect ? "🎉 Xuất sắc quá bé ơi!" : "😢 Gần đúng rồi, thử lại nhé!"}
                  </h4>
                  <p className="text-xs font-semibold opacity-85 mt-0.5">
                    {isCorrect 
                      ? `Chúc mừng bé đã được cộng +${resultData.points_earned} điểm thưởng!` 
                      : attempts >= 2 
                      ? "Bé đã hết lượt thử lại. Hãy xem lời giải chi tiết bên dưới nhé." 
                      : `Bé đã sai lần ${attempts}. Nhấp Thử lại để tìm đáp án đúng nha!`
                    }
                  </p>
                </div>

                {/* Gợi ý (Show khi làm sai) */}
                {!isCorrect && (showHint || attempts >= 1) && resultData.hint && (
                  <div className="bg-amber-50 border border-amber-100 rounded-2xl p-3.5 text-xs text-amber-700 flex gap-2 items-start font-medium leading-relaxed shadow-sm">
                    <Lightbulb className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold">Gợi ý dành cho bé:</span> {resultData.hint}
                    </div>
                  </div>
                )}

                {/* Lời giải chi tiết (Chỉ hiển thị khi làm ĐÚNG hoặc khi đã HẾT LƯỢT thử lại) */}
                {(isCorrect || attempts >= 2) && resultData.explanation && (
                  <div className="bg-white/90 border border-slate-100 rounded-2xl p-4 md:p-5 text-slate-700 space-y-2 shadow-sm">
                    <div className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1">
                      <BookOpen className="w-3.5 h-3.5" /> Lời giải chi tiết:
                    </div>
                    <div className="text-sm font-medium leading-relaxed pr-1 overflow-x-auto">
                      {resultData.explanation.split("\n").map((line, idx) => {
                        // Tìm công thức LaTeX inline
                        const isLatex = line.includes("$");
                        if (isLatex) {
                          // Tách dòng thành văn bản thường và LaTeX
                          const parts = line.split("$");
                          return (
                            <div key={idx} className="mb-2 flex items-center flex-wrap gap-1">
                              {parts.map((part, pIdx) => {
                                if (pIdx % 2 === 1) {
                                  return <MathRenderer key={pIdx} math={part} className="font-bold text-sky-700" />;
                                }
                                return <span key={pIdx}>{part}</span>;
                              })}
                            </div>
                          );
                        }
                        return <p key={idx} className="mb-1.5">{line}</p>;
                      })}
                    </div>
                  </div>
                )}

                {/* Khối nút điều hướng câu sau/Thử lại */}
                <div className="flex items-center gap-3 pt-2">
                  {!isCorrect && attempts < 2 && (
                    <button
                      onClick={handleRetry}
                      className="px-5 py-2.5 bg-rose-500 hover:bg-rose-600 text-white rounded-2xl text-xs font-bold flex items-center gap-1.5 transition-all shadow-md shadow-rose-500/10"
                    >
                      <RefreshCw className="w-3.5 h-3.5" /> Thử lại lần nữa
                    </button>
                  )}
                  
                  {(isCorrect || attempts >= 2) && (
                    <button
                      onClick={handleNextQuestion}
                      className="px-6 py-2.5 bg-slate-800 hover:bg-slate-900 text-white rounded-2xl text-xs font-bold flex items-center gap-1 transition-all shadow-md shadow-slate-800/10"
                    >
                      {currentIdx < exercises.length - 1 ? (
                        <>
                          Câu tiếp theo <ChevronRight className="w-4 h-4" />
                        </>
                      ) : (
                        <>
                          Xem kết quả tổng kết <ArrowRight className="w-4 h-4" />
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
