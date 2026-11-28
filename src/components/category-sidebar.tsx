"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Briefcase,
  ChevronDown,
  ChevronRight,
  FolderOpen,
  GraduationCap,
  Languages,
  Laptop,
  Sparkles,
} from "lucide-react";
import type { Category } from "@/types/database";

const FALLBACK_CATEGORIES: Category[] = [
  {
    id: "11111111-1111-4111-8111-111111111101",
    name: "Công nghệ thông tin",
    slug: "cong-nghe-thong-tin",
    parent_id: null,
    sort_order: 1,
  },
  {
    id: "11111111-1111-4111-8111-111111111102",
    name: "Ngoại ngữ",
    slug: "ngoai-ngu",
    parent_id: null,
    sort_order: 2,
  },
  {
    id: "11111111-1111-4111-8111-111111111103",
    name: "Kinh tế & Kỹ năng",
    slug: "kinh-te-ky-nang",
    parent_id: null,
    sort_order: 3,
  },
  {
    id: "11111111-1111-4111-8111-111111111104",
    name: "Tài liệu đại học",
    slug: "tai-lieu-dai-hoc",
    parent_id: null,
    sort_order: 4,
  },
  {
    id: "11111111-1111-4111-8111-111111111105",
    name: "Kiến thức tổng hợp",
    slug: "kien-thuc-tong-hop",
    parent_id: null,
    sort_order: 5,
  },
];

function getCategoryIcon(slug: string) {
  if (slug.includes("cong-nghe") || slug.includes("lap-trinh")) {
    return <Laptop className="w-4 h-4 shrink-0" />;
  }
  if (
    slug.includes("ngoai-ngu") ||
    slug.includes("tieng-anh") ||
    slug.includes("ielts") ||
    slug.includes("toeic")
  ) {
    return <Languages className="w-4 h-4 shrink-0" />;
  }
  if (slug.includes("kinh-te") || slug.includes("ky-nang")) {
    return <Briefcase className="w-4 h-4 shrink-0" />;
  }
  if (slug.includes("dai-hoc")) {
    return <GraduationCap className="w-4 h-4 shrink-0" />;
  }
  if (slug.includes("kien-thuc")) {
    return <Sparkles className="w-4 h-4 shrink-0" />;
  }
  return <FolderOpen className="w-4 h-4 shrink-0" />;
}

interface CategorySidebarProps {
  categories: Category[];
  activeCategorySlug?: string | null;
  activeCategoryId?: string | null;
}

