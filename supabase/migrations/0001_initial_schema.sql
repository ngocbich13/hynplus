-- ============================================================================
-- Migration 0001: Khởi tạo Schema, Enums, Bảng, Indexes, Triggers và Functions
-- Dự án: Kho Tài Liệu (hynplus) - Giai đoạn 1
-- ============================================================================

-- 1. Extensions
CREATE EXTENSION IF NOT EXISTS pgcrypto WITH SCHEMA extensions;
CREATE EXTENSION IF NOT EXISTS unaccent WITH SCHEMA public;

-- 2. Enums
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'user_role') THEN
    CREATE TYPE public.user_role AS ENUM ('member', 'admin');
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'post_type') THEN
    CREATE TYPE public.post_type AS ENUM ('document', 'course', 'knowledge');
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'post_status') THEN
    CREATE TYPE public.post_status AS ENUM ('draft', 'published', 'hidden');
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'feedback_kind') THEN
    CREATE TYPE public.feedback_kind AS ENUM ('suggestion', 'broken_link', 'request', 'copyright');
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'feedback_status') THEN
    CREATE TYPE public.feedback_status AS ENUM ('new', 'read', 'resolved');
  END IF;
END
$$;

-- 3. Hàm chuẩn hóa chuỗi tiếng Việt không dấu (IMMUTABLE để dùng cho Index/Generated Column)
CREATE OR REPLACE FUNCTION public.immutable_unaccent(input_text text)
RETURNS text
LANGUAGE sql
IMMUTABLE
PARALLEL SAFE
SET search_path = public, pg_temp
AS $$
  SELECT lower(
    translate(
      public.unaccent('public.unaccent'::regdictionary, COALESCE(input_text, '')),
      'đĐ',
      'dd'
    )
  );
$$;

-- 4. Các bảng chính (Giai đoạn 1)

-- 4.1. Bảng profiles (Quản lý thành viên: chỉ xem danh sách và tìm kiếm, không có is_banned)
CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name text,
  role public.user_role NOT NULL DEFAULT 'member'::public.user_role,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 4.2. Bảng categories (Danh mục hỗ trợ phân cấp cha - con)
CREATE TABLE IF NOT EXISTS public.categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  slug text NOT NULL UNIQUE,
  parent_id uuid REFERENCES public.categories(id) ON DELETE SET NULL,
  sort_order integer NOT NULL DEFAULT 0
);

-- 4.3. Bảng posts (Bài viết / Tài liệu / Khóa học / Kiến thức)
CREATE TABLE IF NOT EXISTS public.posts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  slug text NOT NULL UNIQUE,
  type public.post_type NOT NULL,
  status public.post_status NOT NULL DEFAULT 'draft'::public.post_status,
  category_id uuid REFERENCES public.categories(id) ON DELETE SET NULL,
  author_name text,
  cover_url text,
  excerpt text,
  content text,
  view_count integer NOT NULL DEFAULT 0 CHECK (view_count >= 0),
  search_text text GENERATED ALWAYS AS (
    public.immutable_unaccent(COALESCE(title, '') || ' ' || COALESCE(excerpt, ''))
  ) STORED,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  published_at timestamptz
);

-- 4.4. Bảng post_files (Danh sách link tải của mỗi bài viết)
CREATE TABLE IF NOT EXISTS public.post_files (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id uuid NOT NULL REFERENCES public.posts(id) ON DELETE CASCADE,
  label text NOT NULL,
  url text NOT NULL,
  sort_order integer NOT NULL DEFAULT 0,
  download_count integer NOT NULL DEFAULT 0 CHECK (download_count >= 0)
);

