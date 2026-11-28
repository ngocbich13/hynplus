import "server-only";
import { createHmac } from "node:crypto";
import { createAdminClient } from "@/lib/supabase/admin";

/**
 * Tạo mã băm HMAC-SHA256 từ địa chỉ IP kèm RATE_LIMIT_SECRET.
 * Tuyệt đối không lưu địa chỉ IP gốc vào cơ sở dữ liệu.
 */
export function hashIpAddress(rawIp: string): string {
  const secret = process.env.RATE_LIMIT_SECRET || process.env.SUPABASE_SECRET_KEY;
  if (!secret) {
    throw new Error("Thiếu cấu hình RATE_LIMIT_SECRET trên server.");
  }

  const normalizedIp = rawIp.trim().toLowerCase() || "unknown";
  return createHmac("sha256", secret).update(normalizedIp).digest("hex");
}

/**
 * Kiểm tra giới hạn tần suất gửi góp ý (tối đa 5 lần / giờ / IP hash).
 * Tự động xóa các bản ghi cũ quá 1 giờ trong PostgreSQL.
 */
export async function checkFeedbackRateLimit(rawIp: string): Promise<boolean> {
  const ipHash = hashIpAddress(rawIp);
  const adminClient = createAdminClient();

  const { data, error } = await adminClient.rpc("check_feedback_rate_limit", {
    target_ip_hash: ipHash,
  });

  if (error) {
    throw new Error(`Lỗi kiểm tra giới hạn tần suất: ${error.message}`);
  }

  return Boolean(data);
}
