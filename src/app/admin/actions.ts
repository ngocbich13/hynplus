"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { assertAdminServer } from "@/lib/auth/session";
import { sanitizePostHtml } from "@/lib/security/sanitize";
import { createClient } from "@/lib/supabase/server";
import { generateSlug } from "@/lib/utils/slug";
import type { FeedbackStatus, PostStatus, PostType } from "@/types/database";

export interface PostFileInput {
  id?: string;
  label: string;
  url: string;
  sort_order: number;
}

export interface SavePostInput {
  id?: string;
  title: string;
  slug: string;
  type: PostType;
  status: PostStatus;
  category_id: string | null;
  author_name: string;
  cover_url: string;
  excerpt: string;
  content: string;
  tags: string[];
  files: PostFileInput[];
}

export async function savePostAction(input: SavePostInput): Promise<{
  success: boolean;
  error?: string;
  postId?: string;
  slug?: string;
}> {
  try {
    await assertAdminServer();
    const supabase = await createClient();

    const cleanTitle = input.title.trim();
    if (!cleanTitle) {
      return { success: false, error: "Tiêu đề bài viết không được để trống." };
    }

    const cleanSlug =
      generateSlug(input.slug.trim()) || generateSlug(cleanTitle);
    if (!cleanSlug) {
      return { success: false, error: "Slug bài viết không hợp lệ." };
    }

    // Lọc HTML ở server để chống XSS
    const cleanContent = sanitizePostHtml(input.content);
    const cleanExcerpt = input.excerpt.trim() || null;
    const cleanAuthor = input.author_name.trim() || null;
    const cleanCoverUrl = input.cover_url.trim() || null;
    const cleanCategoryId = input.category_id || null;

    let postId = input.id;
    let publishedAt: string | null = null;

    if (postId) {
      const { data: existing } = await supabase
        .from("posts")
        .select("published_at")
        .eq("id", postId)
        .maybeSingle();

      publishedAt =
        input.status === "published"
          ? existing?.published_at ?? new Date().toISOString()
          : existing?.published_at ?? null;

      const { error: updateErr } = await supabase
        .from("posts")
        .update({
          title: cleanTitle,
          slug: cleanSlug,
          type: input.type,
          status: input.status,
          category_id: cleanCategoryId,
          author_name: cleanAuthor,
          cover_url: cleanCoverUrl,
          excerpt: cleanExcerpt,
          content: cleanContent,
          published_at: publishedAt,
        })
        .eq("id", postId);

      if (updateErr) {
        return {
          success: false,
          error:
            updateErr.code === "23505"
              ? "Slug bài viết này đã tồn tại, vui lòng đổi slug khác."
              : updateErr.message,
        };
      }
    } else {
      publishedAt =
        input.status === "published" ? new Date().toISOString() : null;

      const { data: inserted, error: insertErr } = await supabase
        .from("posts")
        .insert({
          title: cleanTitle,
          slug: cleanSlug,
          type: input.type,
          status: input.status,
          category_id: cleanCategoryId,
          author_name: cleanAuthor,
          cover_url: cleanCoverUrl,
          excerpt: cleanExcerpt,
          content: cleanContent,
          published_at: publishedAt,
        })
        .select("id")
        .single();

      if (insertErr || !inserted) {
        return {
          success: false,
          error:
            insertErr?.code === "23505"
              ? "Slug bài viết này đã tồn tại, vui lòng đổi slug khác."
              : insertErr?.message || "Không thể tạo bài viết.",
        };
      }

      postId = inserted.id;
    }

    // Đồng bộ danh sách link tải (post_files)
    await supabase.from("post_files").delete().eq("post_id", postId);

    const validFiles = input.files
      .map((f, idx) => ({
        post_id: postId!,
        label: f.label.trim(),
        url: f.url.trim(),
        sort_order: Number.isFinite(f.sort_order) ? f.sort_order : idx + 1,
      }))
      .filter((f) => f.label.length > 0 && f.url.length > 0);

    if (validFiles.length > 0) {
      const { error: filesErr } = await supabase
        .from("post_files")
        .insert(validFiles);
      if (filesErr) {
        return {
          success: false,
          error: `Lỗi lưu danh sách link tải: ${filesErr.message}`,
        };
      }
    }

    // Đồng bộ thẻ bài viết (tags & post_tags)
    await supabase.from("post_tags").delete().eq("post_id", postId);

    const uniqueTagNames = Array.from(
      new Set(input.tags.map((t) => t.trim()).filter(Boolean))
    );

    if (uniqueTagNames.length > 0) {
      const tagIds: string[] = [];

      for (const tagName of uniqueTagNames) {
        const tagSlug = generateSlug(tagName);
        if (!tagSlug) continue;

        const { data: existingTag } = await supabase
          .from("tags")
          .select("id")
          .eq("slug", tagSlug)
          .maybeSingle();

        if (existingTag) {
          tagIds.push(existingTag.id);
        } else {
          const { data: newTag } = await supabase
            .from("tags")
            .insert({ name: tagName, slug: tagSlug })
            .select("id")
            .maybeSingle();
          if (newTag) {
            tagIds.push(newTag.id);
          }
        }
      }

      if (tagIds.length > 0) {
        const postTagRows = Array.from(new Set(tagIds)).map((tagId) => ({
          post_id: postId!,
          tag_id: tagId,
        }));
        await supabase.from("post_tags").insert(postTagRows);
      }
    }

    revalidateTag("posts");
    revalidatePath("/");
    revalidatePath("/tim-kiem");
    revalidatePath(`/bai-viet/${cleanSlug}`);
    revalidatePath("/admin");
    revalidatePath("/admin/bai-viet");

    return {
      success: true,
      postId,
      slug: cleanSlug,
    };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Lỗi xử lý ở server.",
    };
  }
}

