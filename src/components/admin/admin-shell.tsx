"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  BookOpen,
  FileText,
  FolderTree,
  Home,
  Menu,
  MessageSquare,
  PlusCircle,
  Users,
  X,
} from "lucide-react";
import { SignOutButton } from "@/components/sign-out-button";

interface AdminShellProps {
  displayName: string;
  children: React.ReactNode;
}

const NAV_ITEMS = [
  { href: "/admin", label: "Thống kê", icon: BarChart3, exact: true },
  {
    href: "/admin/bai-viet",
    label: "Bài viết",
    icon: FileText,
    exact: false,
  },
  {
    href: "/admin/danh-muc",
    label: "Danh mục",
    icon: FolderTree,
    exact: false,
  },
  { href: "/admin/gop-y", label: "Góp ý", icon: MessageSquare, exact: false },
  {
    href: "/admin/thanh-vien",
    label: "Thành viên",
    icon: Users,
    exact: false,
  },
];

export function AdminShell({ displayName, children }: AdminShellProps) {
  const pathname = usePathname();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const isItemActive = (href: string, exact: boolean) => {
    if (exact) return pathname === href;
    return pathname === href || pathname?.startsWith(`${href}/`);
  };

  return (
    <div className="min-h-screen flex flex-col pb-16 lg:pb-0">
      {/* Header mỏng trên Mobile */}
      <header className="glass-header sticky top-0 z-30 lg:hidden">
        <div className="px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setDrawerOpen((v) => !v)}
              aria-label="Mở menu quản trị"
              className="w-9 h-9 rounded-[12px] bg-[var(--primary-soft)] text-[var(--primary-strong)] flex items-center justify-center cursor-pointer"
            >
              {drawerOpen ? (
                <X className="w-5 h-5" />
              ) : (
                <Menu className="w-5 h-5" />
              )}
            </button>
            <Link href="/admin" className="font-bold text-base text-[var(--text)]">
              Quản trị Kho Tài Liệu
            </Link>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/admin/bai-viet/moi"
              className="btn-primary px-3 py-1.5 text-xs font-semibold inline-flex items-center gap-1"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              <span>Đăng bài</span>
            </Link>
            <Link
              href="/"
              className="btn-soft px-3 py-1.5 text-xs font-semibold inline-flex items-center gap-1"
            >
              <Home className="w-3.5 h-3.5" />
              <span>Trang chủ</span>
            </Link>
          </div>
        </div>

        {/* Menu trượt khi bấm Hamburger trên mobile */}
        {drawerOpen && (
          <div className="px-4 pb-4 pt-2 border-t border-[var(--border)] bg-white/95 backdrop-blur-md space-y-1.5">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = isItemActive(item.href, item.exact);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setDrawerOpen(false)}
                  className={`flex items-center gap-3 px-3.5 py-2.5 rounded-[12px] text-sm transition-all ${
                    active
                      ? "bg-[var(--primary-soft)] text-[var(--primary-strong)] font-semibold"
                      : "text-[var(--text-muted)] hover:bg-[var(--primary-soft)]/60 hover:text-[var(--primary-strong)] font-medium"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
            <div className="pt-2 border-t border-[var(--border)] flex items-center justify-between">
              <span className="text-xs text-[var(--text-muted)]">
                Xin chào, <strong className="text-[var(--text)]">{displayName}</strong>
              </span>
              <SignOutButton />
            </div>
          </div>
        )}
      </header>

      {/* Bố cục chính: Sidebar trái trên Desktop + Nội dung bên phải */}
      <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 flex-1 flex flex-col lg:flex-row gap-7 items-start">
        {/* Sidebar trái cố định trên Desktop */}
        <aside className="hidden lg:flex lg:flex-col w-64 shrink-0 glass-card p-5 sticky top-6 space-y-6">
          {/* Logo & Lời chào Admin */}
          <div className="flex items-center gap-3 pb-4 border-b border-[var(--border)]">
            <div
              className="w-10 h-10 rounded-[12px] flex items-center justify-center text-white shadow-2xs shrink-0"
              style={{
                background:
                  "linear-gradient(135deg, var(--primary-strong) 0%, var(--primary) 100%)",
              }}
            >
              <BookOpen className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <Link
                href="/admin"
                className="font-bold text-base text-[var(--text)] block truncate"
              >
                Kho Tài Liệu
              </Link>
              <span className="text-xs text-[var(--text-muted)] block truncate">
                Admin · {displayName}
              </span>
            </div>
          </div>

          {/* Nút Đăng bài mới nổi bật */}
          <Link
            href="/admin/bai-viet/moi"
            className="btn-primary w-full py-2.5 px-4 text-sm font-semibold flex items-center justify-center gap-2 shadow-2xs"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Đăng bài viết mới</span>
          </Link>

          {/* Menu điều hướng dọc (Icon + Chữ) */}
          <nav className="space-y-1.5 flex-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = isItemActive(item.href, item.exact);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 px-4 py-2.5 rounded-[12px] text-sm transition-all duration-200 ${
                    active
                      ? "bg-[var(--primary-soft)] text-[var(--primary-strong)] font-semibold"
                      : "text-[var(--text-muted)] hover:bg-[var(--primary-soft)]/60 hover:text-[var(--primary-strong)] font-medium"
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Nút Thoát về trang chủ & Đăng xuất ở cuối Sidebar */}
          <div className="pt-4 border-t border-[var(--border)] space-y-2">
            <Link
              href="/"
              className="btn-soft w-full py-2.5 px-3.5 text-xs font-semibold flex items-center justify-center gap-2"
            >
              <Home className="w-4 h-4" />
              <span>Thoát về trang chủ</span>
            </Link>
            <div className="flex justify-center">
              <SignOutButton />
            </div>
          </div>
        </aside>

        {/* Nội dung chính của trang Quản trị */}
        <main className="flex-1 w-full min-w-0">{children}</main>
      </div>

      {/* Thanh menu dưới cùng (Bottom Bar) trên Mobile */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-30 glass-header border-t border-[var(--border)] px-2 py-1.5 flex items-center justify-around">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = isItemActive(item.href, item.exact);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center gap-0.5 px-2.5 py-1 rounded-[10px] text-[11px] transition-colors ${
                active
                  ? "text-[var(--primary-strong)] font-semibold bg-[var(--primary-soft)]"
                  : "text-[var(--text-muted)]"
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
