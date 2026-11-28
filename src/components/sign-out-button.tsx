"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export function SignOutButton() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleSignOut = async () => {
    setLoading(true);
    try {
      const supabase = createClient();
      await supabase.auth.signOut();
      router.push("/");
      router.refresh();
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleSignOut}
      disabled={loading}
      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-[12px] text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text)] bg-white/70 hover:bg-white border border-[var(--border)] transition-all cursor-pointer disabled:opacity-50"
      title="Đăng xuất"
    >
      <LogOut className="w-3.5 h-3.5" />
      <span className="hidden sm:inline">
        {loading ? "Đang thoát..." : "Đăng xuất"}
      </span>
    </button>
  );
}
