"use client";

import { useEffect, useRef } from "react";
import katex from "katex";
import "katex/dist/katex.min.css"; // CSS bắt buộc để KaTeX hiển thị đúng công thức

interface MathRendererProps {
  math: string;
  block?: boolean;
  className?: string;
}

/**
 * MathRenderer Component - Hiển thị công thức Toán (LaTeX) trực quan
 * 
 * Hỗ trợ render văn bản hỗn hợp (mixed text) chứa công thức toán đặt giữa ký tự $...$
 * Ví dụ: "Rút gọn phân số $\frac{15}{25}$ ta được..."
 */
export default function MathRenderer({ math, block = false, className = "" }: MathRendererProps) {
  const containerRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    // Reset nội dung cũ
    containerRef.current.innerHTML = "";

    // Bảo vệ khi math bị undefined hoặc null
    if (!math) {
      return;
    }

    try {
      // Tách chuỗi theo ký tự $
      // - Phần ở vị trí chẵn (0, 2, 4...) là văn bản thường
      // - Phần ở vị trí lẻ (1, 3, 5...) là công thức Toán (LaTeX)
      const parts = String(math).split("$");

      parts.forEach((part, index) => {
        if (index % 2 === 1) {
          // Là phần công thức Toán
          const katexSpan = document.createElement("span");
          katexSpan.className = "inline-block px-0.5";
          try {
            katex.render(part, katexSpan, {
              displayMode: false, // luôn dùng inline-mode bên trong dòng văn bản hỗn hợp
              throwOnError: false,
              errorColor: "#ef4444",
            });
          } catch (e) {
            console.error("Lỗi biên dịch KaTeX phần nhỏ:", e);
            katexSpan.textContent = part;
            katexSpan.style.color = "#ef4444";
          }
          containerRef.current?.appendChild(katexSpan);
        } else {
          // Là phần chữ thường
          if (part) {
            const textNode = document.createTextNode(part);
            containerRef.current?.appendChild(textNode);
          }
        }
      });
    } catch (err) {
      console.error("Lỗi biên dịch LaTeX tổng quát: ", err);
      containerRef.current.textContent = String(math);
    }
  }, [math, block]);

  return (
    <span 
      ref={containerRef} 
      className={`${block ? "block my-4 overflow-x-auto text-center font-bold" : "inline-block"} ${className}`}
    />
  );
}
