import Link from "next/link";
import { BookOpen, GraduationCap, Lightbulb } from "lucide-react";
import type { Post, PostType } from "@/types/database";

export function getPostTypeLabel(type: PostType): string {
  switch (type) {
    case "document":
      return "Tài liệu";
    case "course":
      return "Khóa học";
    case "knowledge":
      return "Kiến thức";
  }
}

export function getPostTypeBadgeClass(type: PostType): string {
  switch (type) {
    case "document":
      return "bg-[#E6F2FF]/90 text-[#3B82F6] border border-[#8EC5FF]/40";
    case "course":
      return "bg-[#FFEAF2]/90 text-[#D9468F] border border-[#FFC9DE]/60";
    case "knowledge":
      return "bg-[#E6FAF2]/90 text-[#10B981] border border-[#A7F3D0]/60";
  }
}

function getDefaultCoverGradient(type: PostType): string {
  switch (type) {
    case "document":
      return "linear-gradient(135deg, #D8EBFF 0%, #EEF6FF 50%, #FCE7F3 100%)";
    case "course":
      return "linear-gradient(135deg, #FFE4EF 0%, #E8F2FF 100%)";
    case "knowledge":
      return "linear-gradient(135deg, #DFF9F0 0%, #E3F0FF 100%)";
  }
}

function getDefaultCoverIcon(type: PostType) {
  switch (type) {
    case "document":
      return <BookOpen className="w-12 h-12 text-[#5AA9F5] opacity-80" />;
    case "course":
      return <GraduationCap className="w-12 h-12 text-[#E26295] opacity-80" />;
    case "knowledge":
      return <Lightbulb className="w-12 h-12 text-[#28A87B] opacity-80" />;
  }
}

interface PostCardProps {
  post: Post;
}

export function PostCard({ post }: PostCardProps) {
  return (
    <Link
      href={`/bai-viet/${post.slug}`}
      prefetch={false}
      className="glass-card hover-lift overflow-hidden flex flex-col group"
    >
      {/* Ảnh bìa tỉ lệ 3:4 */}
      <div
        className="relative aspect-[3/4] overflow-hidden"
        style={{ background: getDefaultCoverGradient(post.type) }}
      >
        {post.cover_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={post.cover_url}
            alt={post.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <div className="w-20 h-20 rounded-full bg-white/60 backdrop-blur-xs flex items-center justify-center shadow-2xs">
              {getDefaultCoverIcon(post.type)}
            </div>
          </div>
        )}

        {/* Tag pill pastel */}
        <span
          className={`absolute top-3 left-3 pill text-[11px] font-semibold px-3 py-1 backdrop-blur-md shadow-2xs ${getPostTypeBadgeClass(
            post.type
          )}`}
        >
          {getPostTypeLabel(post.type)}
        </span>
      </div>

      {/* Nội dung thẻ bài: khoảng trắng thoáng */}
      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between">
        <h3 className="font-semibold text-sm sm:text-[15px] text-[var(--text)] group-hover:text-[var(--primary-strong)] transition-colors line-clamp-2 leading-snug mb-2">
          {post.title}
        </h3>
        <div className="text-xs text-[var(--text-muted)] truncate">
          {post.author_name || "Kho Tài Liệu"}
        </div>
      </div>
    </Link>
  );
}
