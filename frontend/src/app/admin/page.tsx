"use client";

import { useState, useEffect } from "react";
import AppLayout from "@/components/layout/AppLayout";
import {
  adminGetTopics,
  adminCreateTopic,
  adminUpdateTopic,
  adminDeleteTopic,
  adminGetLessons,
  adminCreateLesson,
  adminUpdateLesson,
  adminDeleteLesson,
  adminGetExercises,
  adminCreateExercise,
  adminUpdateExercise,
  adminDeleteExercise,
} from "@/lib/api";
import { Topic, Lesson, Exercise } from "@/lib/types";
import {
  Plus,
  Edit,
  Trash2,
  Layers,
  BookOpen,
  PencilRuler,
  Save,
  X,
  PlusCircle,
  MinusCircle,
  Eye,
  Settings,
  HelpCircle,
  ChevronDown,
  Sparkles,
  Trophy,
} from "lucide-react";
import MathRenderer from "@/components/lessons/MathRenderer";

// Các loại visual type được hỗ trợ cho slide
const VISUAL_TYPES = [
  { value: "text_only", label: "Chỉ hiển thị chữ" },
  { value: "geometry_types", label: "Mô phỏng: Loại hình tam giác" },
  { value: "height_explore", label: "Mô phỏng: Đường cao & Đáy" },
  { value: "cut_and_merge", label: "Mô phỏng: Cắt ghép hình chữ nhật" },
  { value: "formula", label: "Mô phỏng: Công thức & diện tích" },
];

