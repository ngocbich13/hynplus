import Link from "next/link";
import { BookOpen, Home } from "lucide-react";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />

      <main className="max-w-7xl w-full mx-auto px-4 py-16 flex-1 flex items-center justify-center">
        <div className="glass-card p-8 sm:p-10 max-w-md w-full text-center">
          <div className="w-14 h-14 rounded-full bg-[var(--primary-soft)] text-[var(--primary-strong)] flex items-center justify-center mx-auto mb-4">
            <BookOpen className="w-7 h-7" />
          </div>
          <h1 className="text-xl font-bold text-[var(--text)] mb-2">
            Không tìm thấy trang yêu cầu
          </h1>
          <p className="text-xs sm:text-sm text-[var(--text-muted)] mb-6 leading-relaxed">
            Bài viết hoặc danh mục bạn đang tìm không tồn tại hoặc đã bị ẩn.
          </p>
          <Link
            href="/"
            className="btn-primary inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold"
          >
            <Home className="w-4 h-4" />
            <span>Về trang chủ</span>
          </Link>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
