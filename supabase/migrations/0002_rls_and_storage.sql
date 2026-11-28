-- ============================================================================
-- Migration 0002: Chính sách Row Level Security (RLS) và Supabase Storage
-- Dự án: Kho Tài Liệu (hynplus) - Giai đoạn 1
-- ============================================================================

-- 1. Bật RLS trên tất cả các bảng
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.post_files ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tags ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.post_tags ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.feedback ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.feedback_rate_limits ENABLE ROW LEVEL SECURITY;

-- ============================================================================
-- 2. Policies cho bảng profiles
-- ============================================================================
-- Thành viên đọc được hồ sơ của chính mình; Admin đọc được toàn bộ danh sách thành viên
DROP POLICY IF EXISTS "profiles_select_own_or_admin" ON public.profiles;
CREATE POLICY "profiles_select_own_or_admin"
  ON public.profiles
  FOR SELECT
  TO authenticated
  USING (auth.uid() = id OR public.is_admin());

-- Người dùng chỉ được cập nhật hồ sơ của chính mình và không được đổi role
DROP POLICY IF EXISTS "profiles_update_own" ON public.profiles;
CREATE POLICY "profiles_update_own"
  ON public.profiles
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (
    auth.uid() = id
    AND (
      (role = 'member'::public.user_role AND NOT public.is_admin())
      OR (role = 'admin'::public.user_role AND public.is_admin())
    )
  );

-- Không cho phép khách hoặc thành viên tự INSERT hoặc DELETE trên profiles qua client

-- ============================================================================
-- 3. Policies cho bảng categories
-- ============================================================================
-- Ai cũng đọc được danh mục
DROP POLICY IF EXISTS "categories_select_all" ON public.categories;
CREATE POLICY "categories_select_all"
  ON public.categories
  FOR SELECT
  TO anon, authenticated
  USING (true);

-- Chỉ Admin được thêm, sửa, xóa danh mục
DROP POLICY IF EXISTS "categories_insert_admin" ON public.categories;
CREATE POLICY "categories_insert_admin"
  ON public.categories
  FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "categories_update_admin" ON public.categories;
CREATE POLICY "categories_update_admin"
  ON public.categories
  FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "categories_delete_admin" ON public.categories;
CREATE POLICY "categories_delete_admin"
  ON public.categories
  FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- ============================================================================
-- 4. Policies cho bảng posts
-- ============================================================================
-- Khách và Thành viên chỉ đọc được bài published; Admin đọc được mọi bài (draft, published, hidden)
DROP POLICY IF EXISTS "posts_select_published_or_admin" ON public.posts;
CREATE POLICY "posts_select_published_or_admin"
  ON public.posts
  FOR SELECT
  TO anon, authenticated
  USING (
    status = 'published'::public.post_status
    OR public.is_admin()
  );

-- Chỉ Admin được thêm, sửa, xóa bài viết
DROP POLICY IF EXISTS "posts_insert_admin" ON public.posts;
CREATE POLICY "posts_insert_admin"
  ON public.posts
  FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "posts_update_admin" ON public.posts;
CREATE POLICY "posts_update_admin"
  ON public.posts
  FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "posts_delete_admin" ON public.posts;
CREATE POLICY "posts_delete_admin"
  ON public.posts
  FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- ============================================================================
-- 5. Policies cho bảng post_files
-- ============================================================================
-- Khách và Thành viên chỉ đọc được file của bài viết có status = 'published'; Admin đọc được tất cả
DROP POLICY IF EXISTS "post_files_select_published_or_admin" ON public.post_files;
CREATE POLICY "post_files_select_published_or_admin"
  ON public.post_files
  FOR SELECT
  TO anon, authenticated
  USING (
    public.is_admin()
    OR EXISTS (
      SELECT 1
      FROM public.posts AS p
      WHERE p.id = post_files.post_id
        AND p.status = 'published'::public.post_status
    )
  );

-- Chỉ Admin được thêm, sửa, xóa file đính kèm
DROP POLICY IF EXISTS "post_files_insert_admin" ON public.post_files;
CREATE POLICY "post_files_insert_admin"
  ON public.post_files
  FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "post_files_update_admin" ON public.post_files;
CREATE POLICY "post_files_update_admin"
  ON public.post_files
  FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "post_files_delete_admin" ON public.post_files;
CREATE POLICY "post_files_delete_admin"
  ON public.post_files
  FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- ============================================================================
