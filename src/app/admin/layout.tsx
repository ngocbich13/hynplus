import Link from "next/link";
import { redirect } from "next/navigation";
import { ShieldAlert } from "lucide-react";
import { AdminShell } from "@/components/admin/admin-shell";
import { SignOutButton } from "@/components/sign-out-button";
import { getCurrentUserWithProfile } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, profile, isAdmin } = await getCurrentUserWithProfile();

  if (!user) {
    redirect("/dang-nhap?next=/admin");
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-4 py-12">
        <div className="glass-card p-8 max-w-md w-full text-center">
          <div className="w-14 h-14 rounded-full bg-[#FFEAF2] text-[#D9468F] flex items-center justify-center mx-auto mb-4">
            <ShieldAlert className="w-7 h-7" />
          </div>
          <h1 className="text-lg font-bold text-[var(--text)] mb-2">
            Không có quyền truy cập (403)
          </h1>
          <p className="text-xs sm:text-sm text-[var(--text-muted)] mb-6 leading-relaxed">
            Tài khoản của bạn đang ở vai trò <strong>Thành viên (member)</strong>
            . Khu vực Quản trị chỉ dành riêng cho Admin.
          </p>
          <div className="flex items-center justify-center gap-3">
            <Link
              href="/"
              className="btn-primary px-4 py-2 text-xs font-semibold"
            >
              Về trang chủ
            </Link>
            <SignOutButton />
          </div>
        </div>
      </div>
    );
  }

  const displayName =
    profile?.display_name || user.email?.split("@")[0] || "Admin";

  return <AdminShell displayName={displayName}>{children}</AdminShell>;
}
