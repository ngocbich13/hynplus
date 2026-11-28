import { Search, Sparkles, User } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import type { Profile } from "@/types/database";

export const dynamic = "force-dynamic";

interface AdminMembersPageProps {
  searchParams: Promise<{ q?: string }>;
}

export default async function AdminMembersPage({
  searchParams,
}: AdminMembersPageProps) {
  const sp = await searchParams;
  const searchQuery = (sp.q || "").trim();

  const supabase = await createClient();
  let query = supabase
    .from("profiles")
    .select("*")
    .order("created_at", { ascending: false });

  if (searchQuery) {
    query = query.ilike("display_name", `%${searchQuery}%`);
  }

  const { data } = await query;
  const members: Profile[] = data ?? [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[var(--text)]">
            Danh sách thành viên ({members.length})
          </h1>
          <p className="text-xs sm:text-sm text-[var(--text-muted)] mt-0.5">
            Xem danh sách và tìm kiếm thành viên
          </p>
        </div>

        <form
          action="/admin/thanh-vien"
          method="GET"
          className="flex items-center gap-2"
        >
          <input
            type="text"
            name="q"
            defaultValue={searchQuery}
            placeholder="Tìm theo tên hiển thị..."
            className="input-control px-3.5 py-2 text-xs"
          />
          <button
            type="submit"
            className="btn-primary px-4 py-2 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Search className="w-3.5 h-3.5" />
            <span>Tìm kiếm</span>
          </button>
        </form>
      </div>

      <div className="glass-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[var(--primary-soft)] text-[var(--text)] font-semibold border-b border-[var(--border)]">
                <th className="py-3.5 px-5">Tên hiển thị</th>
                <th className="py-3.5 px-5">Vai trò</th>
                <th className="py-3.5 px-5">Ngày tham gia</th>
                <th className="py-3.5 px-5">Mã định danh (UUID)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {members.length > 0 ? (
                members.map((member) => (
                  <tr
                    key={member.id}
                    className="hover:bg-white/40 transition-colors"
                  >
                    <td className="py-3.5 px-5 font-semibold text-[var(--text)]">
                      <span className="inline-flex items-center gap-2">
                        <User className="w-4 h-4 text-[var(--primary-strong)]" />
                        <span>{member.display_name || "(Chưa đặt tên)"}</span>
                      </span>
                    </td>
                    <td className="py-3.5 px-5">
                      {member.role === "admin" ? (
                        <span className="pill inline-flex items-center gap-1 px-3 py-1 bg-[#FFE6F0] text-[#D9468F] font-semibold text-[11px]">
                          <Sparkles className="w-3 h-3" />
                          <span>Admin</span>
                        </span>
                      ) : (
                        <span className="pill inline-flex items-center px-3 py-1 bg-[#E6F2FF] text-[#3B82F6] font-semibold text-[11px]">
                          Thành viên
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-5 text-[var(--text-muted)]">
                      {new Date(member.created_at).toLocaleDateString("vi-VN")}
                    </td>
                    <td className="py-3.5 px-5 font-mono text-[11px] text-[var(--text-muted)]">
                      {member.id}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={4}
                    className="py-10 text-center text-[var(--text-muted)]"
                  >
                    Chưa có thành viên nào khớp với tìm kiếm.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
