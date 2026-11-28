"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Eye, Mail, Trash2 } from "lucide-react";
import {
  deleteFeedbackAction,
  updateFeedbackStatusAction,
} from "@/app/admin/actions";
import type { Feedback, FeedbackKind, FeedbackStatus } from "@/types/database";

function getKindLabel(kind: FeedbackKind): string {
  switch (kind) {
    case "suggestion":
      return "Góp ý";
    case "broken_link":
      return "Link hỏng";
    case "request":
      return "Yêu cầu tài liệu";
    case "copyright":
      return "Báo vi phạm bản quyền";
  }
}

interface FeedbackManagerProps {
  items: Feedback[];
}

export function FeedbackManager({ items }: FeedbackManagerProps) {
  const router = useRouter();
  const [busyId, setBusyId] = useState<string | null>(null);

  const handleStatus = async (id: string, status: FeedbackStatus) => {
    setBusyId(id);
    try {
      const res = await updateFeedbackStatusAction(id, status);
      if (!res.success) {
        window.alert(res.error || "Không thể cập nhật trạng thái góp ý.");
        return;
      }
      router.refresh();
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (id: string) => {
    const confirmed = window.confirm("Bạn có chắc chắn muốn xóa góp ý này?");
    if (!confirmed) return;

    setBusyId(id);
    try {
      const res = await deleteFeedbackAction(id);
      if (!res.success) {
        window.alert(res.error || "Không thể xóa góp ý.");
        return;
      }
      router.refresh();
    } finally {
      setBusyId(null);
    }
  };

  if (items.length === 0) {
    return (
      <div className="glass-card p-10 text-center text-xs text-[var(--text-muted)]">
        Chưa có góp ý nào trong mục này.
      </div>
    );
  }

  return (
    <div className="glass-card divide-y divide-[var(--border)] overflow-hidden">
      {items.map((item) => {
        const isBusy = busyId === item.id;
        return (
          <div
            key={item.id}
            className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-start justify-between gap-4 hover:bg-white/40 transition-colors"
          >
            <div className="space-y-2 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="pill px-3 py-0.5 bg-[var(--primary-soft)] text-[var(--primary-strong)] text-xs font-semibold">
                  {getKindLabel(item.kind)}
                </span>
                <span
                  className={`pill px-3 py-0.5 text-[11px] font-semibold ${
                    item.status === "new"
                      ? "bg-[#FFE6F0] text-[#D9468F]"
                      : item.status === "read"
                      ? "bg-[#E6F2FF] text-[#3B82F6]"
                      : "bg-[#E0FAF0] text-[#0D9468]"
                  }`}
                >
                  {item.status === "new"
                    ? "Mới"
                    : item.status === "read"
                    ? "Đã đọc"
                    : "Đã xử lý"}
                </span>
                <span className="text-xs text-[var(--text-muted)]">
                  {new Date(item.created_at).toLocaleString("vi-VN")}
                </span>
              </div>

              <p className="text-sm text-[var(--text)] whitespace-pre-line leading-relaxed">
                {item.message}
              </p>

              {item.email && (
                <p className="text-xs text-[var(--text-muted)] inline-flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-[var(--primary-strong)]" />
                  <span>Email người gửi: {item.email}</span>
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {item.status === "new" && (
                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => handleStatus(item.id, "read")}
                  className="btn-soft inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold cursor-pointer disabled:opacity-50"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Đánh dấu đã đọc</span>
                </button>
              )}

              {item.status !== "resolved" && (
                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => handleStatus(item.id, "resolved")}
                  className="btn-primary inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold cursor-pointer disabled:opacity-50"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>Đã xử lý</span>
                </button>
              )}

              <button
                type="button"
                disabled={isBusy}
                onClick={() => handleDelete(item.id)}
                className="p-2 rounded-[12px] bg-[#FFEAF2] hover:bg-[#FFD6E6] text-[#D9468F] cursor-pointer disabled:opacity-50 transition-colors"
                title="Xóa góp ý"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
