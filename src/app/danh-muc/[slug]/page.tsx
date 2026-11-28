import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BookOpen, ChevronRight, FolderOpen } from "lucide-react";
import { CategorySidebar } from "@/components/category-sidebar";
import { PostCard } from "@/components/post-card";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import {
  getCachedCategories,
  getCachedCategoryPosts,
} from "@/lib/data/public-queries";
import { isSupabasePublicConfigured } from "@/lib/supabase/client";
import type { Category, PostType } from "@/types/database";

const PAGE_SIZE = 12;

interface CategoryPageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ type?: string; page?: string }>;
}

function isValidPostType(val?: string): val is PostType {
  return val === "document" || val === "course" || val === "knowledge";
}

export async function generateMetadata({
  params,
}: CategoryPageProps): Promise<Metadata> {
  const { slug } = await params;
  const decodedSlug = decodeURIComponent(slug);

  try {
    const categories = await getCachedCategories();
    const category = categories.find((c) => c.slug === decodedSlug);

    if (!category) {
      return { title: "Không tìm thấy danh mục - Kho Tài Liệu" };
    }

    return {
      title: `${category.name} - Kho Tài Liệu`,
      description: `Danh sách tài liệu, khóa học và kiến thức thuộc danh mục ${category.name}.`,
    };
  } catch {
    return { title: "Danh mục - Kho Tài Liệu" };
  }
}

export default async function CategoryPage({
  params,
  searchParams,
}: CategoryPageProps) {
  const { slug } = await params;
  const decodedSlug = decodeURIComponent(slug);
  const sp = await searchParams;

  const selectedType = isValidPostType(sp.type) ? sp.type : undefined;
  const currentPage = Math.max(1, Number.parseInt(sp.page || "1", 10) || 1);

  if (!isSupabasePublicConfigured()) {
    notFound();
  }

  const categories: Category[] = await getCachedCategories();
  const currentCategory = categories.find((c) => c.slug === decodedSlug);

  if (!currentCategory) {
    notFound();
  }

  const childCategories = categories.filter(
    (c) => c.parent_id === currentCategory.id
  );
  const targetCategoryIds = [
    currentCategory.id,
    ...childCategories.map((c) => c.id),
  ];

  const { posts, totalCount } = await getCachedCategoryPosts(
    targetCategoryIds.join(","),
    selectedType ?? "all",
    currentPage,
    PAGE_SIZE
  );
  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));

  const buildFilterUrl = (type?: PostType, page = 1) => {
    const queryParams = new URLSearchParams();
    if (type) queryParams.set("type", type);
    if (page > 1) queryParams.set("page", String(page));
    const qs = queryParams.toString();
    return `/danh-muc/${currentCategory.slug}${qs ? `?${qs}` : ""}`;
  };

  const pillFilterClass = (active: boolean) =>
    `pill px-4 py-1.5 text-xs transition-all ${
      active
        ? "bg-[var(--primary-soft)] text-[var(--primary-strong)] font-semibold"
        : "text-[var(--text-muted)] hover:bg-[var(--primary-soft)] hover:text-[var(--primary-strong)] font-medium"
    }`;

  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader activeNav={selectedType ?? "home"} />

      <main className="max-w-7xl w-full mx-auto px-4 sm:px-6 py-8 flex-1">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
          {/* Cột danh mục bên trái */}
          <aside className="lg:col-span-3">
            <CategorySidebar
              categories={categories}
              activeCategorySlug={currentCategory.slug}
            />
          </aside>

          {/* Danh sách bài viết trong danh mục */}
          <div className="lg:col-span-9 space-y-6">
            <nav
              aria-label="Breadcrumb"
              className="flex flex-wrap items-center gap-1.5 text-xs text-[var(--text-muted)]"
            >
              <Link
                href="/"
                className="hover:text-[var(--primary-strong)] font-medium"
              >
                Trang chủ
              </Link>
              <ChevronRight className="w-3.5 h-3.5" />
              <span translate="no" className="text-[var(--text)] font-semibold">
                {currentCategory.name}
              </span>
            </nav>

            {/* Tiêu đề danh mục & Bộ lọc dạng pill */}
            <div className="glass-card p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-[12px] bg-[var(--primary-soft)] text-[var(--primary-strong)] flex items-center justify-center shrink-0">
                  <FolderOpen className="w-5 h-5" />
                </div>
                <div>
                  <h1
                    translate="no"
                    className="text-lg sm:text-xl font-semibold text-[var(--text)]"
                  >
                    {currentCategory.name}
                  </h1>
                  <p className="text-xs text-[var(--text-muted)] mt-0.5">
                    Có {totalCount} bài viết trong danh mục này
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <Link
                  href={buildFilterUrl(undefined, 1)}
                  className={pillFilterClass(!selectedType)}
                >
                  Tất cả
                </Link>
                <Link
                  href={buildFilterUrl("document", 1)}
                  className={pillFilterClass(selectedType === "document")}
                >
                  Tài liệu
                </Link>
                <Link
                  href={buildFilterUrl("course", 1)}
                  className={pillFilterClass(selectedType === "course")}
                >
                  Khóa học
                </Link>
                <Link
                  href={buildFilterUrl("knowledge", 1)}
                  className={pillFilterClass(selectedType === "knowledge")}
                >
                  Kiến thức
                </Link>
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
                  Chưa có bài viết phù hợp
                </h2>
                <p className="text-xs text-[var(--text-muted)]">
                  Danh mục này hiện chưa có bài viết nào ở bộ lọc bạn chọn.
                </p>
              </div>
            )}

            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-2 pt-4">
                {Array.from({ length: totalPages }, (_, idx) => idx + 1).map(
                  (pageNum) => (
                    <Link
                      key={pageNum}
                      href={buildFilterUrl(selectedType, pageNum)}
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
