import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  BookOpen,
  Calendar,
  ChevronRight,
  Download,
  FolderOpen,
  Tag as TagIcon,
  User,
} from "lucide-react";
import { CategorySidebar } from "@/components/category-sidebar";
import { DownloadFileButton } from "@/components/download-file-button";
import {
  getPostTypeBadgeClass,
  getPostTypeLabel,
  PostCard,
} from "@/components/post-card";
import { PostViewTracker } from "@/components/post-view-tracker";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getCurrentUserWithProfile } from "@/lib/auth/session";
import {
  getCachedCategories,
  getCachedPublishedPostBySlug,
} from "@/lib/data/public-queries";
import { sanitizePostHtml } from "@/lib/security/sanitize";
import { isSupabasePublicConfigured } from "@/lib/supabase/client";
import { createClient } from "@/lib/supabase/server";
import type { Category, Post, PostFile, Tag } from "@/types/database";

interface PostDetailPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: PostDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const decodedSlug = decodeURIComponent(slug);

  if (!isSupabasePublicConfigured()) {
    return { title: "Chi tiết bài viết - Kho Tài Liệu" };
  }

  try {
    const { post } = await getCachedPublishedPostBySlug(decodedSlug);

    if (!post) {
      return { title: "Không tìm thấy bài viết - Kho Tài Liệu" };
    }

    return {
      title: `${post.title} - Kho Tài Liệu`,
      description: post.excerpt ?? undefined,
    };
  } catch {
    return { title: "Chi tiết bài viết - Kho Tài Liệu" };
  }
}

