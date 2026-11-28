import { NextResponse } from "next/server";
import { getCurrentUserWithProfile } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";

export async function GET() {
  const { user, isAdmin } = await getCurrentUserWithProfile();

  if (!user) {
    return NextResponse.json(
      { error: "Chưa đăng nhập." },
      { status: 401 }
    );
  }

  if (!isAdmin) {
    return NextResponse.json(
      { error: "Bạn không có quyền truy cập API quản trị." },
      { status: 403 }
    );
  }

  const supabase = await createClient();
  const [postsCount, feedbackCount] = await Promise.all([
    supabase.from("posts").select("id", { count: "exact", head: true }),
    supabase.from("feedback").select("id", { count: "exact", head: true }),
  ]);

  return NextResponse.json({
    posts: postsCount.count ?? 0,
    feedback: feedbackCount.count ?? 0,
  });
}