export function CategorySidebar({
  categories,
  activeCategorySlug,
  activeCategoryId,
}: CategorySidebarProps) {
  const pathname = usePathname();
  const list = categories.length > 0 ? categories : FALLBACK_CATEGORIES;

  const detectedSlug = useMemo(() => {
    if (activeCategorySlug) return activeCategorySlug;
    if (pathname?.startsWith("/danh-muc/")) {
      const segment = pathname.replace("/danh-muc/", "").split("/")[0];
      return segment ? decodeURIComponent(segment) : null;
    }
    return null;
  }, [activeCategorySlug, pathname]);

  const { parentCategories, childCategoriesByParent, activeParentId } =
    useMemo(() => {
      const parents = list.filter((c) => !c.parent_id);
      const byParent: Record<string, Category[]> = {};

      for (const cat of list) {
        if (cat.parent_id) {
          if (!byParent[cat.parent_id]) {
            byParent[cat.parent_id] = [];
          }
          byParent[cat.parent_id].push(cat);
        }
      }

      const activeCategory = list.find(
        (c) =>
          (detectedSlug && c.slug === detectedSlug) ||
          (activeCategoryId && c.id === activeCategoryId)
      );

      let parentToOpen: string | null = null;
      if (activeCategory) {
        parentToOpen = activeCategory.parent_id ?? activeCategory.id;
      }

      return {
        parentCategories: parents,
        childCategoriesByParent: byParent,
        activeParentId: parentToOpen,
      };
    }, [list, detectedSlug, activeCategoryId]);

  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>(() =>
    activeParentId ? { [activeParentId]: true } : {}
  );

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (activeParentId) {
      setOpenGroups((prev) => ({
        ...prev,
        [activeParentId]: true,
      }));
    }
  }, [activeParentId]);

  const toggleGroup = (parentId: string) => {
    setOpenGroups((prev) => ({
      ...prev,
      [parentId]: !prev[parentId],
    }));
  };

  return (
    <div className="glass-card p-5">
      {/* Tiêu đề danh mục: viết thường bình thường, semibold, không in hoa */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-[10px] bg-[var(--primary-soft)] text-[var(--primary-strong)] flex items-center justify-center">
            <FolderOpen className="w-4 h-4" />
          </div>
          <h2 className="font-semibold text-base text-[var(--text)]">
            Danh mục tài liệu
          </h2>
        </div>

        <button
          type="button"
          onClick={() => setMobileMenuOpen((v) => !v)}
          aria-expanded={mobileMenuOpen}
          aria-label="Đóng mở danh mục trên điện thoại"
          className="lg:hidden inline-flex items-center gap-1 text-xs font-medium text-[var(--primary-strong)] px-3 py-1.5 pill bg-[var(--primary-soft)] cursor-pointer"
        >
          <span>{mobileMenuOpen ? "Thu gọn" : "Danh mục"}</span>
          <ChevronDown
            className={`w-3.5 h-3.5 transition-transform duration-200 ${
              mobileMenuOpen ? "rotate-180" : ""
            }`}
          />
        </button>
      </div>

      {/* Danh sách danh mục */}
      <ul
        className={`mt-4 space-y-1 text-sm ${
          mobileMenuOpen ? "block" : "hidden lg:block"
        }`}
      >
        {parentCategories.map((parent) => {
          const children = childCategoriesByParent[parent.id] ?? [];
          const hasChildren = children.length > 0;
          const isOpen = Boolean(openGroups[parent.id]);
          const isParentActive =
            (detectedSlug && parent.slug === detectedSlug) ||
            (Boolean(activeCategoryId) && parent.id === activeCategoryId);

          return (
            <li key={parent.id} className="space-y-1">
              <div
                className={`flex items-center justify-between rounded-[12px] transition-all duration-200 ${
                  isParentActive
                    ? "bg-[var(--primary-soft)] text-[var(--primary-strong)] font-semibold"
                    : "text-[var(--text)] hover:bg-[var(--primary-soft)]/70 hover:text-[var(--primary-strong)]"
                }`}
              >
                <Link
                  href={`/danh-muc/${parent.slug}`}
                  prefetch={false}
                  className="flex-1 px-3 py-2.5 flex items-center gap-2.5 min-w-0"
                >
                  <span
                    className={
                      isParentActive
                        ? "text-[var(--primary-strong)]"
                        : "text-[var(--text-muted)]"
                    }
                  >
                    {getCategoryIcon(parent.slug)}
                  </span>
                  <span translate="no" className="truncate">
                    {parent.name}
                  </span>
                </Link>

                {hasChildren && (
                  <button
                    type="button"
                    onClick={() => toggleGroup(parent.id)}
                    aria-expanded={isOpen}
                    aria-label={
                      isOpen
                        ? `Thu gọn danh mục ${parent.name}`
                        : `Mở danh mục con của ${parent.name}`
                    }
                    className="w-9 h-9 mr-1 rounded-[10px] flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--primary-strong)] hover:bg-white/60 transition-colors cursor-pointer shrink-0"
                  >
                    <ChevronRight
                      className={`w-4 h-4 transition-transform duration-200 ${
                        isOpen ? "rotate-90 text-[var(--primary-strong)]" : ""
                      }`}
                    />
                  </button>
                )}
              </div>

              {/* Danh mục con */}
              {hasChildren && isOpen && (
                <ul className="pl-6 pr-1 py-1 space-y-1">
                  {children.map((child) => {
                    const isChildActive =
                      (detectedSlug && child.slug === detectedSlug) ||
                      (Boolean(activeCategoryId) &&
                        child.id === activeCategoryId);

                    return (
                      <li key={child.id}>
                        <Link
                          href={`/danh-muc/${child.slug}`}
                          prefetch={false}
                          className={`block px-3 py-2 rounded-[10px] text-xs sm:text-sm transition-all duration-200 ${
                            isChildActive
                              ? "bg-[var(--primary-soft)] text-[var(--primary-strong)] font-semibold"
                              : "text-[var(--text-muted)] hover:text-[var(--primary-strong)] hover:bg-[var(--primary-soft)]/50"
                          }`}
                        >
                          <span translate="no">{child.name}</span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
