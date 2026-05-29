import type { Metadata } from "next";
import { Outfit } from "next/font/google";
import "./globals.css";

/**
 * Root Layout - Layout gốc cho toàn bộ ứng dụng
 * 
 * Thiết lập:
 * - Font chữ Outfit (thân thiện, hiện đại, dễ đọc cho trẻ em)
 * - Metadata SEO cho toàn bộ trang
 * - Ngôn ngữ tiếng Việt
 */

// Font Outfit - Bo tròn, thân thiện cho trẻ em
const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin", "latin-ext"],
  weight: ["300", "400", "500", "600", "700", "800"],
});

// SEO Metadata
export const metadata: Metadata = {
  title: "Toán Lớp 5 - E-Learning | Kết nối tri thức",
  description:
    "Hệ thống E-Learning tự học Toán lớp 5 theo SGK Kết nối tri thức với cuộc sống. Học qua bài giảng, bài tập tương tác, cày điểm và nhận huy hiệu!",
  keywords: [
    "toán lớp 5",
    "e-learning",
    "kết nối tri thức",
    "học toán online",
    "bài tập toán lớp 5",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi" className={`${outfit.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col font-[var(--font-outfit)]">
        {children}
      </body>
    </html>
  );
}
