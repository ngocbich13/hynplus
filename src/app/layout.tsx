import type { Metadata } from "next";
import { Be_Vietnam_Pro } from "next/font/google";
import "./globals.css";

const beVietnamPro = Be_Vietnam_Pro({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-be-vietnam-pro",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Kho Tài Liệu - Chia sẻ tài liệu, khóa học, kiến thức miễn phí",
  description:
    "Website phi thương mại chia sẻ tài liệu, ebook, khóa học và kiến thức miễn phí. Xem và tải nhanh không bắt buộc đăng nhập.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi" className={beVietnamPro.variable}>
      <body className="min-h-screen antialiased relative selection:bg-[#8EC5FF]/30 selection:text-[#1F2A44]">
        {/* Các đốm gradient mờ cố định phía sau tạo chiều sâu cho Glassmorphism */}
        <div
          aria-hidden="true"
          className="fixed inset-0 overflow-hidden pointer-events-none -z-10"
        >
          <div
            className="absolute -top-28 -left-24 w-[420px] h-[420px] rounded-full blur-3xl opacity-55"
            style={{
              background:
                "radial-gradient(circle, rgba(142,197,255,0.55) 0%, rgba(142,197,255,0) 70%)",
            }}
          />
          <div
            className="absolute top-1/4 -right-28 w-[460px] h-[460px] rounded-full blur-3xl opacity-50"
            style={{
              background:
                "radial-gradient(circle, rgba(255,201,222,0.55) 0%, rgba(255,201,222,0) 70%)",
            }}
          />
          <div
            className="absolute -bottom-32 left-1/3 w-[500px] h-[500px] rounded-full blur-3xl opacity-45"
            style={{
              background:
                "radial-gradient(circle, rgba(142,197,255,0.45) 0%, rgba(142,197,255,0) 70%)",
            }}
          />
        </div>

        {children}
      </body>
    </html>
  );
}
