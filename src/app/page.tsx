import Link from "next/link";
import {
  BookOpen,
  ChevronRight,
  Flame,
  Search,
  Sparkles,
} from "lucide-react";
import { CategorySidebar } from "@/components/category-sidebar";
import {
  getPostTypeBadgeClass,
  getPostTypeLabel,
  PostCard,
} from "@/components/post-card";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import {
  getCachedCategories,
  getCachedHomePosts,
} from "@/lib/data/public-queries";
import type { Category, Post } from "@/types/database";

export default async function HomePage() {
  let categories: Category[] = [];
  let recentPosts: Post[] = [];
  let popularPosts: Post[] = [];

  try {
    const [cats, homePosts] = await Promise.all([
      getCachedCategories(),
      getCachedHomePosts(),
    ]);
    categories = cats;
    recentPosts = homePosts.recentPosts;
    popularPosts = homePosts.popularPosts;
  } catch {
    // Giữ trạng thái rỗng an toàn khi chưa kết nối
  }

  const rootCategories = categories.filter((c) => !c.parent_id).slice(0, 5);

  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader activeNav="home" />

      <main className="max-w-7xl w-full mx-auto px-4 sm:px-6 py-8 flex-1 space-y-10">
        {/* Hero nhỏ ở đầu trang chủ: lời chào, ô tìm kiếm lớn, chip danh mục nhanh */}
        <section className="glass-card p-6 sm:p-8 relative overflow-hidden">
          <div
            aria-hidden="true"
            className="absolute -right-12 -top-12 w-52 h-52 rounded-full blur-2xl opacity-60 pointer-events-none"
            style={{
              background:
                "radial-gradient(circle, rgba(255,201,222,0.7) 0%, rgba(142,197,255,0) 70%)",
            }}
          />

          <div className="max-w-2xl mx-auto text-center space-y-4 relative z-10">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1 pill text-xs font-semibold bg-[var(--accent-soft)] text-[#D9468F]">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Chào mừng bạn đến với Kho Tài Liệu</span>
            </span>

            <h1 className="text-xl sm:text-2xl font-bold text-[var(--text)] tracking-tight">
              Khám phá sách, tài liệu và khóa học yêu thích của bạn
            </h1>

            {/* Ô tìm kiếm lớn */}
            <form
              action="/tim-kiem"
              method="GET"
              className="flex items-center gap-2 max-w-xl mx-auto pt-1"
            >
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  name="q"
                  placeholder="Tìm kiếm..."
                  className="w-full pl-11 pr-4 py-3 rounded-[12px] bg-white/90 border border-[var(--border)] text-sm text-[var(--text)] placeholder:text-[var(--text-muted)] focus:outline-none focus:bg-white focus:border-[var(--primary-strong)] focus:ring-3 focus:ring-[var(--primary-soft)] transition-all shadow-2xs"
                />
              </div>
              <button
                type="submit"
                className="btn-primary px-5 py-3 text-sm font-semibold shrink-0 cursor-pointer"
              >
                Tìm kiếm
              </button>
            </form>

            {/* Vài chip danh mục nhanh */}
            {rootCategories.length > 0 && (
              <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                {rootCategories.map((cat) => (
                  <Link
                    key={cat.id}
                    href={`/danh-muc/${cat.slug}`}
                    prefetch={false}
                    className="pill px-3.5 py-1.5 text-xs font-medium bg-[var(--primary-soft)] text-[var(--primary-strong)] hover:bg-[#8EC5FF]/35 transition-all"
                  >
                    <span translate="no">{cat.name}</span>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Bố cục chính: Sidebar danh mục bên trái + Các section bên phải */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
          {/* Cột danh mục bên trái */}
          <aside className="lg:col-span-3">
            <CategorySidebar categories={categories} />
          </aside>

          {/* Cột nội dung chính bên phải (khoảng cách giữa các section 40px = space-y-10) */}
          <div className="lg:col-span-9 space-y-10">
            {/* Section 1: Sách mới cập nhật (viết thường, semibold, không gạch chân, không in hoa) */}
            <section className="space-y-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-[10px] bg-[var(--primary-soft)] text-[var(--primary-strong)] flex items-center justify-center">
                    <BookOpen className="w-4 h-4" />
                  </div>
                  <h2 className="text-lg sm:text-xl font-semibold text-[var(--text)]">
                    Sách mới cập nhật
                  </h2>
                </div>
                <Link
                  href="/tim-kiem"
                  className="pill px-3.5 py-1.5 text-xs font-semibold bg-[var(--primary-soft)] text-[var(--primary-strong)] hover:bg-[#8EC5FF]/30 transition-all inline-flex items-center gap-1"
                >
                  <span>Xem tất cả</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              {recentPosts.length > 0 ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-5">
                  {recentPosts.map((post) => (
                    <PostCard key={post.id} post={post} />
                  ))}
                </div>
              ) : (
                <div className="glass-card p-10 text-center">
                  <BookOpen className="w-10 h-10 text-[var(--primary-strong)] mx-auto mb-2 opacity-80" />
                  <h3 className="text-sm font-semibold text-[var(--text)] mb-1">
                    Chưa có bài viết nào được đăng
                  </h3>
                  <p className="text-xs text-[var(--text-muted)]">
                    Các tài liệu, ebook và khóa học mới nhất sẽ hiển thị tại
                    đây.
                  </p>
                </div>
              )}
            </section>

            {/* Section 2: Xem nhiều nhất */}
            {popularPosts.length > 0 && (
              <section className="space-y-5">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-[10px] bg-[var(--accent-soft)] text-[#E26295] flex items-center justify-center">
                    <Flame className="w-4 h-4" />
                  </div>
                  <h2 className="text-lg sm:text-xl font-semibold text-[var(--text)]">
                    Xem nhiều nhất
                  </h2>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
                  {popularPosts.map((post, index) => (
                    <Link
                      key={post.id}
                      href={`/bai-viet/${post.slug}`}
                      prefetch={false}
                      className="glass-card hover-lift p-4 flex gap-3.5 items-center group"
                    >
                      <div
                        className="relative w-18 aspect-[3/4] rounded-[14px] overflow-hidden shrink-0"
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
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                            loading="lazy"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-[var(--primary-strong)]">
                            <BookOpen className="w-6 h-6 opacity-70" />
                          </div>
                        )}
                        <span className="absolute top-1.5 left-1.5 w-5 h-5 pill bg-white/90 text-[var(--primary-strong)] text-[11px] font-bold flex items-center justify-center shadow-2xs">
                          {index + 1}
                        </span>
                      </div>

                      <div className="flex-1 min-w-0 space-y-1.5">
                        <span
                          className={`inline-block pill text-[10px] font-semibold px-2.5 py-0.5 ${getPostTypeBadgeClass(
                            post.type
                          )}`}
                        >
                          {getPostTypeLabel(post.type)}
                        </span>
                        <h3 className="font-semibold text-sm text-[var(--text)] group-hover:text-[var(--primary-strong)] transition-colors line-clamp-2 leading-snug">
                          {post.title}
                        </h3>
                        <p className="text-xs text-[var(--text-muted)] truncate">
                          {post.author_name || "Kho Tài Liệu"}
                        </p>
                      </div>
                    </Link>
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
