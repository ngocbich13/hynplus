"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Script from "next/script";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Mail,
  MessageSquareHeart,
  Send,
} from "lucide-react";
import { submitFeedbackAction } from "@/app/gop-y/actions";
import type { FeedbackKind } from "@/types/database";

declare global {
  interface Window {
    onTurnstileSuccess?: (token: string) => void;
  }
}

export default function FeedbackPage() {
  const [kind, setKind] = useState<FeedbackKind>("suggestion");
  const [message, setMessage] = useState("");
  const [email, setEmail] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [turnstileToken, setTurnstileToken] = useState("");

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const turnstileSiteKey =
    process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim() || "";

  useEffect(() => {
    window.onTurnstileSuccess = (token: string) => {
      setTurnstileToken(token);
    };
    return () => {
      delete window.onTurnstileSuccess;
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    setLoading(true);

    try {
      const res = await submitFeedbackAction({
        kind,
        message,
        email,
        honeypot,
        turnstileToken: turnstileToken || undefined,
      });

      if (!res.success) {
        setErrorMsg(res.error || "Không thể gửi góp ý.");
        return;
      }

      setSuccessMsg(
        "Cảm ơn bạn! Góp ý của bạn đã được gửi tới Quản trị viên."
      );
      setMessage("");
      setEmail("");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      {turnstileSiteKey && (
        <Script
          src="https://challenges.cloudflare.com/turnstile/v0/api.js"
          strategy="afterInteractive"
        />
      )}

      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="glass-card p-7 sm:p-8 max-w-lg w-full space-y-6">
          <div className="text-center space-y-2">
            <div className="w-12 h-12 rounded-[14px] bg-[var(--accent-soft)] text-[#D9468F] flex items-center justify-center mx-auto shadow-2xs">
              <MessageSquareHeart className="w-6 h-6" />
            </div>
            <h1 className="text-xl font-bold text-[var(--text)]">
              Gửi góp ý cho Kho Tài Liệu
            </h1>
            <p className="text-xs text-[var(--text-muted)]">
              Đóng góp ý kiến, báo link tải bị hỏng hoặc yêu cầu bổ sung tài
              liệu mới
            </p>
          </div>

          {errorMsg && (
            <div className="p-3.5 rounded-[12px] bg-[#FFEAF2] border border-[#FFC9DE] text-xs text-[#C83E73] flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="p-4 rounded-[12px] bg-[#E6FAF2] border border-[#A7F3D0] text-xs text-[#0F8A5F] flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{successMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Trường Honeypot ẩn chống bot spam */}
            <div className="hidden" aria-hidden="true">
              <label htmlFor="website_url">Website</label>
              <input
                id="website_url"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={honeypot}
                onChange={(e) => setHoneypot(e.target.value)}
              />
            </div>

            <div>
              <label
                htmlFor="kind"
                className="block text-xs font-semibold text-[var(--text)] mb-1.5"
              >
                Loại thông tin <span className="text-[#D9468F]">*</span>
              </label>
              <select
                id="kind"
                value={kind}
                onChange={(e) => setKind(e.target.value as FeedbackKind)}
                className="input-control w-full px-3.5 py-2.5 text-sm"
              >
                <option value="suggestion">Góp ý cải thiện</option>
                <option value="broken_link">Báo link tải bị hỏng</option>
                <option value="request">Yêu cầu tài liệu / sách mới</option>
                <option value="copyright">Báo vi phạm bản quyền</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="message"
                className="block text-xs font-semibold text-[var(--text)] mb-1.5"
              >
                Nội dung chi tiết <span className="text-[#D9468F]">*</span>
              </label>
              <textarea
                id="message"
                required
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Nhập nội dung góp ý, tên sách bạn cần tìm hoặc đường dẫn bài viết có link hỏng..."
                className="input-control w-full px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label
                htmlFor="email"
                className="block text-xs font-semibold text-[var(--text)] mb-1.5"
              >
                Email của bạn (không bắt buộc)
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="ban@example.com"
                  className="input-control w-full pl-10 pr-3.5 py-2.5 text-sm"
                />
              </div>
            </div>

            {turnstileSiteKey && (
              <div className="pt-1 flex justify-center">
                <div
                  className="cf-turnstile"
                  data-sitekey={turnstileSiteKey}
                  data-callback="onTurnstileSuccess"
                />
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full py-2.5 px-4 font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              <Send className="w-4 h-4" />
              <span>{loading ? "Đang gửi..." : "Gửi góp ý"}</span>
            </button>
          </form>

          <div className="pt-3 border-t border-[var(--border)] text-center">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-muted)] hover:text-[var(--primary-strong)]"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Quay về trang chủ</span>
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
