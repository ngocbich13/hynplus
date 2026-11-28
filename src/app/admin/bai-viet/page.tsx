import Link from "next/link";
import { PlusCircle, Search } from "lucide-react";
import { PostRowActions } from "@/components/admin/post-row-actions";
import { getPostTypeBadgeClass, getPostTypeLabel } from "@/components/post-card";
import { createClient } from "@/lib/supabase/server";
import type { Category, Post, PostStatus, PostType } from "@/types/database";

export const dynamic = "force-dynamic";

interface AdminPostsPageProps {
  searchParams: Promise<{
    status?: string;
    type?: string;
    q?: string;
  }>;
}

export default async function AdminPostsPage({
  searchParams,
}: AdminPostsPageProps) {
  const sp = await searchParams;
  const filterStatus =
    sp.status === "published" || sp.status === "draft" || sp.status === "hidden"
      ? (sp.status as PostStatus)
      : undefined;
  const filterType =
    sp.type === "document" || sp.type === "course" || sp.type === "knowledge"
      ? (sp.type as PostType)
      : undefined;
  const searchQuery = (sp.q || "").trim();

  const supabase = await createClient();

  let postsQuery = supabase
    .from("posts")
    .select("*")
    .order("created_at", { ascending: false });

  if (filterStatus) {
    postsQuery = postsQuery.eq("status", filterStatus);
  }
  if (filterType) {
    postsQuery = postsQuery.eq("type", filterType);
  }
  if (searchQuery) {
    postsQuery = postsQuery.ilike("title", `%${searchQuery}%`);
  }

  const [postsRes, categoriesRes] = await Promise.all([
    postsQuery,
    supabase.from("categories").select("*"),
  ]);

  const posts: Post[] = postsRes.data ?? [];
  const categories: Category[] = categoriesRes.data ?? [];
  const categoryNameById = categories.reduce<Record<string, string>>(
    (acc, c) => {
      acc[c.id] = c.name;
      return acc;
    },
    {}
  );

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
            Quản lý bài viết ({posts.length})
          </h1>
          <p className="text-xs sm:text-sm text-[var(--text-muted)] mt-0.5">
            Đăng bài mới, chỉnh sửa, lưu nháp, tạm ẩn hoặc xóa bài viết
          </p>
        </div>

        <Link
          href="/admin/bai-viet/moi"
          className="btn-primary inline-flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-semibold"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Đăng bài mới</span>
        </Link>
      </div>

      {/* Bộ lọc & Tìm kiếm */}
      <div className="glass-card p-5 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <Link href="/admin/bai-viet" className={pillTabClass(!filterStatus)}>
            Tất cả
          </Link>
          <Link
            href="/admin/bai-viet?status=published"
            className={pillTabClass(filterStatus === "published")}
          >
            Đã đăng
          </Link>
          <Link
            href="/admin/bai-viet?status=draft"
            className={pillTabClass(filterStatus === "draft")}
          >
            Bản nháp
          </Link>
          <Link
            href="/admin/bai-viet?status=hidden"
            className={pillTabClass(filterStatus === "hidden")}
          >
            Đang ẩn
          </Link>
        </div>

        <form
          action="/admin/bai-viet"
          method="GET"
          className="flex items-center gap-2"
        >
          {filterStatus && (
            <input type="hidden" name="status" value={filterStatus} />
          )}
          <input
            type="text"
            name="q"
            defaultValue={searchQuery}
            placeholder="Tìm theo tiêu đề..."
            className="input-control px-3.5 py-2 text-xs"
          />
          <button
            type="submit"
            className="btn-primary px-4 py-2 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Search className="w-3.5 h-3.5" />
            <span>Tìm</span>
          </button>
        </form>
      </div>

      {/* Danh sách bài viết */}
      <div className="glass-card overflow-hidden">
        <div className="divide-y divide-[var(--border)]">
          {posts.length > 0 ? (
            posts.map((post) => (
              <div
                key={post.id}
                className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-white/40 transition-colors"
              >
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`pill px-3 py-0.5 text-[11px] font-semibold ${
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
                    <span
                      className={`pill px-3 py-0.5 text-[11px] font-semibold ${getPostTypeBadgeClass(
                        post.type
                      )}`}
                    >
                      {getPostTypeLabel(post.type)}
                    </span>
                    {post.category_id && categoryNameById[post.category_id] && (
                      <span
                        translate="no"
                        className="text-xs text-[var(--text-muted)]"
                      >
                        · {categoryNameById[post.category_id]}
                      </span>
                    )}
                  </div>

                  <Link
                    href={`/admin/bai-viet/${post.id}`}
                    className="font-semibold text-sm sm:text-base text-[var(--text)] hover:text-[var(--primary-strong)] block"
                  >
                    {post.title}
                  </Link>

                  <div className="text-xs text-[var(--text-muted)] flex flex-wrap items-center gap-3">
                    <span>/{post.slug}</span>
                    <span>
                      {post.view_count.toLocaleString("vi-VN")} lượt xem thật
                    </span>
                    {post.author_name && <span>Tác giả: {post.author_name}</span>}
                  </div>
                </div>

                <PostRowActions
                  postId={post.id}
                  postTitle={post.title}
                  postSlug={post.slug}
                  currentStatus={post.status}
                />
              </div>
            ))
          ) : (
            <div className="p-10 text-center text-xs text-[var(--text-muted)]">
              Không tìm thấy bài viết nào.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
