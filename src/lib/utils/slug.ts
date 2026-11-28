/**
 * Chuyển đổi tiêu đề tiếng Việt sang dạng slug chuẩn URL.
 * Ví dụ: "Sổ tay Lập trình Next.js & TypeScript" -> "so-tay-lap-trinh-nextjs-typescript"
 */
export function generateSlug(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[đĐ]/g, "d")
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}
