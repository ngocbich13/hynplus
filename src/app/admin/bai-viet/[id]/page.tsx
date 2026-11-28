import { notFound } from "next/navigation";
import { PostEditorForm } from "@/components/admin/post-editor-form";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

interface EditPostAdminPageProps {
  params: Promise<{ id: string }>;
}

export default async function EditPostAdminPage({
  params,
}: EditPostAdminPageProps) {
  const { id } = await params;
  const supabase = await createClient();

  const [postRes, filesRes, postTagsRes, categoriesRes, tagsRes] =
    await Promise.all([
      supabase.from("posts").select("*").eq("id", id).maybeSingle(),
      supabase
        .from("post_files")
        .select("*")
        .eq("post_id", id)
        .order("sort_order", { ascending: true }),
      supabase.from("post_tags").select("tag_id").eq("post_id", id),
      supabase
        .from("categories")
        .select("*")
        .order("sort_order", { ascending: true }),
      supabase.from("tags").select("*").order("name", { ascending: true }),
    ]);

  const post = postRes.data;
  if (!post) {
    notFound();
  }

  const allTags = tagsRes.data ?? [];
  const currentTagIds = new Set((postTagsRes.data ?? []).map((pt) => pt.tag_id));
  const initialTagNames = allTags
    .filter((t) => currentTagIds.has(t.id))
    .map((t) => t.name);

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-extrabold text-navy">
          Chỉnh sửa bài viết
        </h1>
        <p className="text-xs text-slate-500">
          Cập nhật nội dung, link tải và trạng thái hiển thị của bài viết
        </p>
      </div>

      <PostEditorForm
        categories={categoriesRes.data ?? []}
        availableTags={allTags}
        initialPost={post}
        initialFiles={filesRes.data ?? []}
        initialTagNames={initialTagNames}
      />
    </div>
  );
}
