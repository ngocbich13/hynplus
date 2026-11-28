import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import type { User } from "@supabase/supabase-js";
import { isSupabasePublicConfigured } from "@/lib/supabase/client";
import { createClient } from "@/lib/supabase/server";
import type { Profile } from "@/types/database";

export interface AuthSessionInfo {
  user: User | null;
  profile: Profile | null;
  isAdmin: boolean;
}

/**
 * Lấy thông tin người dùng hiện tại và hồ sơ từ bảng profiles ở phía server.
 * Nếu trình duyệt không có cookie sb-* (khách), trả về ngay lập tức trong 0ms
 * mà không tạo request mạng tới Supabase Auth.
 */
export const getCurrentUserWithProfile = cache(
  async (): Promise<AuthSessionInfo> => {
    if (!isSupabasePublicConfigured()) {
      return { user: null, profile: null, isAdmin: false };
    }

    try {
      const cookieStore = await cookies();
      const hasAuthCookie = cookieStore
        .getAll()
        .some((c) => c.name.startsWith("sb-"));

      if (!hasAuthCookie) {
        return { user: null, profile: null, isAdmin: false };
      }

      const supabase = await createClient();
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError || !user) {
        return { user: null, profile: null, isAdmin: false };
      }

      const { data: profile } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .maybeSingle();

      return {
        user,
        profile: profile ?? null,
        isAdmin: profile?.role === "admin",
      };
    } catch {
      return { user: null, profile: null, isAdmin: false };
    }
  }
);

/**
 * Bắt buộc người gọi phải là Admin ở phía server.
 * Dùng trong mọi Server Action và API Route của /admin.
 */
export async function assertAdminServer(): Promise<{
  user: User;
  profile: Profile;
}> {
  const { user, profile, isAdmin } = await getCurrentUserWithProfile();

  if (!user) {
    throw new Error("UNAUTHORIZED: Vui lòng đăng nhập để thực hiện thao tác này.");
  }

  if (!profile || !isAdmin) {
    throw new Error(
      "FORBIDDEN: Bạn không có quyền quản trị viên (admin) để thực hiện thao tác này."
    );
  }

  return { user, profile };
}
