import type { Metadata } from "next";
import Link from "next/link";
import { BookOpen, Search } from "lucide-react";
import { CategorySidebar } from "@/components/category-sidebar";
import { PostCard } from "@/components/post-card";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getCachedCategories } from "@/lib/data/public-queries";
import { isSupabasePublicConfigured } from "@/lib/supabase/client";
import { createClient } from "@/lib/supabase/server";
import type { Category, Post, PostType } from "@/types/database";

export const metadata: Metadata = {
  title: "Tìm kiếm tài liệu - Kho Tài Liệu",
  description:
    "Tìm kiếm tài liệu, ebook, khóa học và kiến thức theo tiêu đề và mô tả ngắn.",
};

const PAGE_SIZE = 12;

interface SearchPageProps {
  searchParams: Promise<{ q?: string; type?: string; page?: string }>;
}

function isValidPostType(val?: string): val is PostType {
  return val === "document" || val === "course" || val === "knowledge";
}

function normalizeVietnameseSearch(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[đĐ]/g, "d")
    .toLowerCase()
    .trim();
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const sp = await searchParams;
  const rawQuery = (sp.q || "").trim();
  const selectedType = isValidPostType(sp.type) ? sp.type : undefined;
  const currentPage = Math.max(1, Number.parseInt(sp.page || "1", 10) || 1);

  let categories: Category[] = [];
  let posts: Post[] = [];
  let totalCount = 0;

  if (isSupabasePublicConfigured()) {
    try {
      const supabase = await createClient();

      let postsQuery = supabase
        .from("posts")
        .select("*", { count: "exact" })
        .eq("status", "published");

      if (selectedType) {
        postsQuery = postsQuery.eq("type", selectedType);
      }

      if (rawQuery) {
        const normalized = normalizeVietnameseSearch(rawQuery);
        const tokens = normalized.split(/\s+/).filter(Boolean);
        for (const token of tokens) {
          postsQuery = postsQuery.ilike("search_text", `%${token}%`);
        }
      }

      const from = (currentPage - 1) * PAGE_SIZE;
      const to = from + PAGE_SIZE - 1;

      const [cats, postsRes] = await Promise.all([
        getCachedCategories(),
        postsQuery
          .order("published_at", { ascending: false })
          .range(from, to),
      ]);

      categories = cats;
      posts = postsRes.data ?? [];
      totalCount = postsRes.count ?? 0;
    } catch {
      // Giữ trạng thái rỗng an toàn nếu chưa kết nối
    }
  }

  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));

  const buildSearchUrl = (type?: PostType, page = 1) => {
    const params = new URLSearchParams();
    if (rawQuery) params.set("q", rawQuery);
    if (type) params.set("type", type);
    if (page > 1) params.set("page", String(page));
    const qs = params.toString();
    return `/tim-kiem${qs ? `?${qs}` : ""}`;
  };

  const pillFilterClass = (active: boolean) =>
    `pill px-4 py-1.5 text-xs transition-all ${
      active
        ? "bg-[var(--primary-soft)] text-[var(--primary-strong)] font-semibold"
        : "text-[var(--text-muted)] hover:bg-[var(--primary-soft)] hover:text-[var(--primary-strong)] font-medium"
    }`;

  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader
        defaultSearchQuery={rawQuery}
        activeNav={selectedType ?? "home"}
      />

      <main className="max-w-7xl w-full mx-auto px-4 sm:px-6 py-8 flex-1">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
          <aside className="lg:col-span-3">
            <CategorySidebar categories={categories} />
          </aside>

          <div className="lg:col-span-9 space-y-6">
            <div className="glass-card p-5 sm:p-6 space-y-4">
              <form
                action="/tim-kiem"
                method="GET"
                className="flex flex-col sm:flex-row gap-2.5"
              >
                {selectedType && (
                  <input type="hidden" name="type" value={selectedType} />
                )}
                <input
                  type="text"
                  name="q"
                  defaultValue={rawQuery}
                  placeholder="Tìm kiếm..."
                  className="input-control flex-1 px-4 py-2.5 text-sm"
                />
                <button
                  type="submit"
                  className="btn-primary px-5 py-2.5 font-semibold text-sm flex items-center justify-center gap-1.5 shrink-0 cursor-pointer"
                >
                  <Search className="w-4 h-4" />
                  <span>Tìm kiếm</span>
                </button>
              </form>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[var(--border)]">
                <p className="text-xs text-[var(--text-muted)]">
                  {rawQuery ? (
                    <>
                      Kết quả cho từ khóa{" "}
                      <strong className="text-[var(--text)]">
                        &ldquo;{rawQuery}&rdquo;
                      </strong>
                      : tìm thấy <strong>{totalCount}</strong> bài viết
                    </>
                  ) : (
                    <>
                      Hiển thị <strong>{totalCount}</strong> bài viết đã đăng
                    </>
                  )}
                </p>

                <div className="flex flex-wrap items-center gap-1.5">
                  <Link
                    href={buildSearchUrl(undefined, 1)}
                    className={pillFilterClass(!selectedType)}
                  >
                    Tất cả
                  </Link>
                  <Link
                    href={buildSearchUrl("document", 1)}
                    className={pillFilterClass(selectedType === "document")}
                  >
                    Tài liệu
                  </Link>
                  <Link
                    href={buildSearchUrl("course", 1)}
                    className={pillFilterClass(selectedType === "course")}
                  >
                    Khóa học
                  </Link>
                  <Link
                    href={buildSearchUrl("knowledge", 1)}
                    className={pillFilterClass(selectedType === "knowledge")}
                  >
                    Kiến thức
                  </Link>
                </div>
              </div>
            </div>

            {posts.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-5">
                {posts.map((post) => (
                  <PostCard key={post.id} post={post} />
                ))}
              </div>
            ) : (
              <div className="glass-card p-12 text-center">
                <BookOpen className="w-10 h-10 text-[var(--primary-strong)] mx-auto mb-2 opacity-70" />
                <h2 className="text-sm font-semibold text-[var(--text)] mb-1">
                  Không tìm thấy bài viết nào
                </h2>
                <p className="text-xs text-[var(--text-muted)]">
                  Hãy thử tìm với từ khóa ngắn gọn hơn hoặc chọn danh mục ở cột
                  bên trái.
                </p>
              </div>
            )}

            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-2 pt-4">
                {Array.from({ length: totalPages }, (_, idx) => idx + 1).map(
                  (pageNum) => (
                    <Link
                      key={pageNum}
                      href={buildSearchUrl(selectedType, pageNum)}
                      className={`w-9 h-9 rounded-[12px] flex items-center justify-center text-xs font-semibold transition-all ${
                        pageNum === currentPage
                          ? "btn-primary"
                          : "glass-card text-[var(--text)] hover:bg-[var(--primary-soft)]"
                      }`}
                    >
                      {pageNum}
                    </Link>
                  )
                )}
              </div>
            )}
          </div>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
