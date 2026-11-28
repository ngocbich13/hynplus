"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { checkFeedbackRateLimit } from "@/lib/security/rate-limit";
import { createAdminClient } from "@/lib/supabase/admin";
import { isSupabasePublicConfigured } from "@/lib/supabase/client";
import type { FeedbackKind } from "@/types/database";

export interface SubmitFeedbackInput {
  kind: FeedbackKind;
  message: string;
  email: string;
  honeypot: string;
  turnstileToken?: string;
}

const VALID_KINDS: FeedbackKind[] = [
  "suggestion",
  "broken_link",
  "request",
  "copyright",
];

export async function submitFeedbackAction(
  input: SubmitFeedbackInput
): Promise<{ success: boolean; error?: string }> {
  try {
    // 1. Chống spam bằng Honeypot (nếu bot tự điền vào trường ẩn -> trả về thành công giả và bỏ qua)
    if (input.honeypot && input.honeypot.trim().length > 0) {
      return { success: true };
    }

    if (!isSupabasePublicConfigured()) {
      return {
        success: false,
        error: "Hệ thống chưa cấu hình kết nối cơ sở dữ liệu.",
      };
    }

    // 2. Kiểm tra dữ liệu đầu vào
    if (!VALID_KINDS.includes(input.kind)) {
      return { success: false, error: "Loại góp ý không hợp lệ." };
    }

    const cleanMessage = input.message.trim();
    if (cleanMessage.length < 5) {
      return {
        success: false,
        error: "Nội dung góp ý phải có ít nhất 5 ký tự.",
      };
    }
    if (cleanMessage.length > 2000) {
      return {
        success: false,
        error: "Nội dung góp ý không được vượt quá 2000 ký tự.",
      };
    }

    const cleanEmail = input.email.trim() || null;
    if (cleanEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return { success: false, error: "Địa chỉ email không hợp lệ." };
    }

    // 3. Kiểm tra Cloudflare Turnstile (nếu đã cấu hình TURNSTILE_SECRET_KEY)
    const turnstileSecret = process.env.TURNSTILE_SECRET_KEY?.trim();
    if (turnstileSecret) {
      if (!input.turnstileToken) {
        return {
          success: false,
          error: "Vui lòng xác nhận mã bảo mật Cloudflare Turnstile.",
        };
      }

      const verifyRes = await fetch(
        "https://challenges.cloudflare.com/turnstile/v0/siteverify",
        {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          body: new URLSearchParams({
            secret: turnstileSecret,
            response: input.turnstileToken,
          }),
        }
      );

      const verifyData = (await verifyRes.json()) as { success?: boolean };
      if (!verifyData.success) {
        return {
          success: false,
          error: "Xác thực chống spam không hợp lệ, vui lòng thử lại.",
        };
      }
    }

    // 4. Giới hạn tần suất bằng PostgreSQL (tối đa 5 góp ý / giờ / IP hash)
    const headerStore = await headers();
    const forwardedFor = headerStore.get("x-forwarded-for");
    const realIp =
      (forwardedFor ? forwardedFor.split(",")[0] : null) ||
      headerStore.get("x-real-ip") ||
      "127.0.0.1";

    const allowed = await checkFeedbackRateLimit(realIp);
    if (!allowed) {
      return {
        success: false,
        error:
          "Bạn đã gửi quá 5 góp ý trong 1 giờ qua. Vui lòng thử lại sau.",
      };
    }

    // 5. Lưu góp ý vào bảng feedback qua Admin Client (chỉ server được ghi)
    const adminClient = createAdminClient();
    const { error: insertError } = await adminClient.from("feedback").insert({
      kind: input.kind,
      message: cleanMessage,
      email: cleanEmail,
      status: "new",
    });

    if (insertError) {
      return {
        success: false,
        error: "Không thể gửi góp ý lúc này. Vui lòng thử lại sau.",
      };
    }

    revalidatePath("/admin");
    revalidatePath("/admin/gop-y");

    return { success: true };
  } catch {
    return {
      success: false,
      error: "Đã xảy ra lỗi khi gửi góp ý. Vui lòng thử lại.",
    };
  }
}
