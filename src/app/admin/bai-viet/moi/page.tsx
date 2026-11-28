import { PostEditorForm } from "@/components/admin/post-editor-form";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function NewPostAdminPage() {
  const supabase = await createClient();

  const [categoriesRes, tagsRes] = await Promise.all([
    supabase
      .from("categories")
      .select("*")
      .order("sort_order", { ascending: true }),
    supabase.from("tags").select("*").order("name", { ascending: true }),
  ]);

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-extrabold text-navy">Đăng bài viết mới</h1>
        <p className="text-xs text-slate-500">
          Soạn thảo nội dung, thêm link tải Google Drive và đăng công khai hoặc
          lưu bản nháp
        </p>
      </div>

      <PostEditorForm
        categories={categoriesRes.data ?? []}
        availableTags={tagsRes.data ?? []}
      />
    </div>
  );
}