export default function AdminPage() {
  const [activeTab, setActiveTab] = useState<"overview" | "topics" | "lessons" | "exercises">("overview");

  // Dữ liệu từ API
  const [topics, setTopics] = useState<Topic[]>([]);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  // States quản lý Modal
  const [topicModal, setTopicModal] = useState<{ open: boolean; mode: "create" | "edit"; data: any }>({
    open: false,
    mode: "create",
    data: null,
  });
  const [lessonModal, setLessonModal] = useState<{ open: boolean; mode: "create" | "edit"; data: any }>({
    open: false,
    mode: "create",
    data: null,
  });
  const [exerciseModal, setExerciseModal] = useState<{ open: boolean; mode: "create" | "edit"; data: any }>({
    open: false,
    mode: "create",
    data: null,
  });

  // State hỗ trợ Slide Preview
  const [selectedPreviewSlideIdx, setSelectedPreviewSlideIdx] = useState<number>(0);

  // Tải toàn bộ dữ liệu khi mount hoặc chuyển tab
  const loadData = async () => {
    try {
      setLoading(true);
      setError("");
      const [topicsData, lessonsData, exercisesData] = await Promise.all([
        adminGetTopics(),
        adminGetLessons(),
        adminGetExercises(),
      ]);
      setTopics(topicsData);
      setLessons(lessonsData);
      setExercises(exercisesData);
    } catch (err: any) {
      console.error("Lỗi tải dữ liệu admin:", err);
      setError(err?.detail || "Không thể tải dữ liệu quản trị từ server.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const triggerSuccess = (msg: string) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(""), 3000);
  };

  // ============================================================
  // XỬ LÝ CRUD CHỦ ĐỀ (TOPICS)
  // ============================================================
  const handleOpenCreateTopic = () => {
    setTopicModal({
      open: true,
      mode: "create",
      data: { title: "", description: "", order_index: topics.length + 1, slug: "" },
    });
  };

  const handleOpenEditTopic = (topic: Topic) => {
    setTopicModal({ open: true, mode: "edit", data: { ...topic } });
  };

  const handleSaveTopic = async (e: React.FormEvent) => {
    e.preventDefault();
    const { data, mode } = topicModal;
    if (!data.title || !data.slug) {
      alert("Vui lòng nhập đầy đủ tiêu đề và slug!");
      return;
    }

    try {
      if (mode === "create") {
        await adminCreateTopic({
          title: data.title,
          description: data.description,
          order_index: Number(data.order_index),
          slug: data.slug,
        });
        triggerSuccess("Thêm chủ đề mới thành công! 🎉");
      } else {
        await adminUpdateTopic(data.id, {
          title: data.title,
          description: data.description,
          order_index: Number(data.order_index),
          slug: data.slug,
        });
        triggerSuccess("Cập nhật chủ đề thành công! ✏️");
      }
      setTopicModal({ open: false, mode: "create", data: null });
      loadData();
    } catch (err: any) {
      alert(err?.detail || "Đã xảy ra lỗi khi lưu chủ đề.");
    }
  };

  const handleDeleteTopic = async (topicId: number) => {
    if (!confirm("Bạn có chắc chắn muốn xóa chủ đề này? Tất cả bài học và bài tập liên quan sẽ bị xóa!")) return;
    try {
      await adminDeleteTopic(topicId);
      triggerSuccess("Xóa chủ đề thành công.");
      loadData();
    } catch (err: any) {
      alert(err?.detail || "Lỗi khi xóa chủ đề.");
    }
  };

  // ============================================================
  // XỬ LÝ CRUD BÀI HỌC (LESSONS - SLIDE BUILDER)
  // ============================================================
  const handleOpenCreateLesson = () => {
    setLessonModal({
      open: true,
      mode: "create",
      data: {
        topic_id: topics[0]?.id || 1,
        title: "",
        order_index: lessons.length + 1,
        content: {
          slides: [
            {
              title: "Khám phá kiến thức mới",
              content: "Nhập nội dung bài học tại đây...",
              latex: "",
              visual_type: "text_only",
            },
          ],
        },
      },
    });
    setSelectedPreviewSlideIdx(0);
  };

  const handleOpenEditLesson = (lesson: Lesson) => {
    setLessonModal({
      open: true,
      mode: "edit",
      data: {
        ...lesson,
        content: {
          slides: lesson.content?.slides || [],
        },
      },
    });
    setSelectedPreviewSlideIdx(0);
  };

  const handleAddSlide = () => {
    setLessonModal((prev) => {
      const slides = [...(prev.data.content?.slides || [])];
      slides.push({
        title: "Slide mới",
        content: "Nội dung slide học...",
        latex: "",
        visual_type: "text_only",
      });
      return {
        ...prev,
        data: {
          ...prev.data,
          content: { slides },
        },
      };
    });
    setSelectedPreviewSlideIdx(lessonModal.data.content.slides.length);
  };

  const handleRemoveSlide = (idx: number) => {
    if (lessonModal.data.content.slides.length <= 1) {
      alert("Bài học phải có ít nhất 1 slide giảng dạy!");
      return;
    }
    setLessonModal((prev) => {
      const slides = [...prev.data.content.slides];
      slides.splice(idx, 1);
      return {
        ...prev,
        data: {
          ...prev.data,
          content: { slides },
        },
      };
    });
    setSelectedPreviewSlideIdx(Math.max(0, idx - 1));
  };

  const handleUpdateSlideField = (idx: number, field: string, value: string) => {
    setLessonModal((prev) => {
      const slides = [...prev.data.content.slides];
      slides[idx] = { ...slides[idx], [field]: value };
      return {
        ...prev,
        data: {
          ...prev.data,
          content: { slides },
        },
      };
    });
  };

  const handleSaveLesson = async (e: React.FormEvent) => {
    e.preventDefault();
    const { data, mode } = lessonModal;
    if (!data.title) {
      alert("Vui lòng nhập tiêu đề bài học!");
      return;
    }

    try {
      const payload = {
        topic_id: Number(data.topic_id),
        title: data.title,
        order_index: Number(data.order_index),
        content: data.content,
      };

      if (mode === "create") {
        await adminCreateLesson(payload);
        triggerSuccess("Thêm bài học mới thành công! 📖");
      } else {
        await adminUpdateLesson(data.id, payload);
        triggerSuccess("Cập nhật bài học thành công! ✏️");
      }
      setLessonModal({ open: false, mode: "create", data: null });
      loadData();
    } catch (err: any) {
      alert(err?.detail || "Lỗi khi lưu bài học.");
    }
  };

  const handleDeleteLesson = async (lessonId: number) => {
    if (!confirm("Bạn có chắc chắn muốn xóa bài học này? Bài tập bên trong cũng sẽ bị xóa.")) return;
    try {
      await adminDeleteLesson(lessonId);
      triggerSuccess("Xóa bài học thành công.");
      loadData();
    } catch (err: any) {
      alert(err?.detail || "Lỗi khi xóa bài học.");
    }
  };

  // ============================================================
  // XỬ LÝ CRUD BÀI TẬP (EXERCISES - FORM DỰA TRÊN LOẠI CÂU HỎI)
  // ============================================================
  const handleOpenCreateExercise = () => {
    setExerciseModal({
      open: true,
      mode: "create",
      data: {
        lesson_id: lessons[0]?.id || 1,
        question_text: "",
        question_type: "multiple_choice",
        hint: "",
        explanation: "",
        points_reward: 10,
        options: [
          { id: "A", text: "" },
          { id: "B", text: "" },
          { id: "C", text: "" },
          { id: "D", text: "" },
        ],
        correct_answer: { answer: "A" },
      },
    });
  };

  const handleOpenEditExercise = (exercise: Exercise) => {
    // Chuẩn hóa cấu trúc options cho UI tùy theo loại
    let options = exercise.options;
    if (exercise.question_type === "multiple_choice") {
      options = exercise.options || [
        { id: "A", text: "" },
        { id: "B", text: "" },
        { id: "C", text: "" },
        { id: "D", text: "" },
      ];
    } else if (exercise.question_type === "fill_blank") {
      options = exercise.options || { unit: "cm²" };
    } else if (exercise.question_type === "drag_drop") {
      options = exercise.options || {
        items: [{ id: "item1", text: "" }],
        targets: [{ id: "target1", label: "" }],
      };
    }

    setExerciseModal({
      open: true,
      mode: "edit",
      data: {
        ...exercise,
        options,
        correct_answer: exercise.correct_answer || { answer: "" },
      },
    });
  };

  // Thay đổi loại câu hỏi -> tự động cập nhật cấu trúc options & correct_answer
  const handleQuestionTypeChange = (type: string) => {
    setExerciseModal((prev) => {
      let options: any = null;
      let correct_answer: any = null;

      if (type === "multiple_choice") {
        options = [
          { id: "A", text: "" },
          { id: "B", text: "" },
          { id: "C", text: "" },
          { id: "D", text: "" },
        ];
        correct_answer = { answer: "A" };
      } else if (type === "fill_blank") {
        options = { unit: "cm²" };
        correct_answer = { answer: "" };
      } else if (type === "drag_drop") {
        options = {
          items: [
            { id: "item1", text: "Câu hỏi 1" },
            { id: "item2", text: "Câu hỏi 2" },
          ],
          targets: [
            { id: "target1", label: "Đáp án 1" },
            { id: "target2", label: "Đáp án 2" },
          ],
        };
        correct_answer = {
          positions: {
            item1: "target1",
            item2: "target2",
          },
        };
      }

      return {
        ...prev,
        data: {
          ...prev.data,
          question_type: type,
          options,
          correct_answer,
        },
      };
    });
  };

  const handleSaveExercise = async (e: React.FormEvent) => {
    e.preventDefault();
    const { data, mode } = exerciseModal;
    if (!data.question_text) {
      alert("Vui lòng nhập nội dung câu hỏi!");
      return;
    }

    try {
      const payload = {
        lesson_id: Number(data.lesson_id),
        question_text: data.question_text,
        question_type: data.question_type,
        options: data.options,
        correct_answer: data.correct_answer,
        explanation: data.explanation,
        hint: data.hint,
        points_reward: Number(data.points_reward),
      };

      if (mode === "create") {
        await adminCreateExercise(payload);
        triggerSuccess("Thêm câu hỏi bài tập mới thành công! ✏️");
      } else {
        await adminUpdateExercise(data.id, payload);
        triggerSuccess("Cập nhật bài tập thành công! ✏️");
      }
      setExerciseModal({ open: false, mode: "create", data: null });
      loadData();
    } catch (err: any) {
      alert(err?.detail || "Lỗi khi lưu bài tập.");
    }
  };

  const handleDeleteExercise = async (exerciseId: string) => {
    if (!confirm("Bạn có chắc chắn muốn xóa bài tập này?")) return;
    try {
      await adminDeleteExercise(exerciseId);
      triggerSuccess("Xóa bài tập thành công.");
      loadData();
    } catch (err: any) {
      alert(err?.detail || "Lỗi khi xóa bài tập.");
    }
  };

  // Helper cho định dạng chữ in đậm trong live preview
  const formatTextForPreview = (text: string) => {
    if (!text) return "";
    return text.split("\n").map((line, idx) => {
      const boldRegex = /\*\*(.*?)\*\*/g;
      const parts = [];
      let lastIndex = 0;
      let match;
      while ((match = boldRegex.exec(line)) !== null) {
        if (match.index > lastIndex) {
          parts.push(line.substring(lastIndex, match.index));
        }
        parts.push(<strong key={match.index} className="text-slate-800 font-extrabold">{match[1]}</strong>);
        lastIndex = boldRegex.lastIndex;
      }
      if (lastIndex < line.length) {
        parts.push(line.substring(lastIndex));
      }
      return (
        <p key={idx} className="mb-2 text-slate-600 text-sm leading-relaxed">
          {parts.length > 0 ? parts : line}
        </p>
      );
    });
  };

  return (
    <AppLayout>
      <div className="space-y-6">
        {/* Banner Admin */}
        <div className="bg-gradient-to-r from-rose-500 to-amber-500 rounded-3xl p-6 md:p-8 text-white shadow-lg relative overflow-hidden">
          <div className="absolute top-0 right-0 p-8 opacity-10">
            <Settings className="w-40 h-40 animate-spin-slow" />
          </div>
          <span className="bg-white/20 text-white text-xs font-bold px-3 py-1.5 rounded-full uppercase tracking-wider">
            Portal Quản Trị Hệ Thống
          </span>
          <h1 className="text-2xl md:text-3xl font-black mt-3">Quản Lý Giáo Trình & Bài Tập</h1>
          <p className="text-white/80 text-sm mt-1 max-w-xl">
            Cập nhật nội dung bài thuyết học, soạn câu hỏi trắc nghiệm, điền số hoặc kéo thả theo chương trình Toán Lớp 5 chuẩn SGK Kết nối tri thức.
          </p>
        </div>

        {/* Thông báo thành công */}
        {successMsg && (
          <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-4 rounded-2xl font-semibold text-sm shadow-sm animate-fade-in">
            {successMsg}
          </div>
        )}

        {/* Tab Navigation */}
        <div className="bg-white p-2 rounded-2xl border border-slate-100 shadow-sm flex flex-wrap gap-2">
          <button
            onClick={() => setActiveTab("overview")}
            className={`px-4 py-2.5 rounded-xl font-bold text-sm transition-all flex items-center gap-2 ${
              activeTab === "overview" ? "bg-rose-500 text-white" : "text-slate-600 hover:bg-slate-50"
            }`}
          >
            <Settings className="w-4 h-4" /> Tổng quan
          </button>
          <button
            onClick={() => setActiveTab("topics")}
            className={`px-4 py-2.5 rounded-xl font-bold text-sm transition-all flex items-center gap-2 ${
              activeTab === "topics" ? "bg-rose-500 text-white" : "text-slate-600 hover:bg-slate-50"
            }`}
          >
            <Layers className="w-4 h-4" /> Quản lý Chủ đề
          </button>
          <button
            onClick={() => setActiveTab("lessons")}
            className={`px-4 py-2.5 rounded-xl font-bold text-sm transition-all flex items-center gap-2 ${
              activeTab === "lessons" ? "bg-rose-500 text-white" : "text-slate-600 hover:bg-slate-50"
            }`}
          >
            <BookOpen className="w-4 h-4" /> Quản lý Bài học
          </button>
          <button
            onClick={() => setActiveTab("exercises")}
            className={`px-4 py-2.5 rounded-xl font-bold text-sm transition-all flex items-center gap-2 ${
              activeTab === "exercises" ? "bg-rose-500 text-white" : "text-slate-600 hover:bg-slate-50"
            }`}
          >
            <PencilRuler className="w-4 h-4" /> Quản lý Bài tập
          </button>
        </div>

        {/* NỘI DUNG TỪNG TAB */}
        {loading ? (
          <div className="text-center py-12 bg-white rounded-3xl border border-slate-100 shadow-sm">
            <div className="w-10 h-10 border-4 border-rose-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
            <p className="text-slate-500 font-semibold text-sm">Đang tải dữ liệu hệ thống...</p>
          </div>
        ) : (
          <>
            {/* === TAB 1: TỔNG QUAN === */}
            {activeTab === "overview" && (
              <div className="grid md:grid-cols-3 gap-6">
                <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex items-center gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-500 flex items-center justify-center">
                    <Layers className="w-6 h-6" />
                  </div>
                  <div>
                    <span className="text-xs font-semibold text-slate-400 block uppercase">Tổng chủ đề</span>
                    <span className="text-2xl font-black text-slate-800">{topics.length}</span>
                  </div>
                </div>

                <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex items-center gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-500 flex items-center justify-center">
                    <BookOpen className="w-6 h-6" />
                  </div>
                  <div>
                    <span className="text-xs font-semibold text-slate-400 block uppercase">Tổng bài học</span>
                    <span className="text-2xl font-black text-slate-800">{lessons.length}</span>
                  </div>
                </div>

                <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex items-center gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-violet-50 text-violet-500 flex items-center justify-center">
                    <PencilRuler className="w-6 h-6" />
                  </div>
                  <div>
                    <span className="text-xs font-semibold text-slate-400 block uppercase">Tổng bài tập</span>
                    <span className="text-2xl font-black text-slate-800">{exercises.length}</span>
                  </div>
                </div>

                <div className="md:col-span-3 bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
                  <h3 className="font-extrabold text-slate-800 text-base mb-4 flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-amber-500" /> Bản đồ Giáo trình Toán lớp 5 KNTT
                  </h3>
                  <div className="space-y-4">
                    {topics.map((t) => {
                      const topicLessons = lessons.filter((l) => l.topic_id === t.id);
                      return (
                        <div key={t.id} className="p-4 bg-slate-50/50 rounded-2xl border border-slate-100">
                          <h4 className="font-black text-slate-800 text-sm">
                            Chương {t.order_index}: {t.title}
                          </h4>
                          <p className="text-xs text-slate-400 mt-0.5">{t.description}</p>
                          <div className="grid sm:grid-cols-2 gap-2 mt-3">
                            {topicLessons.map((l) => {
                              const lessonExCount = exercises.filter((ex) => ex.lesson_id === l.id).length;
                              return (
                                <div key={l.id} className="p-2.5 bg-white rounded-xl border border-slate-100 shadow-sm flex justify-between items-center text-xs">
                                  <span className="font-bold text-slate-700">{l.title}</span>
                                  <span className="bg-amber-50 text-amber-700 font-extrabold px-2 py-0.5 rounded-full">
                                    {lessonExCount} câu hỏi
                                  </span>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* === TAB 2: CHỦ ĐỀ === */}
            {activeTab === "topics" && (
              <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
                <div className="p-5 border-b border-slate-100 flex justify-between items-center">
                  <h3 className="font-extrabold text-slate-800">Danh sách Chủ đề</h3>
                  <button
                    onClick={handleOpenCreateTopic}
                    className="px-4 py-2 bg-rose-500 hover:bg-rose-600 text-white rounded-xl text-xs font-bold transition-all flex items-center gap-1.5"
                  >
                    <Plus className="w-4 h-4" /> Thêm chủ đề mới
                  </button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50 text-xs font-bold text-slate-400 uppercase border-b border-slate-100">
                        <th className="p-4 w-16 text-center">STT</th>
                        <th className="p-4">Tiêu đề chủ đề</th>
                        <th className="p-4">Slug</th>
                        <th className="p-4 text-center">Mức hiển thị</th>
                        <th className="p-4 text-center">Hành động</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-slate-700 text-sm">
                      {topics.map((t) => (
                        <tr key={t.id} className="hover:bg-slate-50/50">
                          <td className="p-4 text-center font-bold text-slate-400">{t.order_index}</td>
                          <td className="p-4 font-bold text-slate-800">
                            {t.title}
                            {t.description && <span className="block text-xs font-semibold text-slate-400 mt-1">{t.description}</span>}
                          </td>
                          <td className="p-4 font-mono text-xs text-slate-500">{t.slug}</td>
                          <td className="p-4 text-center font-bold text-slate-500">Chỉ mục #{t.order_index}</td>
                          <td className="p-4">
                            <div className="flex items-center justify-center gap-2">
                              <button
                                onClick={() => handleOpenEditTopic(t)}
                                className="p-2 hover:bg-slate-100 text-blue-500 rounded-lg transition-colors"
                                title="Sửa"
                              >
                                <Edit className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleDeleteTopic(t.id)}
                                className="p-2 hover:bg-slate-100 text-rose-500 rounded-lg transition-colors"
                                title="Xóa"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* === TAB 3: BÀI HỌC === */}
            {activeTab === "lessons" && (
              <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
                <div className="p-5 border-b border-slate-100 flex justify-between items-center">
                  <h3 className="font-extrabold text-slate-800">Danh sách Bài học</h3>
                  <button
                    onClick={handleOpenCreateLesson}
                    className="px-4 py-2 bg-rose-500 hover:bg-rose-600 text-white rounded-xl text-xs font-bold transition-all flex items-center gap-1.5"
                  >
                    <Plus className="w-4 h-4" /> Thêm bài học mới
                  </button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50 text-xs font-bold text-slate-400 uppercase border-b border-slate-100">
                        <th className="p-4 w-16 text-center">ID</th>
                        <th className="p-4">Bài học</th>
                        <th className="p-4">Thuộc Chủ đề</th>
                        <th className="p-4 text-center">Thứ tự</th>
                        <th className="p-4 text-center">Số slides</th>
                        <th className="p-4 text-center">Hành động</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-slate-700 text-sm">
                      {lessons.map((l) => {
                        const parentTopic = topics.find((t) => t.id === l.topic_id);
                        return (
                          <tr key={l.id} className="hover:bg-slate-50/50">
                            <td className="p-4 text-center font-mono text-xs text-slate-400">{l.id}</td>
                            <td className="p-4 font-bold text-slate-800">{l.title}</td>
                            <td className="p-4 font-semibold text-slate-500 text-xs">{parentTopic?.title || `Chủ đề ID ${l.topic_id}`}</td>
                            <td className="p-4 text-center font-bold text-slate-500">{l.order_index}</td>
                            <td className="p-4 text-center font-bold text-slate-500">{l.content?.slides?.length || 0}</td>
                            <td className="p-4">
                              <div className="flex items-center justify-center gap-2">
                                <button
                                  onClick={() => handleOpenEditLesson(l)}
                                  className="p-2 hover:bg-slate-100 text-blue-500 rounded-lg transition-colors"
                                  title="Sửa bài học & slides"
                                >
                                  <Edit className="w-4 h-4" />
                                </button>
                                <button
                                  onClick={() => handleDeleteLesson(l.id)}
                                  className="p-2 hover:bg-slate-100 text-rose-500 rounded-lg transition-colors"
                                  title="Xóa"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* === TAB 4: BÀI TẬP === */}
            {activeTab === "exercises" && (
              <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
                <div className="p-5 border-b border-slate-100 flex justify-between items-center">
                  <h3 className="font-extrabold text-slate-800">Danh sách Bài tập tương tác</h3>
                  <button
                    onClick={handleOpenCreateExercise}
                    className="px-4 py-2 bg-rose-500 hover:bg-rose-600 text-white rounded-xl text-xs font-bold transition-all flex items-center gap-1.5"
                  >
                    <Plus className="w-4 h-4" /> Thêm câu hỏi mới
                  </button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50 text-xs font-bold text-slate-400 uppercase border-b border-slate-100">
                        <th className="p-4">Câu hỏi</th>
                        <th className="p-4">Thuộc Bài học</th>
                        <th className="p-4">Loại câu hỏi</th>
                        <th className="p-4 text-center">Điểm</th>
                        <th className="p-4 text-center">Hành động</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-slate-700 text-sm">
                      {exercises.map((ex) => {
                        const parentLesson = lessons.find((l) => l.id === ex.lesson_id);
                        let typeLabel = "Trắc nghiệm";
                        let typeColor = "bg-sky-50 text-sky-700";
                        if (ex.question_type === "fill_blank") {
                          typeLabel = "Điền ô trống";
                          typeColor = "bg-amber-50 text-amber-700";
                        } else if (ex.question_type === "drag_drop") {
                          typeLabel = "Kéo thả/Ghép đôi";
                          typeColor = "bg-violet-50 text-violet-700";
                        }

                        return (
                          <tr key={ex.id} className="hover:bg-slate-50/50">
                            <td className="p-4 max-w-sm">
                              <div className="font-bold text-slate-800 truncate" title={ex.question_text}>
                                {ex.question_text.includes("$") ? (
                                  <div className="flex items-center gap-1 text-xs">
                                    <MathRenderer math={ex.question_text} />
                                  </div>
                                ) : (
                                  ex.question_text
                                )}
                              </div>
                              <span className="block text-[10px] font-mono text-slate-400 mt-1">ID: {ex.id}</span>
                            </td>
                            <td className="p-4 font-semibold text-slate-500 text-xs">{parentLesson?.title || `Bài học ID ${ex.lesson_id}`}</td>
                            <td className="p-4">
                              <span className={`text-xs font-extrabold px-2.5 py-1 rounded-full ${typeColor}`}>
                                {typeLabel}
                              </span>
                            </td>
                            <td className="p-4 text-center font-extrabold text-slate-800">+{ex.points_reward} ⭐</td>
                            <td className="p-4">
                              <div className="flex items-center justify-center gap-2">
                                <button
                                  onClick={() => handleOpenEditExercise(ex)}
                                  className="p-2 hover:bg-slate-100 text-blue-500 rounded-lg transition-colors"
                                  title="Sửa câu hỏi"
                                >
                                  <Edit className="w-4 h-4" />
                                </button>
                                <button
                                  onClick={() => handleDeleteExercise(ex.id)}
                                  className="p-2 hover:bg-slate-100 text-rose-500 rounded-lg transition-colors"
                                  title="Xóa"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* ============================================================
      MODAL 1: THÊM / SỬA CHỦ ĐỀ
      ============================================================ */}
      {topicModal.open && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-xl border border-slate-100 animate-scale-up space-y-4">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <h3 className="font-extrabold text-slate-800 text-lg">
                {topicModal.mode === "create" ? "Thêm chủ đề mới" : "Chỉnh sửa chủ đề"}
              </h3>
              <button
                onClick={() => setTopicModal({ open: false, mode: "create", data: null })}
                className="p-1 hover:bg-slate-100 rounded-lg transition-colors text-slate-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveTopic} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-400 block mb-1">Tiêu đề chủ đề</label>
                <input
                  type="text"
                  value={topicModal.data.title}
                  onChange={(e) =>
                    setTopicModal((prev) => ({ ...prev, data: { ...prev.data, title: e.target.value } }))
                  }
                  placeholder="Ví dụ: Chủ đề 5: Ôn tập học kì 1"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-rose-500 text-sm text-slate-800 placeholder:text-slate-300 font-bold"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-400 block mb-1">Mô tả ngắn</label>
                <textarea
                  value={topicModal.data.description}
                  onChange={(e) =>
                    setTopicModal((prev) => ({ ...prev, data: { ...prev.data, description: e.target.value } }))
                  }
                  placeholder="Mô tả nội dung chương trình học..."
                  rows={3}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-rose-500 text-sm text-slate-800 placeholder:text-slate-300 font-medium"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-400 block mb-1">Thứ tự hiển thị</label>
                  <input
                    type="number"
                    value={topicModal.data.order_index}
                    onChange={(e) =>
                      setTopicModal((prev) => ({ ...prev, data: { ...prev.data, order_index: e.target.value } }))
                    }
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-rose-500 text-sm text-slate-800 font-bold"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-400 block mb-1">Slug URL</label>
                  <input
                    type="text"
                    value={topicModal.data.slug}
                    onChange={(e) =>
                      setTopicModal((prev) => ({ ...prev, data: { ...prev.data, slug: e.target.value } }))
                    }
                    placeholder="on-tap-hoc-ki-1"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-rose-500 text-xs font-mono text-slate-800 placeholder:text-slate-300"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setTopicModal({ open: false, mode: "create", data: null })}
                  className="px-4 py-2 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-600 rounded-xl text-xs font-bold transition-all"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-rose-500 hover:bg-rose-600 text-white rounded-xl text-xs font-bold transition-all flex items-center gap-1"
                >
                  <Save className="w-4 h-4" /> Lưu lại
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ============================================================
      MODAL 2: THÊM / SỬA BÀI HỌC (SLIDE EDITOR CỰC MẠNH + PREVIEW CHUẨN)
      ============================================================ */}
      {lessonModal.open && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-5xl w-full max-h-[90vh] overflow-hidden flex flex-col shadow-2xl border border-slate-100 animate-scale-up">
            {/* Header Modal */}
            <div className="p-5 border-b border-slate-100 flex justify-between items-center shrink-0">
              <h3 className="font-extrabold text-slate-800 text-lg">
                {lessonModal.mode === "create" ? "Soạn thảo bài học mới" : "Chỉnh sửa bài học & Slide bài học"}
              </h3>
              <button
                onClick={() => setLessonModal({ open: false, mode: "create", data: null })}
                className="p-1 hover:bg-slate-100 rounded-lg transition-colors text-slate-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Form & Editor Layout Split */}
            <form onSubmit={handleSaveLesson} className="flex-1 overflow-hidden flex flex-col">
              <div className="flex-1 overflow-y-auto p-6 grid lg:grid-cols-12 gap-6">
                
                {/* Cột 1: Thông tin cấu hình chính (lg:col-span-5) */}
                <div className="lg:col-span-5 space-y-4 border-r border-slate-100 lg:pr-6">
                  <h4 className="font-extrabold text-slate-700 text-xs uppercase tracking-wider">Thông tin bài học</h4>
                  <div>
                    <label className="text-xs font-bold text-slate-400 block mb-1">Tiêu đề bài học</label>
                    <input
                      type="text"
                      value={lessonModal.data.title}
                      onChange={(e) =>
                        setLessonModal((prev) => ({ ...prev, data: { ...prev.data, title: e.target.value } }))
                      }
                      placeholder="Bài 28: Diện tích hình tam giác (tiếp theo)"
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-rose-500 text-sm font-bold text-slate-800"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-bold text-slate-400 block mb-1">Thuộc chủ đề</label>
                      <select
                        value={lessonModal.data.topic_id}
                        onChange={(e) =>
                          setLessonModal((prev) => ({ ...prev, data: { ...prev.data, topic_id: Number(e.target.value) } }))
                        }
                        className="w-full px-3 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-rose-500 text-xs font-bold text-slate-700"
                      >
                        {topics.map((t) => (
                          <option key={t.id} value={t.id}>
                            Chương {t.order_index}: {t.title}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="text-xs font-bold text-slate-400 block mb-1">Thứ tự bài</label>
                      <input
                        type="number"
                        value={lessonModal.data.order_index}
                        onChange={(e) =>
                          setLessonModal((prev) => ({ ...prev, data: { ...prev.data, order_index: e.target.value } }))
                        }
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-rose-500 text-sm font-bold text-slate-800"
                      />
                    </div>
                  </div>

                  {/* Danh sách Slide */}
                  <div className="space-y-2 pt-2">
                    <div className="flex justify-between items-center">
                      <label className="text-xs font-extrabold text-slate-700 uppercase tracking-wider">Danh sách Slide giảng dạy</label>
                      <button
                        type="button"
                        onClick={handleAddSlide}
                        className="text-xs font-bold text-rose-500 hover:text-rose-600 flex items-center gap-1"
                      >
                        <PlusCircle className="w-3.5 h-3.5" /> Thêm slide
                      </button>
                    </div>
                    <div className="space-y-1.5 max-h-[14rem] overflow-y-auto pr-1">
                      {lessonModal.data.content.slides.map((s: any, idx: number) => (
                        <div
                          key={idx}
                          onClick={() => setSelectedPreviewSlideIdx(idx)}
                          className={`p-3 rounded-xl border cursor-pointer flex justify-between items-center transition-all ${
                            selectedPreviewSlideIdx === idx
                              ? "bg-rose-50 border-rose-200 text-rose-800 scale-[1.01]"
                              : "bg-slate-50/50 border-slate-100 hover:bg-slate-50 text-slate-600"
                          }`}
                        >
                          <span className="text-xs font-bold truncate">
                            Slide {idx + 1}: {s.title || "Chưa đặt tên"}
                          </span>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleRemoveSlide(idx);
                            }}
                            className="p-1 text-slate-400 hover:text-rose-500 rounded transition-colors"
                          >
                            <MinusCircle className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Cột 2 & 3: Chi tiết Slide đang chọn & Slide Live Preview (lg:col-span-7) */}
                <div className="lg:col-span-7 flex flex-col gap-5 overflow-hidden">
                  <div className="flex-1 grid md:grid-cols-2 gap-5 overflow-y-auto">
                    
                    {/* Bảng nhập nội dung Slide */}
                    <div className="space-y-3.5">
                      <h4 className="font-extrabold text-slate-700 text-xs uppercase tracking-wider flex items-center gap-1.5">
                        <Edit className="w-3.5 h-3.5 text-rose-500" /> Nội dung Slide #{selectedPreviewSlideIdx + 1}
                      </h4>

                      <div>
                        <label className="text-[10px] font-bold text-slate-400 block mb-1">Tiêu đề slide</label>
                        <input
                          type="text"
                          value={lessonModal.data.content.slides[selectedPreviewSlideIdx]?.title || ""}
                          onChange={(e) => handleUpdateSlideField(selectedPreviewSlideIdx, "title", e.target.value)}
                          placeholder="Tiêu đề slide..."
                          className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:border-rose-500 text-xs font-bold text-slate-800"
                        />
                      </div>

                      <div>
                        <label className="text-[10px] font-bold text-slate-400 block mb-1">Nội dung thuyết minh (Hỗ trợ **in đậm**)</label>
                        <textarea
                          value={lessonModal.data.content.slides[selectedPreviewSlideIdx]?.content || ""}
                          onChange={(e) => handleUpdateSlideField(selectedPreviewSlideIdx, "content", e.target.value)}
                          placeholder="Mô tả nội dung cho học sinh dễ đọc..."
                          rows={4}
                          className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:border-rose-500 text-xs text-slate-700 font-medium leading-relaxed"
                        />
                      </div>

                      <div>
                        <label className="text-[10px] font-bold text-slate-400 block mb-1">Công thức cốt lõi (LaTeX)</label>
                        <input
                          type="text"
                          value={lessonModal.data.content.slides[selectedPreviewSlideIdx]?.latex || ""}
                          onChange={(e) => handleUpdateSlideField(selectedPreviewSlideIdx, "latex", e.target.value)}
                          placeholder="S = \frac{a \times h}{2}"
                          className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:border-rose-500 text-xs font-mono text-slate-800"
                        />
                      </div>

                      <div>
                        <label className="text-[10px] font-bold text-slate-400 block mb-1">Mô phỏng trực quan</label>
                        <select
                          value={lessonModal.data.content.slides[selectedPreviewSlideIdx]?.visual_type || "text_only"}
                          onChange={(e) => handleUpdateSlideField(selectedPreviewSlideIdx, "visual_type", e.target.value)}
                          className="w-full px-2 py-2 rounded-lg border border-slate-200 focus:outline-none focus:border-rose-500 text-xs font-semibold text-slate-700"
                        >
                          {VISUAL_TYPES.map((vt) => (
                            <option key={vt.value} value={vt.value}>
                              {vt.label}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    {/* Khung Live Slide Preview */}
                    <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100/50 flex flex-col justify-between h-[24rem]">
                      <div>
                        <span className="bg-sky-500 text-white text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider mb-2 inline-block">
                          Hình ảnh Live Preview
                        </span>
                        
                        <div className="space-y-3 mt-1.5">
                          {/* Tiêu đề */}
                          <h4 className="font-extrabold text-slate-800 text-sm border-b border-slate-200/50 pb-1.5">
                            ● {lessonModal.data.content.slides[selectedPreviewSlideIdx]?.title || "Tiêu đề Slide"}
                          </h4>
                          
                          {/* Chữ */}
                          <div className="max-h-[10rem] overflow-y-auto pr-1">
                            {formatTextForPreview(lessonModal.data.content.slides[selectedPreviewSlideIdx]?.content)}
                          </div>

                          {/* Công thức render bằng MathRenderer */}
                          {lessonModal.data.content.slides[selectedPreviewSlideIdx]?.latex && (
                            <div className="p-2.5 bg-sky-50 rounded-xl border border-sky-100/50 text-center">
                              <MathRenderer
                                math={lessonModal.data.content.slides[selectedPreviewSlideIdx].latex}
                                block={false}
                                className="text-sm font-bold text-sky-800"
                              />
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Visual Badge */}
                      <div className="border-t border-slate-200/50 pt-2 text-[10px] font-semibold text-slate-400 flex items-center justify-between">
                        <span>Trạng thái mô phỏng:</span>
                        <span className="bg-white px-2 py-0.5 rounded border border-slate-200 font-bold text-slate-600">
                          {lessonModal.data.content.slides[selectedPreviewSlideIdx]?.visual_type || "text_only"}
                        </span>
                      </div>
                    </div>

                  </div>
                </div>

              </div>

              {/* Nút lưu Modal */}
              <div className="p-5 border-t border-slate-100 flex justify-end gap-2 shrink-0 bg-slate-50/50">
                <button
                  type="button"
                  onClick={() => setLessonModal({ open: false, mode: "create", data: null })}
                  className="px-4 py-2 bg-white hover:bg-slate-50 border border-slate-200 text-slate-600 rounded-xl text-xs font-bold transition-all"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-rose-500 hover:bg-rose-600 text-white rounded-xl text-xs font-bold transition-all flex items-center gap-1"
                >
                  <Save className="w-4 h-4" /> Lưu bài học
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ============================================================
      MODAL 3: THÊM / SỬA BÀI TẬP (FORM BIẾN ĐỔI THEO LOẠI BÀI TẬP)
      ============================================================ */}
      {exerciseModal.open && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-xl w-full max-h-[90vh] overflow-hidden flex flex-col shadow-2xl border border-slate-100 animate-scale-up">
            <div className="p-5 border-b border-slate-100 flex justify-between items-center shrink-0">
              <h3 className="font-extrabold text-slate-800 text-lg">
                {exerciseModal.mode === "create" ? "Soạn thảo bài tập mới" : "Chỉnh sửa bài tập"}
              </h3>
              <button
                onClick={() => setExerciseModal({ open: false, mode: "create", data: null })}
                className="p-1 hover:bg-slate-100 rounded-lg transition-colors text-slate-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveExercise} className="flex-1 overflow-hidden flex flex-col">
              <div className="flex-1 overflow-y-auto p-6 space-y-4">
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-bold text-slate-400 block mb-1">Thuộc bài học</label>
                    <select
                      value={exerciseModal.data.lesson_id}
                      onChange={(e) =>
                        setExerciseModal((prev) => ({ ...prev, data: { ...prev.data, lesson_id: Number(e.target.value) } }))
                      }
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-rose-500 text-xs font-bold text-slate-700"
                    >
                      {lessons.map((l) => (
                        <option key={l.id} value={l.id}>
                          {l.title}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-400 block mb-1">Loại bài tập</label>
                    <select
                      value={exerciseModal.data.question_type}
                      onChange={(e) => handleQuestionTypeChange(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-rose-500 text-xs font-bold text-slate-700"
                    >
                      <option value="multiple_choice">Trắc nghiệm chọn A,B,C,D</option>
                      <option value="fill_blank">Điền kết quả (Số)</option>
                      <option value="drag_drop">Kéo thả (Ghép đôi)</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-400 block mb-1">Nội dung câu hỏi (LaTeX: $công thức$)</label>
                  <textarea
                    value={exerciseModal.data.question_text}
                    onChange={(e) =>
                      setExerciseModal((prev) => ({ ...prev, data: { ...prev.data, question_text: e.target.value } }))
                    }
                    placeholder="Ví dụ: Cho tam giác có đáy $10\text{ cm}$ và cao $6\text{ cm}$..."
                    rows={3}
                    className="w-full px-4 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-rose-500 text-sm text-slate-800 placeholder:text-slate-300 font-medium"
                  />
                </div>

                {/* DẠNG 1: BIỂU MẪU NHẬP CHO TRẮC NGHIỆM */}
                {exerciseModal.data.question_type === "multiple_choice" && (
                  <div className="space-y-3 p-4 bg-slate-50/50 rounded-2xl border border-slate-100">
                    <h4 className="font-extrabold text-slate-700 text-xs uppercase tracking-wider">Cấu hình các đáp án chọn</h4>
                    <div className="grid grid-cols-2 gap-3">
                      {["A", "B", "C", "D"].map((optId, idx) => (
                        <div key={optId}>
                          <label className="text-[10px] font-bold text-slate-400 block mb-1">Phương án {optId}</label>
                          <input
                            type="text"
                            value={exerciseModal.data.options[idx]?.text || ""}
                            onChange={(e) => {
                              const opts = [...exerciseModal.data.options];
                              opts[idx] = { id: optId, text: e.target.value };
                              setExerciseModal((prev) => ({ ...prev, data: { ...prev.data, options: opts } }));
                            }}
                            placeholder={`Đáp án ${optId}`}
                            className="w-full px-3 py-1.5 rounded-lg border border-slate-200 text-xs text-slate-800"
                          />
                        </div>
                      ))}
                    </div>
                    <div className="pt-2">
                      <label className="text-xs font-bold text-slate-400 block mb-1">Đáp án đúng</label>
                      <select
                        value={exerciseModal.data.correct_answer?.answer}
                        onChange={(e) =>
                          setExerciseModal((prev) => ({
                            ...prev,
                            data: { ...prev.data, correct_answer: { answer: e.target.value } },
                          }))
                        }
                        className="w-full px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-bold text-slate-700"
                      >
                        <option value="A">A</option>
                        <option value="B">B</option>
                        <option value="C">C</option>
                        <option value="D">D</option>
                      </select>
                    </div>
                  </div>
                )}

                {/* DẠNG 2: BIỂU MẪU NHẬP CHO ĐIỀN SỐ */}
                {exerciseModal.data.question_type === "fill_blank" && (
                  <div className="space-y-3 p-4 bg-slate-50/50 rounded-2xl border border-slate-100">
                    <h4 className="font-extrabold text-slate-700 text-xs uppercase tracking-wider">Cấu hình kết quả điền số</h4>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-xs font-bold text-slate-400 block mb-1">Đáp án đúng (Chỉ nhập số)</label>
                        <input
                          type="text"
                          value={exerciseModal.data.correct_answer?.answer || ""}
                          onChange={(e) =>
                            setExerciseModal((prev) => ({
                              ...prev,
                              data: { ...prev.data, correct_answer: { answer: e.target.value } },
                            }))
                          }
                          placeholder="Ví dụ: 30"
                          className="w-full px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-bold text-slate-800"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-bold text-slate-400 block mb-1">Đơn vị hiển thị bên cạnh</label>
                        <input
                          type="text"
                          value={exerciseModal.data.options?.unit || ""}
                          onChange={(e) =>
                            setExerciseModal((prev) => ({
                              ...prev,
                              data: { ...prev.data, options: { unit: e.target.value } },
                            }))
                          }
                          placeholder="Ví dụ: cm²"
                          className="w-full px-3 py-1.5 rounded-lg border border-slate-200 text-xs text-slate-800"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* DẠNG 3: BIỂU MẪU NHẬP CHO KÉO THẢ / GHÉP ĐÔI */}
                {exerciseModal.data.question_type === "drag_drop" && (
                  <div className="space-y-3 p-4 bg-slate-50/50 rounded-2xl border border-slate-100">
                    <div className="flex justify-between items-center">
                      <h4 className="font-extrabold text-slate-700 text-xs uppercase tracking-wider">Mảnh ghép kéo thả (Ghép đôi)</h4>
                    </div>

                    <div className="space-y-2">
                      <div className="grid grid-cols-12 gap-2 text-[10px] font-bold text-slate-400">
                        <div className="col-span-6">Văn bản vế trái (Nội dung câu hỏi phụ)</div>
                        <div className="col-span-6">Văn bản vế phải (Đáp án đúng ghép cặp)</div>
                      </div>

                      {[0, 1, 2].map((idx) => (
                        <div key={idx} className="grid grid-cols-12 gap-2">
                          <input
                            type="text"
                            value={exerciseModal.data.options?.items[idx]?.text || ""}
                            onChange={(e) => {
                              const items = [...(exerciseModal.data.options?.items || [])];
                              items[idx] = { id: `item${idx + 1}`, text: e.target.value };
                              setExerciseModal((prev) => {
                                const opt = { ...prev.data.options, items };
                                return { ...prev, data: { ...prev.data, options: opt } };
                              });
                            }}
                            placeholder={`Mảnh vế trái ${idx + 1}`}
                            className="col-span-6 px-2 py-1 rounded border border-slate-200 text-xs"
                          />
                          <input
                            type="text"
                            value={exerciseModal.data.options?.targets[idx]?.label || ""}
                            onChange={(e) => {
                              const targets = [...(exerciseModal.data.options?.targets || [])];
                              targets[idx] = { id: `target${idx + 1}`, label: e.target.value };
                              
                              // Đồng thời update positions correct_answer
                              const positions = { ...(exerciseModal.data.correct_answer?.positions || {}) };
                              positions[`item${idx + 1}`] = `target${idx + 1}`;

                              setExerciseModal((prev) => {
                                const opt = { ...prev.data.options, targets };
                                return {
                                  ...prev,
                                  data: {
                                    ...prev.data,
                                    options: opt,
                                    correct_answer: { positions },
                                  },
                                };
                              });
                            }}
                            placeholder={`Mảnh vế phải ${idx + 1}`}
                            className="col-span-6 px-2 py-1 rounded border border-slate-200 text-xs font-bold"
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-bold text-slate-400 block mb-1">Gợi ý dành cho bé (Khi làm sai)</label>
                    <input
                      type="text"
                      value={exerciseModal.data.hint || ""}
                      onChange={(e) =>
                        setExerciseModal((prev) => ({ ...prev, data: { ...prev.data, hint: e.target.value } }))
                      }
                      placeholder="Hãy áp dụng công thức..."
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-rose-500 text-xs text-slate-700"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-400 block mb-1">Điểm thưởng khi làm đúng</label>
                    <input
                      type="number"
                      value={exerciseModal.data.points_reward}
                      onChange={(e) =>
                        setExerciseModal((prev) => ({ ...prev, data: { ...prev.data, points_reward: e.target.value } }))
                      }
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-rose-500 text-xs font-bold text-slate-700"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-400 block mb-1">Lời giải chi tiết (Hiện khi xem đáp án)</label>
                  <textarea
                    value={exerciseModal.data.explanation || ""}
                    onChange={(e) =>
                      setExerciseModal((prev) => ({ ...prev, data: { ...prev.data, explanation: e.target.value } }))
                    }
                    placeholder="Giải chi tiết từng bước..."
                    rows={3}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-rose-500 text-xs text-slate-700 font-medium"
                  />
                </div>

              </div>

              <div className="p-5 border-t border-slate-100 flex justify-end gap-2 shrink-0 bg-slate-50/50">
                <button
                  type="button"
                  onClick={() => setExerciseModal({ open: false, mode: "create", data: null })}
                  className="px-4 py-2 bg-white hover:bg-slate-50 border border-slate-200 text-slate-600 rounded-xl text-xs font-bold transition-all"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-rose-500 hover:bg-rose-600 text-white rounded-xl text-xs font-bold transition-all flex items-center gap-1"
                >
                  <Save className="w-4 h-4" /> Lưu câu hỏi
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppLayout>
  );
}
