import Link from "next/link";
import { FeedbackManager } from "@/components/admin/feedback-manager";
import { createClient } from "@/lib/supabase/server";
import type { Feedback, FeedbackStatus } from "@/types/database";

export const dynamic = "force-dynamic";

interface AdminFeedbackPageProps {
  searchParams: Promise<{ status?: string }>;
}

export default async function AdminFeedbackPage({
  searchParams,
}: AdminFeedbackPageProps) {
  const sp = await searchParams;
  const filterStatus =
    sp.status === "new" || sp.status === "read" || sp.status === "resolved"
      ? (sp.status as FeedbackStatus)
      : undefined;

  const supabase = await createClient();
  let query = supabase
    .from("feedback")
    .select("*")
    .order("created_at", { ascending: false });

  if (filterStatus) {
    query = query.eq("status", filterStatus);
  }

  const { data } = await query;
  const feedbackItems: Feedback[] = data ?? [];

  const pillTabClass = (active: boolean) =>
    `pill px-4 py-1.5 text-xs transition-all ${
      active
        ? "bg-[var(--primary-soft)] text-[var(--primary-strong)] font-semibold"
        : "text-[var(--text-muted)] hover:bg-[var(--primary-soft)] hover:text-[var(--primary-strong)] font-medium"
    }`;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[var(--text)]">
            Quản lý góp ý ({feedbackItems.length})
          </h1>
          <p className="text-xs sm:text-sm text-[var(--text-muted)] mt-0.5">
            Chỉ Admin đọc được góp ý, báo link hỏng, yêu cầu tài liệu và báo bản
            quyền
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <Link href="/admin/gop-y" className={pillTabClass(!filterStatus)}>
            Tất cả
          </Link>
          <Link
            href="/admin/gop-y?status=new"
            className={pillTabClass(filterStatus === "new")}
          >
            Mới
          </Link>
          <Link
            href="/admin/gop-y?status=read"
            className={pillTabClass(filterStatus === "read")}
          >
            Đã đọc
          </Link>
          <Link
            href="/admin/gop-y?status=resolved"
            className={pillTabClass(filterStatus === "resolved")}
          >
            Đã xử lý
          </Link>
        </div>
      </div>

      <FeedbackManager items={feedbackItems} />
    </div>
  );
}
