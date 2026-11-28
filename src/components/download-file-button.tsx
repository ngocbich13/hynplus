"use client";

import { Download, ExternalLink } from "lucide-react";
import { createClient, isSupabasePublicConfigured } from "@/lib/supabase/client";

interface DownloadFileButtonProps {
  fileId: string;
  label: string;
  url: string;
}

export function DownloadFileButton({
  fileId,
  label,
  url,
}: DownloadFileButtonProps) {
  const handleDownload = async () => {
    if (isSupabasePublicConfigured()) {
      try {
        const supabase = createClient();
        await supabase.rpc("increment_file_download", {
          target_file_id: fileId,
        });
      } catch {
        // Bỏ qua lỗi mạng khi đếm lượt tải để không cản trở người dùng tải file
      }
    }
  };

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      onClick={handleDownload}
      className="btn-primary flex items-center justify-between gap-3 px-4 py-3.5 font-semibold text-sm group"
    >
      <span className="flex items-center gap-2.5">
        <Download className="w-4 h-4 shrink-0" />
        <span>{label}</span>
      </span>
      <span className="flex items-center gap-1.5 text-xs font-medium text-white/90">
        <span>Tải ngay</span>
        <ExternalLink className="w-3.5 h-3.5 opacity-80 group-hover:opacity-100" />
      </span>
    </a>
  );
}
