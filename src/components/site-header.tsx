import Link from "next/link";
import {
  BookOpen,
  FolderOpen,
  GraduationCap,
  Lightbulb,
  MessageSquareHeart,
  Search,
  Sparkles,
  User,
} from "lucide-react";
import { SignOutButton } from "@/components/sign-out-button";
import { getCurrentUserWithProfile } from "@/lib/auth/session";

interface SiteHeaderProps {
  defaultSearchQuery?: string;
  activeNav?: "home" | "document" | "course" | "knowledge" | "feedback";
}

export async function SiteHeader({
  defaultSearchQuery = "",
  activeNav = "home",
}: SiteHeaderProps) {
  const { user, profile, isAdmin } = await getCurrentUserWithProfile();
  const displayName =
    profile?.display_name ||
    (user?.email ? user.email.split("@")[0] : null);

  const pillClass = (isActive: boolean) =>
    `pill px-4 py-1.5 text-sm transition-all duration-200 shrink-0 flex items-center gap-1.5 ${
      isActive
        ? "bg-[var(--primary-soft)] text-[var(--primary-strong)] font-semibold"
        : "text-[var(--text-muted)] hover:bg-[var(--primary-soft)] hover:text-[var(--primary-strong)] font-medium"
    }`;

  return (
    <header className="glass-header sticky top-0 z-30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-4">
        {/* Logo bên trái */}
        <Link href="/" className="flex items-center gap-2.5 shrink-0 group">
          <div
            className="w-9 h-9 rounded-[12px] flex items-center justify-center text-white shadow-2xs transition-transform duration-200 group-hover:scale-105"
            style={{
              background:
                "linear-gradient(135deg, var(--primary-strong) 0%, var(--primary) 100%)",
            }}
          >
            <BookOpen className="w-5 h-5" />
          </div>
          <span className="text-lg sm:text-xl font-bold text-[var(--text)] tracking-tight">
            Kho Tài Liệu
          </span>
        </Link>

        {/* Ô tìm kiếm bo tròn ở giữa */}
        <form
          action="/tim-kiem"
          method="GET"
          className="hidden md:flex flex-1 max-w-md mx-4"
        >
          <div className="relative w-full">
            <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              name="q"
              defaultValue={defaultSearchQuery}
              placeholder="Tìm kiếm..."
              className="w-full pl-10 pr-4 py-2 pill bg-white/80 border border-[var(--border)] text-sm text-[var(--text)] placeholder:text-[var(--text-muted)] focus:outline-none focus:bg-white focus:border-[var(--primary-strong)] focus:ring-3 focus:ring-[var(--primary-soft)] transition-all"
            />
          </div>
        </form>

        {/* Các nút bên phải */}
        <div className="flex items-center gap-2 shrink-0">
          <Link
            href="/gop-y"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[12px] text-xs font-medium text-[var(--text)] bg-white/70 hover:bg-[var(--primary-soft)] hover:text-[var(--primary-strong)] border border-[var(--border)] transition-all"
          >
            <MessageSquareHeart className="w-4 h-4 text-[#E26295]" />
            <span className="hidden sm:inline">Góp ý</span>
          </Link>

          {user ? (
            <>
              {isAdmin && (
                <Link
                  href="/admin"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[12px] text-xs font-semibold bg-[var(--primary-soft)] text-[var(--primary-strong)] hover:bg-[#8EC5FF]/30 border border-[var(--border)] transition-all"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Quản trị</span>
                </Link>
              )}
              <span className="hidden lg:inline-flex items-center gap-1.5 px-3 py-1.5 pill bg-white/80 border border-[var(--border)] text-[var(--text)] text-xs font-medium">
                <User className="w-3.5 h-3.5 text-[var(--primary-strong)]" />
                <span className="max-w-[120px] truncate">{displayName}</span>
              </span>
              <SignOutButton />
            </>
          ) : (
            <Link
              href="/dang-nhap"
              className="btn-primary inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold"
            >
              <User className="w-4 h-4" />
              <span>Đăng nhập</span>
            </Link>
          )}
        </div>
      </div>

      {/* Menu điều hướng dạng pill (bỏ khối xanh đậm) */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pb-2.5 flex items-center justify-between gap-3">
        <nav className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          <Link href="/" className={pillClass(activeNav === "home")}>
            <BookOpen className="w-4 h-4" />
            <span>Trang chủ</span>
          </Link>
          <Link
            href="/tim-kiem?type=document"
            className={pillClass(activeNav === "document")}
          >
            <FolderOpen className="w-4 h-4" />
            <span>Tài liệu &amp; Ebook</span>
          </Link>
          <Link
            href="/tim-kiem?type=course"
            className={pillClass(activeNav === "course")}
          >
            <GraduationCap className="w-4 h-4" />
            <span>Khóa học</span>
          </Link>
          <Link
            href="/tim-kiem?type=knowledge"
            className={pillClass(activeNav === "knowledge")}
          >
            <Lightbulb className="w-4 h-4" />
            <span>Kiến thức</span>
          </Link>
        </nav>

        {/* Ô tìm kiếm nhỏ trên mobile */}
        <form action="/tim-kiem" method="GET" className="md:hidden flex-1 max-w-[180px]">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              name="q"
              defaultValue={defaultSearchQuery}
              placeholder="Tìm kiếm..."
              className="w-full pl-8 pr-3 py-1.5 pill bg-white/80 border border-[var(--border)] text-xs text-[var(--text)] focus:outline-none focus:border-[var(--primary-strong)]"
            />
          </div>
        </form>
      </div>
    </header>
  );
}
