import Link from "next/link";
import { Home } from "lucide-react";
import { CategoryManager } from "@/components/admin/category-manager";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function AdminCategoriesPage() {
  const supabase = await createClient();
  const { data: categories } = await supabase
    .from("categories")
    .select("*")
    .order("sort_order", { ascending: true });

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-extrabold text-navy">Quản lý danh mục</h1>
          <p className="text-xs text-slate-500">
            Thêm mới danh mục gốc, bấm nút <strong>+ Mục con</strong> để thêm
            nhiều danh mục con (VD: TOEIC, IELTS, Truyện...)
          </p>
        </div>

        <Link
          href="/"
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md border border-slate-300 bg-white hover:bg-banner text-navy text-xs font-semibold transition-colors shadow-2xs"
        >
          <Home className="w-3.5 h-3.5 text-primary" />
          <span>Thoát về trang chủ</span>
        </Link>
      </div>

      <CategoryManager categories={categories ?? []} />
    </div>
  );
}
