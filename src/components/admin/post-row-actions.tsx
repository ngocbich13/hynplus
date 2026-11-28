"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Edit3, Eye, EyeOff, Send, Trash2 } from "lucide-react";
import {
  deletePostAction,
  updatePostStatusAction,
} from "@/app/admin/actions";
import type { PostStatus } from "@/types/database";

interface PostRowActionsProps {
  postId: string;
  postTitle: string;
  postSlug: string;
  currentStatus: PostStatus;
}

export function PostRowActions({
  postId,
  postTitle,
  postSlug,
  currentStatus,
}: PostRowActionsProps) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  const handleStatusChange = async (newStatus: PostStatus) => {
    setBusy(true);
    try {
      const res = await updatePostStatusAction(postId, newStatus);
      if (!res.success) {
        window.alert(res.error || "Không thể đổi trạng thái bài viết.");
        return;
      }
      router.refresh();
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async () => {
    const confirmed = window.confirm(
      `Bạn có chắc chắn muốn xóa bài viết "${postTitle}" không?`
    );
    if (!confirmed) return;

    setBusy(true);
    try {
      const res = await deletePostAction(postId);
      if (!res.success) {
        window.alert(res.error || "Không thể xóa bài viết.");
        return;
      }
      router.refresh();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex flex-wrap items-center justify-end gap-2">
      <Link
        href={`/bai-viet/${postSlug}`}
        target="_blank"
        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-[12px] border border-[var(--border)] bg-white/80 hover:bg-white text-[var(--text)] text-xs font-medium transition-colors"
        title="Xem thử ngoài trang công khai"
      >
        <Eye className="w-3.5 h-3.5 text-[var(--primary-strong)]" />
        <span>Xem</span>
      </Link>

      <Link
        href={`/admin/bai-viet/${postId}`}
        className="btn-primary inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold"
      >
        <Edit3 className="w-3.5 h-3.5" />
        <span>Sửa</span>
      </Link>

      {currentStatus !== "published" ? (
        <button
          type="button"
          disabled={busy}
          onClick={() => handleStatusChange("published")}
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-[12px] bg-[#E0FAF0] hover:bg-[#CCF5E5] text-[#0D9468] text-xs font-semibold cursor-pointer disabled:opacity-50 transition-colors"
          title="Đăng công khai bài viết"
        >
          <Send className="w-3.5 h-3.5" />
          <span>Đăng</span>
        </button>
      ) : (
        <button
          type="button"
          disabled={busy}
          onClick={() => handleStatusChange("hidden")}
          className="btn-soft inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold cursor-pointer disabled:opacity-50"
          title="Tạm ẩn bài viết"
        >
          <EyeOff className="w-3.5 h-3.5" />
          <span>Ẩn</span>
        </button>
      )}

      <button
        type="button"
        disabled={busy}
        onClick={handleDelete}
        className="inline-flex items-center gap-1 p-2 rounded-[12px] bg-[#FFEAF2] hover:bg-[#FFD6E6] text-[#D9468F] text-xs font-medium cursor-pointer disabled:opacity-50 transition-colors"
        title="Xóa bài viết"
      >
        <Trash2 className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}