export default async function PostDetailPage({ params }: PostDetailPageProps) {
  const { slug } = await params;
  const decodedSlug = decodeURIComponent(slug);

  if (!isSupabasePublicConfigured()) {
    notFound();
  }

  const [categories, cachedBundle] = await Promise.all([
    getCachedCategories(),
    getCachedPublishedPostBySlug(decodedSlug),
  ]);

  let post: Post | null = cachedBundle.post;
  let postFiles: PostFile[] = cachedBundle.files;
  let tags: Tag[] = cachedBundle.tags;
  let relatedPosts: Post[] = cachedBundle.relatedPosts;

  if (!post) {
    const { isAdmin } = await getCurrentUserWithProfile();
    if (!isAdmin) {
      notFound();
    }

    const supabase = await createClient();
    const { data: adminPost } = await supabase
      .from("posts")
      .select("*")
      .eq("slug", decodedSlug)
      .maybeSingle();

    if (!adminPost) {
      notFound();
    }

    post = adminPost;
    const [filesRes, postTagsRes] = await Promise.all([
      supabase
        .from("post_files")
        .select("*")
        .eq("post_id", post.id)
        .order("sort_order", { ascending: true }),
      supabase.from("post_tags").select("tag_id").eq("post_id", post.id),
    ]);
    postFiles = filesRes.data ?? [];
    const tagIds = (postTagsRes.data ?? []).map((pt) => pt.tag_id);
    if (tagIds.length > 0) {
      const { data: tagsData } = await supabase
        .from("tags")
        .select("*")
        .in("id", tagIds);
      tags = tagsData ?? [];
    }
    relatedPosts = [];
  }

  const postCategory: Category | null =
    categories.find((c) => c.id === post.category_id) ?? null;

  const safeHtmlContent = sanitizePostHtml(post.content);

  const formattedDate = post.published_at
    ? new Date(post.published_at).toLocaleDateString("vi-VN", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      })
    : null;

  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader activeNav={post.type} />
      {post.status === "published" && <PostViewTracker postId={post.id} />}

      <main className="max-w-7xl w-full mx-auto px-4 sm:px-6 py-8 flex-1">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
          {/* Cột danh mục bên trái */}
          <aside className="lg:col-span-3 order-2 lg:order-1">
            <CategorySidebar
              categories={categories}
              activeCategoryId={post.category_id}
            />
          </aside>

          {/* Nội dung chi tiết bài viết */}
          <div className="lg:col-span-9 space-y-10 order-1 lg:order-2">
            {/* Breadcrumb */}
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
              <ChevronRight className="w-3.5 h-3.5 shrink-0" />
              {postCategory && (
                <>
                  <Link
                    href={`/danh-muc/${postCategory.slug}`}
                    className="hover:text-[var(--primary-strong)] font-medium"
                  >
                    <span translate="no">{postCategory.name}</span>
                  </Link>
                  <ChevronRight className="w-3.5 h-3.5 shrink-0" />
                </>
              )}
              <span className="text-[var(--text)] font-medium line-clamp-1">
                {post.title}
              </span>
            </nav>

            {/* Thẻ bài viết chính */}
            <article className="glass-card p-6 sm:p-8 space-y-7">
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6 pb-6 border-b border-[var(--border)]">
                <div className="md:col-span-4">
                  <div
                    className="aspect-[3/4] rounded-[18px] overflow-hidden border border-[var(--border)] shadow-2xs"
                    style={{
                      background:
                        "linear-gradient(135deg, #D8EBFF 0%, #FCE7F3 100%)",
                    }}
                  >
                    {post.cover_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={post.cover_url}
                        alt={post.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-[var(--primary-strong)]">
                        <BookOpen className="w-12 h-12 opacity-60" />
                      </div>
                    )}
                  </div>
                </div>

                <div className="md:col-span-8 flex flex-col justify-between">
                  <div className="space-y-3.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`pill text-xs font-semibold px-3 py-1 ${getPostTypeBadgeClass(
                          post.type
                        )}`}
                      >
                        {getPostTypeLabel(post.type)}
                      </span>
                      {postCategory && (
                        <Link
                          href={`/danh-muc/${postCategory.slug}`}
                          className="pill inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1 bg-[var(--primary-soft)] text-[var(--primary-strong)] hover:bg-[#8EC5FF]/30 transition-colors"
                        >
                          <FolderOpen className="w-3.5 h-3.5" />
                          <span translate="no">{postCategory.name}</span>
                        </Link>
                      )}
                    </div>

                    <h1 className="text-xl sm:text-2xl font-bold text-[var(--text)] leading-snug">
                      {post.title}
                    </h1>

                    <div className="flex flex-wrap items-center gap-4 text-xs text-[var(--text-muted)]">
                      <span className="inline-flex items-center gap-1.5">
                        <User className="w-3.5 h-3.5 text-[var(--primary-strong)]" />
                        <span>
                          Tác giả / Nguồn:{" "}
                          <strong className="text-[var(--text)]">
                            {post.author_name || "Kho Tài Liệu"}
                          </strong>
                        </span>
                      </span>
                      {formattedDate && (
                        <span className="inline-flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-[var(--primary-strong)]" />
                          <span>{formattedDate}</span>
                        </span>
                      )}
                    </div>

                    {post.excerpt && (
                      <p className="text-sm text-[var(--text-muted)] leading-relaxed bg-[var(--primary-soft)]/70 p-4 rounded-[14px] border border-[var(--border)]">
                        {post.excerpt}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Khu vực các nút tải tài liệu */}
              <div className="pb-6 border-b border-[var(--border)] space-y-3.5">
                <h2 className="text-base font-semibold text-[var(--text)] flex items-center gap-2">
                  <Download className="w-4 h-4 text-[var(--primary-strong)]" />
                  <span>Link tải tài liệu</span>
                </h2>

                {postFiles.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    {postFiles.map((file) => (
                      <DownloadFileButton
                        key={file.id}
                        fileId={file.id}
                        label={file.label}
                        url={file.url}
                      />
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-[var(--text-muted)] italic">
                    Bài viết này hiện chưa có file đính kèm.
                  </p>
                )}
              </div>

              {/* Nội dung chi tiết */}
              <div className="space-y-4">
                <h2 className="text-base font-semibold text-[var(--text)]">
                  Giới thiệu &amp; nội dung chi tiết
                </h2>
                <div
                  className="prose prose-slate max-w-none text-sm leading-relaxed text-[var(--text)] space-y-3"
                  dangerouslySetInnerHTML={{ __html: safeHtmlContent }}
                />

                {tags.length > 0 && (
                  <div className="pt-5 border-t border-[var(--border)] flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-[var(--text-muted)]">
                      <TagIcon className="w-3.5 h-3.5" />
                      <span>Thẻ:</span>
                    </span>
                    {tags.map((tag) => (
                      <Link
                        key={tag.id}
                        href={`/tim-kiem?q=${encodeURIComponent(tag.name)}`}
                        className="pill text-xs px-3 py-1 bg-[var(--primary-soft)] text-[var(--primary-strong)] hover:bg-[#8EC5FF]/35 transition-colors font-medium"
                      >
                        #{tag.name}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            </article>

            {/* Bài viết liên quan */}
            {relatedPosts.length > 0 && (
              <section className="space-y-5">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-[10px] bg-[var(--primary-soft)] text-[var(--primary-strong)] flex items-center justify-center">
                    <BookOpen className="w-4 h-4" />
                  </div>
                  <h2 className="text-lg font-semibold text-[var(--text)]">
                    Bài viết liên quan
                  </h2>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-5">
                  {relatedPosts.map((relPost) => (
                    <PostCard key={relPost.id} post={relPost} />
                  ))}
                </div>
              </section>
            )}
          </div>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