-- 4.5. Bảng tags & post_tags (Thẻ bài viết)
CREATE TABLE IF NOT EXISTS public.tags (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  slug text NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS public.post_tags (
  post_id uuid NOT NULL REFERENCES public.posts(id) ON DELETE CASCADE,
  tag_id uuid NOT NULL REFERENCES public.tags(id) ON DELETE CASCADE,
  PRIMARY KEY (post_id, tag_id)
);

-- 4.6. Bảng feedback (Góp ý / Báo link hỏng / Yêu cầu tài liệu / Báo bản quyền)
CREATE TABLE IF NOT EXISTS public.feedback (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  kind public.feedback_kind NOT NULL,
  message text NOT NULL CHECK (char_length(trim(message)) > 0),
  email text,
  status public.feedback_status NOT NULL DEFAULT 'new'::public.feedback_status,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 4.7. Bảng feedback_rate_limits (Giới hạn tần suất gửi góp ý: chỉ lưu hash IP kèm secret, chỉ server truy cập)
CREATE TABLE IF NOT EXISTS public.feedback_rate_limits (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  ip_hash text NOT NULL CHECK (char_length(trim(ip_hash)) > 0),
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 5. Indexes tối ưu truy vấn
CREATE INDEX IF NOT EXISTS idx_categories_parent_id ON public.categories(parent_id);
CREATE INDEX IF NOT EXISTS idx_categories_sort_order ON public.categories(sort_order);

CREATE INDEX IF NOT EXISTS idx_posts_status_published_at ON public.posts(status, published_at DESC);
CREATE INDEX IF NOT EXISTS idx_posts_status_view_count ON public.posts(status, view_count DESC);
CREATE INDEX IF NOT EXISTS idx_posts_category_id ON public.posts(category_id);
CREATE INDEX IF NOT EXISTS idx_posts_type ON public.posts(type);
CREATE INDEX IF NOT EXISTS idx_posts_search_text ON public.posts USING gin (to_tsvector('simple', search_text));

CREATE INDEX IF NOT EXISTS idx_post_files_post_id_sort ON public.post_files(post_id, sort_order);
CREATE INDEX IF NOT EXISTS idx_post_tags_tag_id ON public.post_tags(tag_id);

CREATE INDEX IF NOT EXISTS idx_feedback_status_created_at ON public.feedback(status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_feedback_rate_limits_ip_hash_created_at ON public.feedback_rate_limits(ip_hash, created_at DESC);

-- 6. Triggers và Các hàm hệ thống / SECURITY DEFINER

-- 6.1. Hàm cập nhật updated_at tự động cho bảng posts
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  NEW.updated_at := now();
  IF NEW.status = 'published'::public.post_status AND OLD.status IS DISTINCT FROM 'published'::public.post_status AND NEW.published_at IS NULL THEN
    NEW.published_at := now();
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_posts_set_updated_at ON public.posts;
CREATE TRIGGER trg_posts_set_updated_at
  BEFORE UPDATE ON public.posts
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- 6.2. Trigger tự động tạo hồ sơ (role = 'member') khi có người dùng mới trong auth.users
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  INSERT INTO public.profiles (id, display_name, role)
  VALUES (
    NEW.id,
    COALESCE(
      NEW.raw_user_meta_data ->> 'display_name',
      NEW.raw_user_meta_data ->> 'full_name',
      NEW.raw_user_meta_data ->> 'name',
      split_part(COALESCE(NEW.email, ''), '@', 1)
    ),
    'member'::public.user_role
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- 6.3. Trigger chặn người dùng tự sửa role hoặc ngày tạo trên bảng profiles
-- Quyền admin chỉ được gán thủ công bằng SQL (vai trò postgres / supabase_admin)
CREATE OR REPLACE FUNCTION public.prevent_profile_privilege_escalation()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  IF CURRENT_USER IN ('anon', 'authenticated') THEN
    IF NEW.role IS DISTINCT FROM OLD.role THEN
      RAISE EXCEPTION 'Không được phép tự thay đổi quyền (role) của tài khoản.'
        USING ERRCODE = '42501';
    END IF;
    IF NEW.id IS DISTINCT FROM OLD.id OR NEW.created_at IS DISTINCT FROM OLD.created_at THEN
      RAISE EXCEPTION 'Không được phép thay đổi định danh hoặc thời gian tạo hồ sơ.'
        USING ERRCODE = '42501';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_profiles_prevent_escalation ON public.profiles;
CREATE TRIGGER trg_profiles_prevent_escalation
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.prevent_profile_privilege_escalation();

-- 6.4. Hàm kiểm tra người dùng hiện tại có phải là admin không (dùng trong RLS)
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles
    WHERE id = auth.uid()
      AND role = 'admin'::public.user_role
  );
$$;

REVOKE ALL ON FUNCTION public.is_admin() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_admin() TO anon, authenticated, service_role;

-- 6.5. Hàm tăng lượt xem bài viết (chỉ tăng cho bài đang published)
CREATE OR REPLACE FUNCTION public.increment_post_view(target_post_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  UPDATE public.posts
  SET view_count = view_count + 1
  WHERE id = target_post_id
    AND status = 'published'::public.post_status;
END;
$$;

REVOKE ALL ON FUNCTION public.increment_post_view(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.increment_post_view(uuid) TO anon, authenticated;

-- 6.6. Hàm tăng lượt tải file (chỉ tăng khi bài viết gốc đang published)
CREATE OR REPLACE FUNCTION public.increment_file_download(target_file_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  UPDATE public.post_files AS pf
  SET download_count = pf.download_count + 1
  FROM public.posts AS p
  WHERE pf.id = target_file_id
    AND pf.post_id = p.id
    AND p.status = 'published'::public.post_status;
END;
$$;

REVOKE ALL ON FUNCTION public.increment_file_download(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.increment_file_download(uuid) TO anon, authenticated;

-- 6.7. Hàm kiểm tra và ghi nhận giới hạn tần suất gửi góp ý (tối đa 5 góp ý / giờ / ip_hash, tự xóa bản ghi cũ)
-- Chỉ cấp quyền EXECUTE cho service_role (Server dùng SUPABASE_SECRET_KEY)
CREATE OR REPLACE FUNCTION public.check_feedback_rate_limit(target_ip_hash text)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  recent_count integer;
BEGIN
  IF target_ip_hash IS NULL OR char_length(trim(target_ip_hash)) = 0 THEN
    RAISE EXCEPTION 'ip_hash không hợp lệ' USING ERRCODE = '22023';
  END IF;

  -- Xóa các bản ghi cũ quá 1 giờ
  DELETE FROM public.feedback_rate_limits
  WHERE created_at < (now() - interval '1 hour');

  -- Đếm số lần gửi trong 1 giờ qua của ip_hash này
  SELECT count(*)
  INTO recent_count
  FROM public.feedback_rate_limits
  WHERE ip_hash = target_ip_hash
    AND created_at >= (now() - interval '1 hour');

  IF recent_count >= 5 THEN
    RETURN false;
  END IF;

  INSERT INTO public.feedback_rate_limits (ip_hash)
  VALUES (target_ip_hash);

  RETURN true;
END;
$$;

REVOKE ALL ON FUNCTION public.check_feedback_rate_limit(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.check_feedback_rate_limit(text) TO service_role;
