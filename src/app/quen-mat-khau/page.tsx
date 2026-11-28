"use client";

import { useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Mail,
  Send,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleResetRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    setLoading(true);

    try {
      const supabase = createClient();
      const redirectTo = `${window.location.origin}/auth/callback?next=/dat-lai-mat-khau`;

      const { error } = await supabase.auth.resetPasswordForEmail(
        email.trim(),
        {
          redirectTo,
        }
      );

      if (error) {
        setErrorMsg(error.message);
        return;
      }

      setSuccessMsg(
        "Đã gửi liên kết đặt lại mật khẩu! Vui lòng kiểm tra hộp thư email của bạn."
      );
    } catch {
      setErrorMsg("Không thể gửi yêu cầu đặt lại mật khẩu. Vui lòng thử lại.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-page text-slate-800">
      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="bg-white rounded-lg border border-slate-200 shadow-2xs p-6 sm:p-8 max-w-md w-full">
          <div className="text-center mb-6">
            <Link
              href="/"
              className="inline-flex items-center justify-center w-11 h-11 rounded-lg bg-navy text-white mb-3"
            >
              <BookOpen className="w-6 h-6" />
            </Link>
            <h1 className="text-xl font-extrabold text-navy">Quên mật khẩu</h1>
            <p className="text-xs text-slate-500 mt-1">
              Nhập email đã đăng ký để nhận liên kết khôi phục mật khẩu
            </p>
          </div>

          {errorMsg && (
            <div className="mb-4 p-3 rounded-md bg-red-50 border border-red-200 text-xs text-red-700 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="mb-4 p-3.5 rounded-md bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{successMsg}</span>
            </div>
          )}

          <form onSubmit={handleResetRequest} className="space-y-4">
            <div>
              <label
                htmlFor="email"
                className="block text-xs font-semibold text-slate-700 mb-1"
              >
                Địa chỉ Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="ban@example.com"
                  className="w-full pl-9 pr-3.5 py-2 rounded-md border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:border-primary"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 px-4 rounded-md bg-primary hover:bg-primary-hover text-white font-semibold text-sm transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              <Send className="w-4 h-4" />
              <span>
                {loading ? "Đang gửi..." : "Gửi liên kết đặt lại mật khẩu"}
              </span>
            </button>
          </form>

          <div className="mt-6 text-center">
            <Link
              href="/dang-nhap"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:text-navy"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Quay lại trang Đăng nhập</span>
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
