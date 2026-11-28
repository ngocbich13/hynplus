import Link from "next/link";
import {
  ChevronRight,
  Download,
  Eye,
  FileText,
  FolderTree,
  MessageSquare,
  PlusCircle,
  Users,
} from "lucide-react";
import { getPostTypeLabel } from "@/components/post-card";
import { createClient } from "@/lib/supabase/server";
import type { Feedback, Post } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const supabase = await createClient();

  const [
    postsRes,
    filesRes,
    categoriesCountRes,
    feedbackRes,
    membersCountRes,
  ] = await Promise.all([
    supabase
      .from("posts")
      .select("id, title, slug, type, status, view_count, created_at")
      .order("created_at", { ascending: false }),
    supabase.from("post_files").select("download_count"),
    supabase.from("categories").select("id", { count: "exact", head: true }),
    supabase
      .from("feedback")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(5),
    supabase.from("profiles").select("id", { count: "exact", head: true }),
  ]);

  const allPosts = (postsRes.data ?? []) as Pick<
    Post,
    "id" | "title" | "slug" | "type" | "status" | "view_count" | "created_at"
  >[];
  const allFiles = filesRes.data ?? [];
  const recentFeedback = (feedbackRes.data ?? []) as Feedback[];

  const totalPosts = allPosts.length;
  const publishedPosts = allPosts.filter((p) => p.status === "published").length;
  const draftPosts = allPosts.filter((p) => p.status === "draft").length;
  const hiddenPosts = allPosts.filter((p) => p.status === "hidden").length;

  const totalViews = allPosts.reduce((sum, p) => sum + (p.view_count || 0), 0);
  const totalDownloads = allFiles.reduce(
    (sum, f) => sum + (f.download_count || 0),
    0
  );
  const totalCategories = categoriesCountRes.count ?? 0;
  const totalMembers = membersCountRes.count ?? 0;
  const newFeedbackCount = recentFeedback.filter(
    (f) => f.status === "new"
  ).length;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[var(--text)]">
            Tổng quan hệ thống
          </h1>
          <p className="text-xs sm:text-sm text-[var(--text-muted)] mt-0.5">
            Thống kê bài viết, lượt xem thật, lượt tải, danh mục và thành viên
          </p>
        </div>

        <Link
          href="/admin/bai-viet/moi"
          className="btn-primary inline-flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-semibold"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Đăng bài viết mới</span>
        </Link>
      </div>

      {/* Thẻ thống kê: vòng tròn icon pastel mỗi thẻ một màu (xanh dương, hồng, tím, xanh mint...), số lớn, nhãn nhỏ */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-5">
        {/* 1. Xanh dương pastel */}
        <div className="glass-card hover-lift p-5 flex items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-[#E3F1FF] text-[#3B82F6] flex items-center justify-center shrink-0">
            <FileText className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <p className="text-2xl sm:text-3xl font-bold text-[var(--text)] leading-none">
              {totalPosts}
            </p>
            <p className="text-xs text-[var(--text-muted)] mt-1.5 truncate">
              Tổng bài viết ({publishedPosts} đăng · {draftPosts} nháp ·{" "}
              {hiddenPosts} ẩn)
            </p>
          </div>
        </div>

        {/* 2. Hồng pastel */}
        <div className="glass-card hover-lift p-5 flex items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-[#FFE6F0] text-[#D9468F] flex items-center justify-center shrink-0">
            <Eye className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <p className="text-2xl sm:text-3xl font-bold text-[var(--text)] leading-none">
              {totalViews.toLocaleString("vi-VN")}
            </p>
            <p className="text-xs text-[var(--text-muted)] mt-1.5">
              Lượt xem thật
            </p>
          </div>
        </div>

        {/* 3. Tím pastel */}
        <div className="glass-card hover-lift p-5 flex items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-[#F0E8FF] text-[#8B5CF6] flex items-center justify-center shrink-0">
            <Download className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <p className="text-2xl sm:text-3xl font-bold text-[var(--text)] leading-none">
              {totalDownloads.toLocaleString("vi-VN")}
            </p>
            <p className="text-xs text-[var(--text-muted)] mt-1.5">
              Tổng lượt tải ({allFiles.length} file)
            </p>
          </div>
        </div>

        {/* 4. Xanh mint pastel */}
        <Link
          href="/admin/danh-muc"
          className="glass-card hover-lift p-5 flex items-center gap-4"
        >
          <div className="w-12 h-12 rounded-full bg-[#E0FAF0] text-[#10B981] flex items-center justify-center shrink-0">
            <FolderTree className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <p className="text-2xl sm:text-3xl font-bold text-[var(--text)] leading-none">
              {totalCategories}
            </p>
            <p className="text-xs text-[var(--text-muted)] mt-1.5">
              Danh mục tài liệu
            </p>
          </div>
        </Link>

        {/* 5. Cam đào pastel */}
        <Link
          href="/admin/gop-y"
          className="glass-card hover-lift p-5 flex items-center gap-4"
        >
          <div className="w-12 h-12 rounded-full bg-[#FFF0E2] text-[#F59E0B] flex items-center justify-center shrink-0">
            <MessageSquare className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <p className="text-2xl sm:text-3xl font-bold text-[var(--text)] leading-none">
              {newFeedbackCount}
            </p>
            <p className="text-xs text-[var(--text-muted)] mt-1.5">
              Góp ý mới chờ xử lý
            </p>
          </div>
        </Link>

        {/* 6. Xanh ngọc pastel */}
        <Link
          href="/admin/thanh-vien"
          className="glass-card hover-lift p-5 flex items-center gap-4"
        >
          <div className="w-12 h-12 rounded-full bg-[#E0F7FA] text-[#06B6D4] flex items-center justify-center shrink-0">
            <Users className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <p className="text-2xl sm:text-3xl font-bold text-[var(--text)] leading-none">
              {totalMembers}
            </p>
            <p className="text-xs text-[var(--text-muted)] mt-1.5">
              Thành viên đăng ký
            </p>
          </div>
        </Link>
      </div>

      {/* Bài viết gần đây & Góp ý gần đây */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7">
        <div className="lg:col-span-7 glass-card p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-[var(--text)]">
              Bài viết gần đây
            </h2>
            <Link
              href="/admin/bai-viet"
              className="pill px-3 py-1 text-xs font-semibold bg-[var(--primary-soft)] text-[var(--primary-strong)] hover:bg-[#8EC5FF]/30 inline-flex items-center gap-1"
            >
              <span>Tất cả</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="divide-y divide-[var(--border)] text-xs">
            {allPosts.slice(0, 6).map((post) => (
              <div
                key={post.id}
                className="py-3 flex items-center justify-between gap-3"
              >
                <div className="min-w-0 space-y-0.5">
                  <Link
                    href={`/admin/bai-viet/${post.id}`}
                    className="font-semibold text-sm text-[var(--text)] hover:text-[var(--primary-strong)] block truncate"
                  >
                    {post.title}
                  </Link>
                  <span className="text-[var(--text-muted)]">
                    {getPostTypeLabel(post.type)} ·{" "}
                    {post.view_count.toLocaleString("vi-VN")} lượt xem thật
                  </span>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span
                    className={`pill px-3 py-1 font-semibold text-[11px] ${
                      post.status === "published"
                        ? "bg-[#E0FAF0] text-[#0D9468]"
                        : post.status === "draft"
                        ? "bg-[#FFF0E2] text-[#D97706]"
                        : "bg-[#E6F2FF] text-[#3B82F6]"
                    }`}
                  >
                    {post.status === "published"
                      ? "Đã đăng"
                      : post.status === "draft"
                      ? "Bản nháp"
                      : "Đang ẩn"}
                  </span>
                  <Link
                    href={`/admin/bai-viet/${post.id}`}
                    className="btn-soft px-3 py-1 font-semibold"
                  >
                    Sửa
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 glass-card p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-[var(--text)]">
              Góp ý mới nhất
            </h2>
            <Link
              href="/admin/gop-y"
              className="pill px-3 py-1 text-xs font-semibold bg-[var(--primary-soft)] text-[var(--primary-strong)] hover:bg-[#8EC5FF]/30 inline-flex items-center gap-1"
            >
              <span>Quản lý</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="divide-y divide-[var(--border)] text-xs">
            {recentFeedback.length > 0 ? (
              recentFeedback.map((fb) => (
                <div key={fb.id} className="py-3 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-[var(--text)]">
                      {fb.kind === "suggestion"
                        ? "Góp ý"
                        : fb.kind === "broken_link"
                        ? "Báo link hỏng"
                        : fb.kind === "request"
                        ? "Yêu cầu tài liệu"
                        : "Báo bản quyền"}
                    </span>
                    <span
                      className={`pill px-2.5 py-0.5 text-[11px] font-semibold ${
                        fb.status === "new"
                          ? "bg-[#FFE6F0] text-[#D9468F]"
                          : fb.status === "read"
                          ? "bg-[#E6F2FF] text-[#3B82F6]"
                          : "bg-[#E0FAF0] text-[#0D9468]"
                      }`}
                    >
                      {fb.status === "new"
                        ? "Mới"
                        : fb.status === "read"
                        ? "Đã đọc"
                        : "Đã xử lý"}
                    </span>
                  </div>
                  <p className="text-[var(--text-muted)] line-clamp-2 leading-relaxed">
                    {fb.message}
                  </p>
                </div>
              ))
            ) : (
              <div className="py-8 text-center text-[var(--text-muted)]">
                Chưa có góp ý nào.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
