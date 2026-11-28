"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  Lock,
  Mail,
  User,
  UserPlus,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export default function RegisterPage() {
  const router = useRouter();
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (password.length < 6) {
      setErrorMsg("Mật khẩu phải có ít nhất 6 ký tự.");
      return;
    }

    if (password !== confirmPassword) {
      setErrorMsg("Mật khẩu xác nhận không khớp.");
      return;
    }

    setLoading(true);
    try {
      const supabase = createClient();
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: {
            display_name: displayName.trim() || email.split("@")[0],
          },
          emailRedirectTo: `${window.location.origin}/auth/callback`,
        },
      });

      if (error) {
        setErrorMsg(error.message);
        return;
      }

      if (data.session) {
        router.push("/");
        router.refresh();
      } else {
        setSuccessMsg(
          "Đăng ký tài khoản thành công! Vui lòng kiểm tra hộp thư email để xác nhận tài khoản."
        );
      }
    } catch {
      setErrorMsg("Đã xảy ra lỗi khi đăng ký. Vui lòng thử lại.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="glass-card p-7 sm:p-8 max-w-md w-full">
          <div className="text-center mb-6">
            <Link
              href="/"
              className="inline-flex items-center justify-center w-12 h-12 rounded-[14px] text-white mb-3 shadow-2xs"
              style={{
                background:
                  "linear-gradient(135deg, var(--primary-strong) 0%, var(--primary) 100%)",
              }}
            >
              <BookOpen className="w-6 h-6" />
            </Link>
            <h1 className="text-xl font-bold text-[var(--text)]">
              Đăng ký Thành viên
            </h1>
            <p className="text-xs text-[var(--text-muted)] mt-1">
              Tạo tài khoản miễn phí tại Kho Tài Liệu
            </p>
          </div>

          {errorMsg && (
            <div className="mb-4 p-3.5 rounded-[12px] bg-[#FFEAF2] border border-[#FFC9DE] text-xs text-[#C83E73] flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="mb-4 p-3.5 rounded-[12px] bg-[#E6FAF2] border border-[#A7F3D0] text-xs text-[#0F8A5F] flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              <div>
                <p>{successMsg}</p>
                <Link
                  href="/dang-nhap"
                  className="inline-block mt-2 font-semibold text-[var(--primary-strong)] underline"
                >
                  Chuyển đến trang Đăng nhập &rarr;
                </Link>
              </div>
            </div>
          )}

          <form onSubmit={handleRegister} className="space-y-4">
            <div>
              <label
                htmlFor="displayName"
                className="block text-xs font-semibold text-[var(--text)] mb-1.5"
              >
                Tên hiển thị
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="displayName"
                  type="text"
                  required
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="Nguyễn Văn A"
                  className="input-control w-full pl-10 pr-3.5 py-2.5 text-sm"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="email"
                className="block text-xs font-semibold text-[var(--text)] mb-1.5"
              >
                Địa chỉ Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="ban@example.com"
                  className="input-control w-full pl-10 pr-3.5 py-2.5 text-sm"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="password"
                className="block text-xs font-semibold text-[var(--text)] mb-1.5"
              >
                Mật khẩu (tối thiểu 6 ký tự)
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="password"
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="input-control w-full pl-10 pr-3.5 py-2.5 text-sm"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="confirmPassword"
                className="block text-xs font-semibold text-[var(--text)] mb-1.5"
              >
                Nhập lại mật khẩu
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="confirmPassword"
                  type="password"
                  required
                  minLength={6}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                  className="input-control w-full pl-10 pr-3.5 py-2.5 text-sm"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full py-2.5 px-4 font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              <UserPlus className="w-4 h-4" />
              <span>{loading ? "Đang tạo tài khoản..." : "Đăng ký"}</span>
            </button>
          </form>

          <p className="mt-6 text-center text-xs text-[var(--text-muted)]">
            Đã có tài khoản?{" "}
            <Link
              href="/dang-nhap"
              className="font-semibold text-[var(--primary-strong)] hover:underline"
            >
              Đăng nhập ngay
            </Link>
          </p>

          <div className="mt-4 pt-3 border-t border-[var(--border)] text-center">
            <Link
              href="/"
              className="text-xs font-medium text-[var(--text-muted)] hover:text-[var(--primary-strong)]"
            >
              &larr; Thoát về trang chủ
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
