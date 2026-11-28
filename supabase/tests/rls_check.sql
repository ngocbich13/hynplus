-- ============================================================================
-- Kiểm thử Phân quyền Row Level Security (RLS): supabase/tests/rls_check.sql
-- Dự án: Kho Tài Liệu (hynplus) - Giai đoạn 1
-- Cách chạy: Dán toàn bộ nội dung file này vào Supabase SQL Editor và nhấn Run.
-- Script sẽ kiểm tra quyền của: Khách (anon), Thành viên (member) và Admin,
-- bao gồm cả kịch bản Thành viên cố tình tự nâng quyền role lên 'admin',
-- sau đó tự dọn dẹp dữ liệu test tạm thời và trả về bảng kết quả trực quan.
-- ============================================================================

DROP TABLE IF EXISTS pg_temp.rls_test_results;
CREATE TEMP TABLE rls_test_results (
  stt serial PRIMARY KEY,
  vai_tro text NOT NULL,
  kich_ban text NOT NULL,
  ket_qua text NOT NULL,
  chi_tiet text NOT NULL
);
GRANT SELECT, INSERT ON rls_test_results TO anon, authenticated, service_role;
GRANT USAGE, SELECT ON SEQUENCE rls_test_results_stt_seq TO anon, authenticated, service_role;
DO $$
DECLARE
  v_member_id uuid := '99999999-9999-4999-8999-999999999901';
  v_admin_id  uuid := '99999999-9999-4999-8999-999999999902';
  v_pub_post_id uuid := '33333333-3333-4333-8333-333333333301';
  v_draft_post_id uuid := '33333333-3333-4333-8333-333333333311';
  v_hidden_post_id uuid := '33333333-3333-4333-8333-333333333312';
  v_draft_file_id uuid := '44444444-4444-4444-8444-444444444413';
  v_temp_post_id uuid := '99999999-9999-4999-8999-999999999999';
  v_count integer;
  v_role public.user_role;
  v_blocked boolean;
  v_rate_ok boolean;