export async function updatePostStatusAction(
  postId: string,
  status: PostStatus
): Promise<{ success: boolean; error?: string }> {
  try {
    await assertAdminServer();
    const supabase = await createClient();

    const { data: existing } = await supabase
      .from("posts")
      .select("slug, published_at")
      .eq("id", postId)
      .maybeSingle();

    if (!existing) {
      return { success: false, error: "Không tìm thấy bài viết." };
    }

    const publishedAt =
      status === "published"
        ? existing.published_at ?? new Date().toISOString()
        : existing.published_at;

    const { error } = await supabase
      .from("posts")
      .update({
        status,
        published_at: publishedAt,
      })
      .eq("id", postId);

    if (error) {
      return { success: false, error: error.message };
    }

    revalidateTag("posts");
    revalidatePath("/");
    revalidatePath("/tim-kiem");
    revalidatePath(`/bai-viet/${existing.slug}`);
    revalidatePath("/admin");
    revalidatePath("/admin/bai-viet");

    return { success: true };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Lỗi cập nhật trạng thái.",
    };
  }
}

export async function deletePostAction(
  postId: string
): Promise<{ success: boolean; error?: string }> {
  try {
    await assertAdminServer();
    const supabase = await createClient();

    const { error } = await supabase.from("posts").delete().eq("id", postId);
    if (error) {
      return { success: false, error: error.message };
    }

    revalidateTag("posts");
    revalidatePath("/");
    revalidatePath("/tim-kiem");
    revalidatePath("/admin");
    revalidatePath("/admin/bai-viet");

    return { success: true };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Lỗi xóa bài viết.",
    };
  }
}

export async function saveCategoryAction(input: {
  id?: string;
  name: string;
  slug: string;
  parent_id: string | null;
  sort_order: number;
}): Promise<{ success: boolean; error?: string }> {
  try {
    await assertAdminServer();
    const supabase = await createClient();

    const cleanName = input.name.trim();
    if (!cleanName) {
      return { success: false, error: "Tên danh mục không được để trống." };
    }

    const cleanSlug =
      generateSlug(input.slug.trim()) || generateSlug(cleanName);
    if (!cleanSlug) {
      return { success: false, error: "Slug danh mục không hợp lệ." };
    }

    const parentId =
      input.parent_id && input.parent_id !== input.id ? input.parent_id : null;

    if (input.id) {
      const { error } = await supabase
        .from("categories")
        .update({
          name: cleanName,
          slug: cleanSlug,
          parent_id: parentId,
          sort_order: input.sort_order,
        })
        .eq("id", input.id);

      if (error) {
        return {
          success: false,
          error:
            error.code === "23505"
              ? "Slug danh mục này đã tồn tại."
              : error.message,
        };
      }
    } else {
      const { error } = await supabase.from("categories").insert({
        name: cleanName,
        slug: cleanSlug,
        parent_id: parentId,
        sort_order: input.sort_order,
      });

      if (error) {
        return {
          success: false,
          error:
            error.code === "23505"
              ? "Slug danh mục này đã tồn tại."
              : error.message,
        };
      }
    }

    revalidateTag("categories");
    revalidatePath("/");
    revalidatePath(`/danh-muc/${cleanSlug}`);
    revalidatePath("/admin");
    revalidatePath("/admin/danh-muc");

    return { success: true };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Lỗi lưu danh mục.",
    };
  }
}

export async function deleteCategoryAction(
  categoryId: string
): Promise<{ success: boolean; error?: string }> {
  try {
    await assertAdminServer();
    const supabase = await createClient();

    const { error } = await supabase
      .from("categories")
      .delete()
      .eq("id", categoryId);

    if (error) {
      return { success: false, error: error.message };
    }

    revalidateTag("categories");
    revalidatePath("/");
    revalidatePath("/admin");
    revalidatePath("/admin/danh-muc");

    return { success: true };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Lỗi xóa danh mục.",
    };
  }
}

export async function updateFeedbackStatusAction(
  feedbackId: string,
  status: FeedbackStatus
): Promise<{ success: boolean; error?: string }> {
  try {
    await assertAdminServer();
    const supabase = await createClient();

    const { error } = await supabase
      .from("feedback")
      .update({ status })
      .eq("id", feedbackId);

    if (error) {
      return { success: false, error: error.message };
    }

    revalidatePath("/admin");
    revalidatePath("/admin/gop-y");

    return { success: true };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Lỗi cập nhật trạng thái góp ý.",
    };
  }
}

export async function deleteFeedbackAction(
  feedbackId: string
): Promise<{ success: boolean; error?: string }> {
  try {
    await assertAdminServer();
    const supabase = await createClient();

    const { error } = await supabase
      .from("feedback")
      .delete()
      .eq("id", feedbackId);

    if (error) {
      return { success: false, error: error.message };
    }

    revalidatePath("/admin");
    revalidatePath("/admin/gop-y");

    return { success: true };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Lỗi xóa góp ý.",
    };
  }
}
