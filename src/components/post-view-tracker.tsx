"use client";

import { useEffect } from "react";
import { createClient, isSupabasePublicConfigured } from "@/lib/supabase/client";

interface PostViewTrackerProps {
  postId: string;
}

/**
 * Ghi nhận 1 lượt xem thật khi người dùng mở xem bài viết trên trình duyệt.
 * Chống đếm trùng lặp khi React re-render trong cùng phiên mở trang.
 */
export function PostViewTracker({ postId }: PostViewTrackerProps) {
  useEffect(() => {
    if (!isSupabasePublicConfigured() || !postId) return;

    const storageKey = `hynplus_viewed_${postId}`;
    try {
      if (window.sessionStorage.getItem(storageKey)) {
        return;
      }
      window.sessionStorage.setItem(storageKey, "1");
    } catch {
      // Bỏ qua nếu trình duyệt chặn sessionStorage
    }

    const supabase = createClient();
    void supabase.rpc("increment_post_view", {
      target_post_id: postId,
    });
  }, [postId]);

  return null;
}
