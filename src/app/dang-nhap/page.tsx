"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AlertCircle, BookOpen, Lock, LogIn, Mail } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextUrl = searchParams.get("next") || "/";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(
    searchParams.get("error")
      ? "Xác thực không thành công hoặc liên kết đã hết hạn."
      : null
  );
  const [loading, setLoading] = useState(false);
  const [oauthLoading, setOauthLoading] = useState(false);

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setLoading(true);

    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) {
        setErrorMsg(
          error.message === "Invalid login credentials"
            ? "Email hoặc mật khẩu không chính xác."
            : error.message
        );
        return;
      }

      const safeNext = nextUrl.startsWith("/") ? nextUrl : "/";
      router.push(safeNext);
      router.refresh();
    } catch {
      setErrorMsg("Đã xảy ra lỗi khi đăng nhập. Vui lòng thử lại.");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setErrorMsg(null);
    setOauthLoading(true);

    try {
      const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
      const publishableKey =
        process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim();

      if (supabaseUrl && publishableKey) {
        const settingsRes = await fetch(`${supabaseUrl}/auth/v1/settings`, {
          headers: { apikey: publishableKey },
        });
        if (settingsRes.ok) {
          const settings = (await settingsRes.json()) as {
            external?: { google?: boolean };
          };
          if (settings.external && settings.external.google === false) {
            setErrorMsg(
              "Đăng nhập bằng Google hiện chưa được bật trên Supabase Dashboard (Authentication → Sign In / Providers → Google). Vui lòng đăng nhập bằng Email & Mật khẩu bên dưới, hoặc bật Google Provider trong Supabase."
            );
            setOauthLoading(false);
            return;
          }
        }
      }

      const supabase = createClient();
      const safeNext = nextUrl.startsWith("/") ? nextUrl : "/";
      const redirectTo = `${window.location.origin}/auth/callback?next=${encodeURIComponent(
        safeNext
      )}`;

      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo,
        },
      });

      if (error) {
        setErrorMsg(`Không thể đăng nhập bằng Google: ${error.message}`);
        setOauthLoading(false);
      }
    } catch {
      setErrorMsg("Không thể khởi tạo đăng nhập Google.");
      setOauthLoading(false);
    }
  };

  return (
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
          Đăng nhập Kho Tài Liệu
        </h1>
        <p className="text-xs text-[var(--text-muted)] mt-1">
          Đăng nhập bằng email hoặc tài khoản Google của bạn
        </p>
      </div>

      {errorMsg && (
        <div className="mb-4 p-3.5 rounded-[12px] bg-[#FFEAF2] border border-[#FFC9DE] text-xs text-[#C83E73] flex items-start gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{errorMsg}</span>
        </div>
      )}

      <button
        type="button"
        onClick={handleGoogleLogin}
        disabled={oauthLoading || loading}
        className="w-full py-2.5 px-4 rounded-[12px] border border-[var(--border)] bg-white/85 hover:bg-white text-[var(--text)] font-semibold text-sm transition-all flex items-center justify-center gap-2.5 cursor-pointer disabled:opacity-50 mb-4 shadow-2xs"
      >
        <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
          <path
            fill="#4285F4"
            d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
          />
          <path
            fill="#34A853"
            d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
          />
          <path
            fill="#FBBC05"
            d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
          />
          <path
            fill="#EA4335"
            d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
          />
        </svg>
        <span>
          {oauthLoading ? "Đang chuyển hướng..." : "Tiếp tục với Google"}
        </span>
      </button>

      <div className="relative flex py-2 items-center mb-4">
        <div className="flex-grow border-t border-[var(--border)]" />
        <span className="flex-shrink mx-3 text-xs text-[var(--text-muted)]">
          hoặc dùng email
        </span>
        <div className="flex-grow border-t border-[var(--border)]" />
      </div>

      <form onSubmit={handleEmailLogin} className="space-y-4">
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
          <div className="flex items-center justify-between mb-1.5">
            <label
              htmlFor="password"
              className="block text-xs font-semibold text-[var(--text)]"
            >
              Mật khẩu
            </label>
            <Link
              href="/quen-mat-khau"
              className="text-xs font-medium text-[var(--primary-strong)] hover:underline"
            >
              Quên mật khẩu?
            </Link>
          </div>
          <div className="relative">
            <Lock className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              id="password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="input-control w-full pl-10 pr-3.5 py-2.5 text-sm"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading || oauthLoading}
          className="btn-primary w-full py-2.5 px-4 font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
        >
          <LogIn className="w-4 h-4" />
          <span>{loading ? "Đang đăng nhập..." : "Đăng nhập"}</span>
        </button>
      </form>

      <p className="mt-6 text-center text-xs text-[var(--text-muted)]">
        Chưa có tài khoản?{" "}
        <Link
          href="/dang-ky"
          className="font-semibold text-[var(--primary-strong)] hover:underline"
        >
          Đăng ký thành viên mới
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
  );
}

export default function LoginPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <Suspense
          fallback={
            <div className="glass-card p-8 max-w-md w-full text-center text-sm text-[var(--text-muted)]">
              Đang tải biểu mẫu đăng nhập...
            </div>
          }
        >
          <LoginForm />
        </Suspense>
      </main>
    </div>
  );
}
