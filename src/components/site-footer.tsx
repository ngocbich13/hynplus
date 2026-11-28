import Link from "next/link";
import { BookOpen, Heart } from "lucide-react";

export function SiteFooter() {
  return (
    <footer className="glass-header border-t border-[var(--border)] mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[var(--text-muted)]">
        <div className="flex items-center gap-2">
          <div
            className="w-6 h-6 rounded-[8px] flex items-center justify-center text-white"
            style={{
              background:
                "linear-gradient(135deg, var(--primary-strong) 0%, var(--primary) 100%)",
            }}
          >
            <BookOpen className="w-3.5 h-3.5" />
          </div>
          <span className="font-semibold text-[var(--text)]">Kho Tài Liệu</span>
          <span className="inline-flex items-center gap-1">
            &mdash; Chia sẻ tri thức miễn phí{" "}
            <Heart className="w-3 h-3 text-[#E26295] fill-[#FFC9DE]" />
          </span>
        </div>
        <div className="flex items-center gap-5 font-medium">
          <Link
            href="/"
            className="hover:text-[var(--primary-strong)] transition-colors"
          >
            Trang chủ
          </Link>
          <Link
            href="/tim-kiem"
            className="hover:text-[var(--primary-strong)] transition-colors"
          >
            Khám phá
          </Link>
        </div>
      </div>
    </footer>
  );
}