-- 6. Policies cho bảng tags & post_tags
-- ============================================================================
-- Ai cũng đọc được danh sách thẻ
DROP POLICY IF EXISTS "tags_select_all" ON public.tags;
CREATE POLICY "tags_select_all"
  ON public.tags
  FOR SELECT
  TO anon, authenticated
  USING (true);

-- Chỉ Admin được thêm, sửa, xóa thẻ
DROP POLICY IF EXISTS "tags_insert_admin" ON public.tags;
CREATE POLICY "tags_insert_admin"
  ON public.tags
  FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "tags_update_admin" ON public.tags;
CREATE POLICY "tags_update_admin"
  ON public.tags
  FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "tags_delete_admin" ON public.tags;
CREATE POLICY "tags_delete_admin"
  ON public.tags
  FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- post_tags: Khách và Thành viên chỉ đọc được liên kết thẻ của bài viết đang published; Admin đọc được tất cả
DROP POLICY IF EXISTS "post_tags_select_published_or_admin" ON public.post_tags;
CREATE POLICY "post_tags_select_published_or_admin"
  ON public.post_tags
  FOR SELECT
  TO anon, authenticated
  USING (
    public.is_admin()
    OR EXISTS (
      SELECT 1
      FROM public.posts AS p
      WHERE p.id = post_tags.post_id
        AND p.status = 'published'::public.post_status
    )
  );

DROP POLICY IF EXISTS "post_tags_insert_admin" ON public.post_tags;
CREATE POLICY "post_tags_insert_admin"
  ON public.post_tags
  FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "post_tags_update_admin" ON public.post_tags;
CREATE POLICY "post_tags_update_admin"
  ON public.post_tags
  FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "post_tags_delete_admin" ON public.post_tags;
CREATE POLICY "post_tags_delete_admin"
  ON public.post_tags
  FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- ============================================================================
-- 7. Policies cho bảng feedback & feedback_rate_limits
-- ============================================================================
-- feedback: Chỉ server (dùng SUPABASE_SECRET_KEY) được INSERT sau khi kiểm tra chống spam.
-- Không cấp policy INSERT cho anon hay authenticated.
-- Chỉ Admin mới được đọc, cập nhật trạng thái hoặc xóa feedback.
DROP POLICY IF EXISTS "feedback_select_admin" ON public.feedback;
CREATE POLICY "feedback_select_admin"
  ON public.feedback
  FOR SELECT
  TO authenticated
  USING (public.is_admin());

DROP POLICY IF EXISTS "feedback_update_admin" ON public.feedback;
CREATE POLICY "feedback_update_admin"
  ON public.feedback
  FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "feedback_delete_admin" ON public.feedback;
CREATE POLICY "feedback_delete_admin"
  ON public.feedback
  FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- feedback_rate_limits: Bật RLS và không mở bất kỳ policy nào cho anon/authenticated (chỉ server truy cập)
REVOKE ALL ON TABLE public.feedback_rate_limits FROM anon, authenticated;

-- ============================================================================
-- 8. Supabase Storage Bucket & Policies (Bucket: covers)
-- ============================================================================
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'covers',
  'covers',
  true,
  5242880, -- Giới hạn 5MB mỗi ảnh
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif']
)
ON CONFLICT (id) DO UPDATE
SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- Ai cũng xem được ảnh trong bucket covers
DROP POLICY IF EXISTS "covers_storage_select_public" ON storage.objects;
CREATE POLICY "covers_storage_select_public"
  ON storage.objects
  FOR SELECT
  TO anon, authenticated
  USING (bucket_id = 'covers');

-- Chỉ Admin mới được tải lên, cập nhật, xóa ảnh trong bucket covers
DROP POLICY IF EXISTS "covers_storage_insert_admin" ON storage.objects;
CREATE POLICY "covers_storage_insert_admin"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'covers' AND public.is_admin());

DROP POLICY IF EXISTS "covers_storage_update_admin" ON storage.objects;
CREATE POLICY "covers_storage_update_admin"
  ON storage.objects
  FOR UPDATE
  TO authenticated
  USING (bucket_id = 'covers' AND public.is_admin())
  WITH CHECK (bucket_id = 'covers' AND public.is_admin());

DROP POLICY IF EXISTS "covers_storage_delete_admin" ON storage.objects;
CREATE POLICY "covers_storage_delete_admin"
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (bucket_id = 'covers' AND public.is_admin());
