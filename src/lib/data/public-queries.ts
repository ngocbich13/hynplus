import "server-only";
import { unstable_cache } from "next/cache";
import { createClient } from "@supabase/supabase-js";
import { isSupabasePublicConfigured } from "@/lib/supabase/client";
import type {
  Category,
  Database,
  Post,
  PostFile,
  PostType,
  Tag,
} from "@/types/database";

function createPublicReadClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() || "";
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim() || "";
  return createClient<Database>(url, key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}

export const getCachedCategories = unstable_cache(
  async (): Promise<Category[]> => {
    if (!isSupabasePublicConfigured()) return [];
    const supabase = createPublicReadClient();
    const { data } = await supabase
      .from("categories")
      .select("*")
      .order("sort_order", { ascending: true });
    return data ?? [];
  },
  ["public-categories"],
  { tags: ["categories"], revalidate: 60 }
);

export const getCachedHomePosts = unstable_cache(
  async (): Promise<{ recentPosts: Post[]; popularPosts: Post[] }> => {
    if (!isSupabasePublicConfigured()) {
      return { recentPosts: [], popularPosts: [] };
    }
    const supabase = createPublicReadClient();
    const [recentRes, popularRes] = await Promise.all([
      supabase
        .from("posts")
        .select("*")
        .eq("status", "published")
        .order("published_at", { ascending: false })
        .limit(8),
      supabase
        .from("posts")
        .select("*")
        .eq("status", "published")
        .order("view_count", { ascending: false })
        .limit(6),
    ]);

    return {
      recentPosts: recentRes.data ?? [],
      popularPosts: popularRes.data ?? [],
    };
  },
  ["public-home-posts"],
  { tags: ["posts"], revalidate: 60 }
);

export const getCachedPublishedPostBySlug = unstable_cache(
  async (
    slug: string
  ): Promise<{
    post: Post | null;
    files: PostFile[];
    tags: Tag[];
    relatedPosts: Post[];
  }> => {
    if (!isSupabasePublicConfigured()) {
      return { post: null, files: [], tags: [], relatedPosts: [] };
    }
    const supabase = createPublicReadClient();
    const { data: post } = await supabase
      .from("posts")
      .select("*")
      .eq("slug", slug)
      .eq("status", "published")
      .maybeSingle();

    if (!post) {
      return { post: null, files: [], tags: [], relatedPosts: [] };
    }

    const [filesRes, postTagsRes, relatedRes] = await Promise.all([
      supabase
        .from("post_files")
        .select("*")
        .eq("post_id", post.id)
        .order("sort_order", { ascending: true }),
      supabase.from("post_tags").select("tag_id").eq("post_id", post.id),
      post.category_id
        ? supabase
            .from("posts")
            .select("*")
            .eq("status", "published")
            .eq("category_id", post.category_id)
            .neq("id", post.id)
            .order("published_at", { ascending: false })
            .limit(4)
        : supabase
            .from("posts")
            .select("*")
            .eq("status", "published")
            .neq("id", post.id)
            .order("published_at", { ascending: false })
            .limit(4),
    ]);

    let tags: Tag[] = [];
    const tagIds = (postTagsRes.data ?? []).map((pt) => pt.tag_id);
    if (tagIds.length > 0) {
      const { data: tagsData } = await supabase
        .from("tags")
        .select("*")
        .in("id", tagIds);
      tags = tagsData ?? [];
    }

    return {
      post,
      files: filesRes.data ?? [],
      tags,
      relatedPosts: relatedRes.data ?? [],
    };
  },
  ["public-post-by-slug"],
  { tags: ["posts"], revalidate: 60 }
);

export const getCachedCategoryPosts = unstable_cache(
  async (
    categoryIdsKey: string,
    selectedType: PostType | "all",
    page: number,
    pageSize: number
  ): Promise<{ posts: Post[]; totalCount: number }> => {
    if (!isSupabasePublicConfigured()) {
      return { posts: [], totalCount: 0 };
    }
    const supabase = createPublicReadClient();
    const categoryIds = categoryIdsKey.split(",").filter(Boolean);

    let query = supabase
      .from("posts")
      .select("*", { count: "exact" })
      .eq("status", "published")
      .in("category_id", categoryIds);

    if (selectedType !== "all") {
      query = query.eq("type", selectedType);
    }

    const from = (page - 1) * pageSize;
    const to = from + pageSize - 1;

    const { data, count } = await query
      .order("published_at", { ascending: false })
      .range(from, to);

    return {
      posts: data ?? [],
      totalCount: count ?? 0,
    };
  },
  ["public-category-posts"],
  { tags: ["posts"], revalidate: 60 }
);