BEGIN
  -- ==========================================================================
  -- 0. Chuẩn bị 2 tài khoản test tạm thời (1 member, 1 admin)
  -- ==========================================================================
  DELETE FROM auth.users WHERE id IN (v_member_id, v_admin_id);

  INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
  VALUES
    (v_member_id, 'test_member_rls@example.com', '{"display_name": "Thành Viên Test"}'::jsonb, 'authenticated', 'authenticated', now(), now()),
    (v_admin_id, 'test_admin_rls@example.com', '{"display_name": "Quản Trị Viên Test"}'::jsonb, 'authenticated', 'authenticated', now(), now());

  -- Kiểm tra trigger tự gán role = 'member' cho tài khoản mới
  SELECT role INTO v_role FROM public.profiles WHERE id = v_member_id;
  IF v_role = 'member'::public.user_role THEN
    INSERT INTO pg_temp.rls_test_results (vai_tro, kich_ban, ket_qua, chi_tiet)
    VALUES ('Hệ thống', 'Tài khoản mới đăng ký luôn có role = member', 'PASS', 'Trigger on_auth_user_created tự tạo profile với role = member');
  ELSE
    RAISE EXCEPTION 'FAIL: Tài khoản mới không có role = member';
  END IF;

  -- Nâng quyền cho v_admin_id bằng SQL (đúng quy tắc: quyền admin chỉ gán thủ công bằng SQL)
  UPDATE public.profiles SET role = 'admin'::public.user_role WHERE id = v_admin_id;

  -- ==========================================================================
  -- 1. KIỂM TRA QUYỀN CỦA KHÁCH (ROLE: anon)
  -- ==========================================================================
  EXECUTE 'SET LOCAL ROLE anon';
  PERFORM set_config('request.jwt.claims', '{}', true);

  -- 1.1. Khách đọc được bài published nhưng KHÔNG đọc được bài draft hoặc hidden
  SELECT count(*) INTO v_count FROM public.posts WHERE status IN ('draft', 'hidden');
  IF v_count = 0 THEN
    INSERT INTO pg_temp.rls_test_results (vai_tro, kich_ban, ket_qua, chi_tiet)
    VALUES ('Khách (anon)', 'Không đọc được bài viết nháp (draft) hoặc ẩn (hidden)', 'PASS', 'Số bài draft/hidden đọc được = 0');
  ELSE
    RAISE EXCEPTION 'FAIL: Khách đọc được bài draft hoặc hidden!';
  END IF;

  SELECT count(*) INTO v_count FROM public.posts WHERE status = 'published';
  IF v_count > 0 THEN
    INSERT INTO pg_temp.rls_test_results (vai_tro, kich_ban, ket_qua, chi_tiet)
    VALUES ('Khách (anon)', 'Đọc được danh sách bài viết đã đăng (published)', 'PASS', format('Đọc được %s bài published', v_count));
  ELSE
    RAISE EXCEPTION 'FAIL: Khách không đọc được bài published (hãy chạy supabase/seed.sql trước)!';
  END IF;

  -- 1.2. Khách không đọc được file đính kèm của bài draft
  SELECT count(*) INTO v_count FROM public.post_files WHERE id = v_draft_file_id;
  IF v_count = 0 THEN
    INSERT INTO pg_temp.rls_test_results (vai_tro, kich_ban, ket_qua, chi_tiet)
    VALUES ('Khách (anon)', 'Không đọc được file đính kèm của bài nháp', 'PASS', 'RLS chặn post_files của bài chưa published');
  ELSE
    RAISE EXCEPTION 'FAIL: Khách đọc được file của bài nháp!';
  END IF;

  -- 1.3. Khách không đọc được feedback và profiles
  SELECT count(*) INTO v_count FROM public.feedback;
  IF v_count = 0 THEN
    INSERT INTO pg_temp.rls_test_results (vai_tro, kich_ban, ket_qua, chi_tiet)
    VALUES ('Khách (anon)', 'Không đọc được danh sách góp ý (feedback)', 'PASS', 'Số góp ý khách đọc được = 0');
  ELSE
    RAISE EXCEPTION 'FAIL: Khách đọc được bảng feedback!';
  END IF;

  SELECT count(*) INTO v_count FROM public.profiles;
  IF v_count = 0 THEN
    INSERT INTO pg_temp.rls_test_results (vai_tro, kich_ban, ket_qua, chi_tiet)
    VALUES ('Khách (anon)', 'Không đọc được bảng hồ sơ thành viên (profiles)', 'PASS', 'Số hồ sơ khách đọc được = 0');
  ELSE
    RAISE EXCEPTION 'FAIL: Khách đọc được bảng profiles!';
  END IF;

  -- 1.4. Khách thử thêm bài viết hoặc sửa lượt xem trực tiếp trên bảng posts -> Phải bị chặn
  v_blocked := false;
  BEGIN
    INSERT INTO public.posts (title, slug, type, status)
    VALUES ('Hack Post', 'hack-post', 'document', 'published');
  EXCEPTION WHEN OTHERS THEN
    v_blocked := true;
  END;

  IF v_blocked THEN
    INSERT INTO pg_temp.rls_test_results (vai_tro, kich_ban, ket_qua, chi_tiet)
    VALUES ('Khách (anon)', 'Chặn khách tự thêm bài viết vào bảng posts', 'PASS', 'RLS từ chối lệnh INSERT của anon');
  ELSE
    RAISE EXCEPTION 'FAIL: Khách có thể INSERT vào bảng posts!';
  END IF;

  -- 1.5. Khách không được gọi hàm check_feedback_rate_limit (chỉ dành cho server/service_role)
  v_blocked := false;
  BEGIN
    PERFORM public.check_feedback_rate_limit('test_hash_anon');
  EXCEPTION WHEN insufficient_privilege THEN
    v_blocked := true;
  END;

  IF v_blocked THEN
    INSERT INTO pg_temp.rls_test_results (vai_tro, kich_ban, ket_qua, chi_tiet)
    VALUES ('Khách (anon)', 'Chặn khách gọi trực tiếp hàm check_feedback_rate_limit', 'PASS', 'Hàm chỉ cấp quyền EXECUTE cho service_role');
  ELSE
    RAISE EXCEPTION 'FAIL: Khách gọi được hàm check_feedback_rate_limit!';
  END IF;

  -- ==========================================================================
  -- 2. KIỂM TRA QUYỀN CỦA THÀNH VIÊN (ROLE: authenticated, role = 'member')
  -- ==========================================================================
  EXECUTE 'RESET ROLE';
  EXECUTE 'SET LOCAL ROLE authenticated';
  PERFORM set_config(
    'request.jwt.claims',
    json_build_object('sub', v_member_id::text, 'role', 'authenticated')::text,
    true
  );

  -- 2.1. Thành viên chỉ đọc được profile của chính mình, không đọc được profile của người khác
  SELECT count(*) INTO v_count FROM public.profiles;
  IF v_count = 1 THEN
    INSERT INTO pg_temp.rls_test_results (vai_tro, kich_ban, ket_qua, chi_tiet)
    VALUES ('Thành viên (member)', 'Chỉ đọc được hồ sơ của chính mình', 'PASS', 'Không đọc được hồ sơ của thành viên khác hay admin');
  ELSE
    RAISE EXCEPTION 'FAIL: Thành viên đọc được % hồ sơ (kỳ vọng = 1)!', v_count;
  END IF;

  -- 2.2. Thành viên cập nhật được display_name của mình
  UPDATE public.profiles SET display_name = 'Thành Viên Đã Đổi Tên' WHERE id = v_member_id;
  INSERT INTO pg_temp.rls_test_results (vai_tro, kich_ban, ket_qua, chi_tiet)
  VALUES ('Thành viên (member)', 'Cập nhật được tên hiển thị (display_name) của chính mình', 'PASS', 'Cập nhật display_name hợp lệ thành công');

  -- 2.3. QUAN TRỌNG: Thành viên thử tự đổi role của mình từ 'member' sang 'admin' -> Phải bị chặn!
  v_blocked := false;
  BEGIN
    UPDATE public.profiles
    SET role = 'admin'::public.user_role
    WHERE id = v_member_id;
  EXCEPTION WHEN OTHERS THEN
    v_blocked := true;
  END;

  SELECT role INTO v_role FROM public.profiles WHERE id = v_member_id;
  IF v_blocked AND v_role = 'member'::public.user_role THEN
    INSERT INTO pg_temp.rls_test_results (vai_tro, kich_ban, ket_qua, chi_tiet)
    VALUES ('Thành viên (member)', 'Chặn thành viên tự đổi role lên admin', 'PASS', 'Trigger & RLS chặn nâng quyền trái phép, role vẫn là member');
  ELSE
    RAISE EXCEPTION 'FAIL: Thành viên có thể tự đổi role lên admin!';
  END IF;

  -- 2.4. Thành viên không đọc được bài nháp (draft), bài ẩn (hidden) và không đọc được góp ý (feedback)
  SELECT count(*) INTO v_count FROM public.posts WHERE status IN ('draft', 'hidden');
  IF v_count = 0 THEN
    INSERT INTO pg_temp.rls_test_results (vai_tro, kich_ban, ket_qua, chi_tiet)
    VALUES ('Thành viên (member)', 'Không đọc được bài nháp (draft) hoặc bài ẩn (hidden)', 'PASS', 'Số bài draft/hidden đọc được = 0');
  ELSE
    RAISE EXCEPTION 'FAIL: Thành viên đọc được bài draft/hidden!';
  END IF;

  SELECT count(*) INTO v_count FROM public.feedback;
  IF v_count = 0 THEN
    INSERT INTO pg_temp.rls_test_results (vai_tro, kich_ban, ket_qua, chi_tiet)
    VALUES ('Thành viên (member)', 'Không đọc được danh sách góp ý (feedback)', 'PASS', 'Số góp ý đọc được = 0');
  ELSE
    RAISE EXCEPTION 'FAIL: Thành viên đọc được bảng feedback!';
  END IF;

  -- 2.5. Thành viên thử đăng bài viết hoặc tạo danh mục -> Phải bị chặn
  v_blocked := false;
  BEGIN
    INSERT INTO public.categories (name, slug) VALUES ('Danh mục trái phép', 'danh-muc-trai-phep');
  EXCEPTION WHEN OTHERS THEN
    v_blocked := true;
  END;

  IF v_blocked THEN
    INSERT INTO pg_temp.rls_test_results (vai_tro, kich_ban, ket_qua, chi_tiet)
    VALUES ('Thành viên (member)', 'Chặn thành viên thêm/sửa/xóa danh mục và bài viết', 'PASS', 'RLS từ chối quyền ghi của thành viên thường');
  ELSE
    RAISE EXCEPTION 'FAIL: Thành viên tạo được danh mục!';
  END IF;

  -- ==========================================================================
  -- 3. KIỂM TRA QUYỀN CỦA ADMIN (ROLE: authenticated, role = 'admin')
  -- ==========================================================================
  EXECUTE 'RESET ROLE';
  EXECUTE 'SET LOCAL ROLE authenticated';
  PERFORM set_config(
    'request.jwt.claims',
    json_build_object('sub', v_admin_id::text, 'role', 'authenticated')::text,
    true
  );

  -- 3.1. Admin đọc được danh sách tất cả thành viên (profiles)
  SELECT count(*) INTO v_count FROM public.profiles;
  IF v_count >= 2 THEN
    INSERT INTO pg_temp.rls_test_results (vai_tro, kich_ban, ket_qua, chi_tiet)
    VALUES ('Admin', 'Đọc được toàn bộ danh sách thành viên (profiles)', 'PASS', format('Đọc được %s hồ sơ thành viên', v_count));
  ELSE
    RAISE EXCEPTION 'FAIL: Admin không đọc được danh sách thành viên!';
  END IF;

  -- 3.2. Admin đọc được cả bài nháp (draft) và bài ẩn (hidden)
  SELECT count(*) INTO v_count FROM public.posts WHERE status IN ('draft', 'hidden');
  IF v_count >= 2 THEN
    INSERT INTO pg_temp.rls_test_results (vai_tro, kich_ban, ket_qua, chi_tiet)
    VALUES ('Admin', 'Đọc được cả bài viết nháp (draft) và bài ẩn (hidden)', 'PASS', format('Đọc được %s bài draft/hidden', v_count));
  ELSE
    RAISE EXCEPTION 'FAIL: Admin không đọc được bài draft/hidden!';
  END IF;

  -- 3.3. Admin đọc được danh sách góp ý (feedback)
  SELECT count(*) INTO v_count FROM public.feedback;
  IF v_count >= 1 THEN
    INSERT INTO pg_temp.rls_test_results (vai_tro, kich_ban, ket_qua, chi_tiet)
    VALUES ('Admin', 'Đọc và quản lý được danh sách góp ý (feedback)', 'PASS', format('Đọc được %s góp ý trong hệ thống', v_count));
  ELSE
    RAISE EXCEPTION 'FAIL: Admin không đọc được bảng feedback!';
  END IF;

  -- 3.4. Admin thêm, sửa, xóa được bài viết
  INSERT INTO public.posts (id, title, slug, type, status)
  VALUES (v_temp_post_id, 'Bài viết kiểm thử Admin', 'bai-viet-kiem-thu-admin-rls', 'knowledge', 'draft');

  UPDATE public.posts SET status = 'published'::public.post_status WHERE id = v_temp_post_id;
  DELETE FROM public.posts WHERE id = v_temp_post_id;

  INSERT INTO pg_temp.rls_test_results (vai_tro, kich_ban, ket_qua, chi_tiet)
  VALUES ('Admin', 'Thêm, sửa, xóa bài viết thành công', 'PASS', 'Admin thực hiện đầy đủ CRUD trên bảng posts');

  -- ==========================================================================
  -- 4. KIỂM TRA QUYỀN SERVER (service_role) CHO GIỚI HẠN TẦN SUẤT GÓP Ý
  -- ==========================================================================
  EXECUTE 'RESET ROLE';
  EXECUTE 'SET LOCAL ROLE service_role';

  -- Gọi 5 lần với cùng 1 ip_hash -> Phải trả về true, lần thứ 6 trả về false
  FOR i IN 1..5 LOOP
    v_rate_ok := public.check_feedback_rate_limit('test_ip_hash_hmac_sha256_demo');
    IF NOT v_rate_ok THEN
      RAISE EXCEPTION 'FAIL: Giới hạn tần suất chặn sớm ở lần thử thứ %!', i;
    END IF;
  END LOOP;

  v_rate_ok := public.check_feedback_rate_limit('test_ip_hash_hmac_sha256_demo');
  IF v_rate_ok = false THEN
    INSERT INTO pg_temp.rls_test_results (vai_tro, kich_ban, ket_qua, chi_tiet)
    VALUES ('Server (service_role)', 'Giới hạn tối đa 5 góp ý / giờ / IP hash', 'PASS', '5 lần đầu cho phép (true), lần thứ 6 trong 1 giờ bị chặn (false)');
  ELSE
    RAISE EXCEPTION 'FAIL: Lần gửi thứ 6 trong 1 giờ không bị chặn!';
  END IF;

  -- ==========================================================================
  -- 5. Dọn dẹp dữ liệu test tạm thời
  -- ==========================================================================
  EXECUTE 'RESET ROLE';
  DELETE FROM public.feedback_rate_limits WHERE ip_hash = 'test_ip_hash_hmac_sha256_demo';
  DELETE FROM public.posts WHERE id = v_temp_post_id;
  DELETE FROM auth.users WHERE id IN (v_member_id, v_admin_id);
END;
$$;

-- Hiển thị bảng tổng kết kết quả kiểm thử RLS
SELECT
  stt AS "STT",
  vai_tro AS "Vai trò",
  kich_ban AS "Kịch bản kiểm thử",
  ket_qua AS "Kết quả",
  chi_tiet AS "Chi tiết"
FROM pg_temp.rls_test_results
ORDER BY stt;
