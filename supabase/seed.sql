-- ============================================================================
-- Seed Data: Dữ liệu mẫu cho Kho Tài Liệu (hynplus) - Giai đoạn 1
-- Lưu ý: File này nằm tại supabase/seed.sql (không nằm trong migrations)
-- Có thể chạy lại nhiều lần (Idempotent) trong Supabase SQL Editor
-- ============================================================================

BEGIN;

-- 1. Danh mục mẫu (5 danh mục cha & 3 danh mục con)
INSERT INTO public.categories (id, name, slug, parent_id, sort_order)
VALUES
  ('11111111-1111-4111-8111-111111111101', 'Công nghệ thông tin', 'cong-nghe-thong-tin', NULL, 1),
  ('11111111-1111-4111-8111-111111111102', 'Ngoại ngữ', 'ngoai-ngu', NULL, 2),
  ('11111111-1111-4111-8111-111111111103', 'Kinh tế & Kỹ năng', 'kinh-te-ky-nang', NULL, 3),
  ('11111111-1111-4111-8111-111111111104', 'Tài liệu đại học', 'tai-lieu-dai-hoc', NULL, 4),
  ('11111111-1111-4111-8111-111111111105', 'Kiến thức tổng hợp', 'kien-thuc-tong-hop', NULL, 5),
  -- Danh mục con (tham chiếu parent_id tới 3 danh mục cha ở trên)
  ('11111111-1111-4111-8111-111111111201', 'Lập trình Web & AI', 'lap-trinh-web-ai', '11111111-1111-4111-8111-111111111101', 1),
  ('11111111-1111-4111-8111-111111111202', 'Tiếng Anh IELTS & TOEIC', 'tieng-anh-ielts-toeic', '11111111-1111-4111-8111-111111111102', 1),
  ('11111111-1111-4111-8111-111111111203', 'Kỹ năng mềm & Quản trị', 'ky-nang-mem-quan-tri', '11111111-1111-4111-8111-111111111103', 1)
ON CONFLICT (slug) DO UPDATE
SET
  id = EXCLUDED.id,
  name = EXCLUDED.name,
  parent_id = EXCLUDED.parent_id,
  sort_order = EXCLUDED.sort_order;

-- 2. Thẻ (Tags) mẫu (6 thẻ)
INSERT INTO public.tags (id, name, slug)
VALUES
  ('22222222-2222-4222-8222-222222222201', 'Ebook PDF', 'ebook-pdf'),
  ('22222222-2222-4222-8222-222222222202', 'Tài liệu Word', 'tai-lieu-word'),
  ('22222222-2222-4222-8222-222222222203', 'Khóa học Video', 'khoa-hoc-video'),
  ('22222222-2222-4222-8222-222222222204', 'Tự học', 'tu-hoc'),
  ('22222222-2222-4222-8222-222222222205', 'Cơ bản', 'co-ban'),
  ('22222222-2222-4222-8222-222222222206', 'Nâng cao', 'nang-cao')
ON CONFLICT (slug) DO UPDATE
SET
  id = EXCLUDED.id,
  name = EXCLUDED.name;

-- 3. Bài viết mẫu (10 bài published, 1 bài draft, 1 bài hidden)
INSERT INTO public.posts (
  id, title, slug, type, status, category_id, author_name, cover_url, excerpt, content, view_count, published_at
)
VALUES
  (
    '33333333-3333-4333-8333-333333333301',
    'Sổ tay Lập trình Next.js và TypeScript Thực chiến',
    'so-tay-lap-trinh-nextjs-va-typescript-thuc-chien',
    'document',
    'published',
    '11111111-1111-4111-8111-111111111201',
    'Nguyễn Minh Quân',
    'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=800&q=80',
    'Tài liệu hướng dẫn xây dựng ứng dụng web hiện đại với Next.js App Router, TypeScript và Tailwind CSS từ cơ bản đến nâng cao.',
    '<p>Bộ tài liệu tổng hợp đầy đủ kiến thức thực tế về <strong>Next.js App Router</strong>, Server Components, tối ưu hiệu năng và bảo mật.</p>',
    1250,
    now() - interval '10 days'
  ),
  (
    '33333333-3333-4333-8333-333333333302',
    'Trọn bộ Từ vựng và Ngữ pháp IELTS 7.0+ Tự học tại nhà',
    'tron-bo-tu-vung-va-ngu-phap-ielts-7-0-tu-hoc-tai-nha',
    'document',
    'published',
    '11111111-1111-4111-8111-111111111202',
    'Lê Thu Hà',
    'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=800&q=80',
    'Tổng hợp 30 chủ đề từ vựng học thuật và cấu trúc ngữ pháp ăn điểm trong kỳ thi IELTS Reading và Writing.',
    '<p>Tài liệu được biên soạn rõ ràng theo từng chủ đề, kèm ví dụ thực tế và bài tập vận dụng có đáp án chi tiết.</p>',
    2840,
    now() - interval '9 days'
  ),
  (
    '33333333-3333-4333-8333-333333333303',
    'Khóa học Thiết kế Cơ sở dữ liệu PostgreSQL và Bảo mật RLS',
    'khoa-hoc-thiet-ke-co-so-du-lieu-postgresql-va-bao-mat-rls',
    'course',
    'published',
    '11111111-1111-4111-8111-111111111101',
    'Trần Quốc Bảo',
    'https://images.unsplash.com/photo-1544383835-bda2bc66a55d?auto=format&fit=crop&w=800&q=80',
    'Khóa học hướng dẫn thiết kế bảng, tối ưu truy vấn, đánh chỉ mục và phân quyền Row Level Security trên PostgreSQL/Supabase.',
    '<p>Khóa học bao gồm slide bài giảng, mã nguồn SQL mẫu và bài tập thực hành phân quyền chi tiết.</p>',
    980,
    now() - interval '8 days'
  ),
  (
    '33333333-3333-4333-8333-333333333304',
    'Kỹ năng Quản lý Thời gian và Làm việc Sâu (Deep Work)',
    'ky-nang-quan-ly-thoi-gian-va-lam-viec-sau-deep-work',
    'knowledge',
    'published',
    '11111111-1111-4111-8111-111111111203',
    'Phạm Hoàng Nam',
    'https://images.unsplash.com/photo-1484480974693-6ca0a78fb36b?auto=format&fit=crop&w=800&q=80',
    'Phương pháp rèn luyện sự tập trung cao độ, lập kế hoạch tuần và loại bỏ xao nhãng trong môi trường số.',
    '<p>Bài viết kèm biểu mẫu lập kế hoạch tuần dạng PDF và Word để bạn tải về áp dụng ngay.</p>',
    1640,
    now() - interval '7 days'
  ),
  (
    '33333333-3333-4333-8333-333333333305',
    'Giáo trình Toán Cao cấp và Đại số Tuyến tính cho Sinh viên IT',
    'giao-trinh-toan-cao-cap-va-dai-so-tuyen-tinh-cho-sinh-vien-it',
    'document',
    'published',
    '11111111-1111-4111-8111-111111111104',
    'PGS.TS Đỗ Văn Hùng',
    'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?auto=format&fit=crop&w=800&q=80',
    'Tài liệu ôn tập lý thuyết ma trận, hệ phương trình tuyến tính, không gian vector và ứng dụng trong Khoa học dữ liệu.',
    '<p>Bao gồm lý thuyết tóm tắt, 200 bài tập tự luyện và đề thi mẫu các năm gần đây.</p>',
    750,
    now() - interval '6 days'
  ),
  (
    '33333333-3333-4333-8333-333333333306',
    'Khóa học Luyện nghe TOEIC Listening từ 400 lên 800+',
    'khoa-hoc-luyen-nghe-toeic-listening-tu-400-len-800',
    'course',
    'published',
    '11111111-1111-4111-8111-111111111202',
    'Vũ Ngọc Ánh',
    'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=800&q=80',
    'Lộ trình 30 ngày luyện phản xạ nghe tiếng Anh giao tiếp và giải đề TOEIC Part 1, 2, 3, 4 hiệu quả.',
    '<p>Đầy đủ file âm thanh MP3, transcript song ngữ và sổ tay bẫy thường gặp trong đề thi TOEIC.</p>',
    2100,
    now() - interval '5 days'
  ),
  (
    '33333333-3333-4333-8333-333333333307',
    'Cẩm nang Tư duy Tài chính Cá nhân cho Người mới bắt đầu',
    'cam-nang-tu-duy-tai-chinh-ca-nhan-cho-nguoi-moi-bat-dau',
    'document',
    'published',
    '11111111-1111-4111-8111-111111111103',
    'Đặng Minh Tâm',
    'https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=800&q=80',
    'Hướng dẫn quản lý chi tiêu theo quy tắc 50/30/20, xây dựng quỹ dự phòng khẩn cấp và lập kế hoạch tiết kiệm dài hạn.',
    '<p>Đi kèm file bảng tính theo dõi thu chi cá nhân hàng tháng rất dễ sử dụng.</p>',
    1430,
    now() - interval '4 days'
  ),
  (
    '33333333-3333-4333-8333-333333333308',
    'Tổng hợp Kiến thức Cấu trúc Dữ liệu và Giải thuật (C++ / Python)',
    'tong-hop-kien-thuc-cau-truc-du-lieu-va-giai-thuat',
    'document',
    'published',
    '11111111-1111-4111-8111-111111111201',
    'Hoàng Gia Huy',
    'https://images.unsplash.com/photo-1515879218367-8466d910aaa4?auto=format&fit=crop&w=800&q=80',
    'Hệ thống hóa các cấu trúc dữ liệu mảng, danh sách liên kết, cây nhị phân, đồ thị và thuật toán quy hoạch động.',
    '<p>Tài liệu trình bày trực quan bằng sơ đồ minh họa từng bước chạy thuật toán và độ phức tạp.</p>',
    3150,
    now() - interval '3 days'
  ),
  (
    '33333333-3333-4333-8333-333333333309',
    'Phương pháp Ghi chú Cornell và Sơ đồ Tư duy trong Học tập',
    'phuong-phap-ghi-chu-cornell-va-so-do-tu-duy-trong-hoc-tap',
    'knowledge',
    'published',
    '11111111-1111-4111-8111-111111111105',
    'Ngô Thanh Thảo',
    'https://images.unsplash.com/photo-1517842645767-c639042777db?auto=format&fit=crop&w=800&q=80',
    'Cách ghi chép thông minh giúp ghi nhớ lâu gấp 3 lần khi đọc sách chuyên ngành và nghe giảng trên lớp.',
    '<p>Cung cấp mẫu giấy Cornell PDF in sẵn khổ A4 và A5 cho sinh viên và người tự học.</p>',
    890,
    now() - interval '2 days'
  ),
  (
    '33333333-3333-4333-8333-333333333310',
    'Khóa học Nhập môn Trí tuệ Nhân tạo và Prompt Engineering',
    'khoa-hoc-nhap-mon-tri-tue-nhan-tao-va-prompt-engineering',
    'course',
    'published',
    '11111111-1111-4111-8111-111111111201',
    'Bùi Tuấn Kiệt',
    'https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&w=800&q=80',
    'Hiểu nguyên lý hoạt động của mô hình ngôn ngữ lớn (LLM) và cách viết câu lệnh tối ưu cho học tập, nghiên cứu, lập trình.',
    '<p>Bộ tài liệu và video hướng dẫn hơn 100 mẫu prompt thực tế cho nhiều lĩnh vực.</p>',
    2560,
    now() - interval '1 day'
  ),
  -- Bài viết Nháp (Draft) - Chỉ Admin mới đọc được
  (
    '33333333-3333-4333-8333-333333333311',
    '[Bản nháp] Tài liệu Nội bộ Đang Biên soạn Chưa Công khai',
    'ban-nhap-tai-lieu-noi-bo-dang-bien-soan',
    'document',
    'draft',
    '11111111-1111-4111-8111-111111111101',
    'Admin',
    NULL,
    'Bài viết đang ở trạng thái nháp để kiểm tra RLS (khách và thành viên không được thấy bài này).',
    '<p>Nội dung bản nháp chỉ dành cho Admin.</p>',
    0,
    NULL
  ),
  -- Bài viết Ẩn (Hidden) - Chỉ Admin mới đọc được
  (
    '33333333-3333-4333-8333-333333333312',
    '[Tạm ẩn] Khóa học Đang Cập nhật Lại Link Tải',
    'tam-an-khoa-hoc-dang-cap-nhat-lai-link-tai',
    'course',
    'hidden',
    '11111111-1111-4111-8111-111111111102',
    'Admin',
    NULL,
    'Bài viết đang ở trạng thái ẩn để kiểm tra RLS.',
    '<p>Nội dung tạm ẩn chỉ dành cho Admin.</p>',
    15,
    now() - interval '20 days'
  )
ON CONFLICT (slug) DO UPDATE
SET
  id = EXCLUDED.id,
  title = EXCLUDED.title,
  type = EXCLUDED.type,
  status = EXCLUDED.status,
  category_id = EXCLUDED.category_id,
  author_name = EXCLUDED.author_name,
  cover_url = EXCLUDED.cover_url,
  excerpt = EXCLUDED.excerpt,
  content = EXCLUDED.content,
  view_count = EXCLUDED.view_count,
  published_at = EXCLUDED.published_at;

-- 4. Link tải mẫu (post_files - 13 bản ghi, mọi post_id đều khớp chính xác với bảng posts ở trên)
INSERT INTO public.post_files (id, post_id, label, url, sort_order, download_count)
VALUES
  ('44444444-4444-4444-8444-444444444401', '33333333-3333-4333-8333-333333333301', 'Tải Ebook PDF (Google Drive)', 'https://drive.google.com/file/d/example-nextjs-pdf/view', 1, 420),
  ('44444444-4444-4444-8444-444444444402', '33333333-3333-4333-8333-333333333301', 'Tải Source Code Mẫu', 'https://drive.google.com/file/d/example-nextjs-code/view', 2, 315),
  ('44444444-4444-4444-8444-444444444403', '33333333-3333-4333-8333-333333333302', 'Tải Ebook IELTS PDF', 'https://drive.google.com/file/d/example-ielts-pdf/view', 1, 950),
  ('44444444-4444-4444-8444-444444444404', '33333333-3333-4333-8333-333333333302', 'Tải Bản Word Bài tập', 'https://drive.google.com/file/d/example-ielts-docx/view', 2, 610),
  ('44444444-4444-4444-8444-444444444405', '33333333-3333-4333-8333-333333333303', 'Tải Slide & Script SQL', 'https://drive.google.com/file/d/example-postgres-sql/view', 1, 290),
  ('44444444-4444-4444-8444-444444444406', '33333333-3333-4333-8333-333333333304', 'Tải Mẫu Kế hoạch Tuần (Word)', 'https://drive.google.com/file/d/example-deepwork-doc/view', 1, 510),
  ('44444444-4444-4444-8444-444444444407', '33333333-3333-4333-8333-333333333305', 'Tải Giáo trình PDF', 'https://drive.google.com/file/d/example-math-pdf/view', 1, 240),
  ('44444444-4444-4444-8444-444444444408', '33333333-3333-4333-8333-333333333306', 'Tải Audio & Transcript TOEIC', 'https://drive.google.com/file/d/example-toeic-zip/view', 1, 780),
  ('44444444-4444-4444-8444-444444444409', '33333333-3333-4333-8333-333333333307', 'Tải Ebook & File Excel Thu Chi', 'https://drive.google.com/file/d/example-finance-pdf/view', 1, 490),
  ('44444444-4444-4444-8444-444444444410', '33333333-3333-4333-8333-333333333308', 'Tải Sách Giải thuật PDF', 'https://drive.google.com/file/d/example-dsa-pdf/view', 1, 1120),
  ('44444444-4444-4444-8444-444444444411', '33333333-3333-4333-8333-333333333309', 'Tải Mẫu Giấy Cornell A4/A5', 'https://drive.google.com/file/d/example-cornell-pdf/view', 1, 305),
  ('44444444-4444-4444-8444-444444444412', '33333333-3333-4333-8333-333333333310', 'Tải Bộ 100+ Prompt Mẫu PDF', 'https://drive.google.com/file/d/example-prompt-pdf/view', 1, 875),
  -- File đính kèm của bài nháp (để kiểm tra RLS chặn khách đọc file của bài nháp)
  ('44444444-4444-4444-8444-444444444413', '33333333-3333-4333-8333-333333333311', 'File Nội Bộ Của Bản Nháp', 'https://drive.google.com/file/d/draft-secret-file/view', 1, 0)
ON CONFLICT (id) DO UPDATE
SET
  post_id = EXCLUDED.post_id,
  label = EXCLUDED.label,
  url = EXCLUDED.url,
  sort_order = EXCLUDED.sort_order,
  download_count = EXCLUDED.download_count;

-- 5. Liên kết bài viết - thẻ (post_tags)
INSERT INTO public.post_tags (post_id, tag_id)
VALUES
  ('33333333-3333-4333-8333-333333333301', '22222222-2222-4222-8222-222222222201'),
  ('33333333-3333-4333-8333-333333333301', '22222222-2222-4222-8222-222222222206'),
  ('33333333-3333-4333-8333-333333333302', '22222222-2222-4222-8222-222222222201'),
  ('33333333-3333-4333-8333-333333333302', '22222222-2222-4222-8222-222222222202'),
  ('33333333-3333-4333-8333-333333333302', '22222222-2222-4222-8222-222222222204'),
  ('33333333-3333-4333-8333-333333333303', '22222222-2222-4222-8222-222222222203'),
  ('33333333-3333-4333-8333-333333333303', '22222222-2222-4222-8222-222222222206'),
  ('33333333-3333-4333-8333-333333333304', '22222222-2222-4222-8222-222222222202'),
  ('33333333-3333-4333-8333-333333333304', '22222222-2222-4222-8222-222222222204'),
  ('33333333-3333-4333-8333-333333333305', '22222222-2222-4222-8222-222222222201'),
  ('33333333-3333-4333-8333-333333333305', '22222222-2222-4222-8222-222222222205'),
  ('33333333-3333-4333-8333-333333333306', '22222222-2222-4222-8222-222222222203'),
  ('33333333-3333-4333-8333-333333333307', '22222222-2222-4222-8222-222222222201'),
  ('33333333-3333-4333-8333-333333333307', '22222222-2222-4222-8222-222222222205'),
  ('33333333-3333-4333-8333-333333333308', '22222222-2222-4222-8222-222222222201'),
  ('33333333-3333-4333-8333-333333333309', '22222222-2222-4222-8222-222222222204'),
  ('33333333-3333-4333-8333-333333333310', '22222222-2222-4222-8222-222222222203'),
  ('33333333-3333-4333-8333-333333333311', '22222222-2222-4222-8222-222222222201')
ON CONFLICT (post_id, tag_id) DO NOTHING;

-- 6. Góp ý mẫu (feedback - chỉ Admin mới đọc được)
INSERT INTO public.feedback (id, kind, message, email, status)
VALUES
  (
    '55555555-5555-4555-8555-555555555501',
    'suggestion',
    'Cảm ơn admin đã chia sẻ nhiều tài liệu chất lượng! Mong web có thêm mục tài liệu ôn thi chứng chỉ AWS.',
    'bandoc@example.com',
    'new'
  ),
  (
    '55555555-5555-4555-8555-555555555502',
    'request',
    'Nhờ admin cập nhật thêm giáo trình Xác suất thống kê bản mới nhất ạ.',
    NULL,
    'read'
  )
ON CONFLICT (id) DO UPDATE
SET
  kind = EXCLUDED.kind,
  message = EXCLUDED.message,
  email = EXCLUDED.email,
  status = EXCLUDED.status;

-- 7. Kiểm tra toàn vẹn dữ liệu mẫu sau khi seed (đảm bảo không có bản ghi nào bị bỏ qua)
DO $$
DECLARE
  v_cat_count integer;
  v_tag_count integer;
  v_post_count integer;
  v_file_count integer;
  v_post_tag_count integer;
  v_feedback_count integer;
BEGIN
  SELECT count(*) INTO v_cat_count
  FROM public.categories
  WHERE id IN (
    '11111111-1111-4111-8111-111111111101',
    '11111111-1111-4111-8111-111111111102',
    '11111111-1111-4111-8111-111111111103',
    '11111111-1111-4111-8111-111111111104',
    '11111111-1111-4111-8111-111111111105',
    '11111111-1111-4111-8111-111111111201',
    '11111111-1111-4111-8111-111111111202',
    '11111111-1111-4111-8111-111111111203'
  );
  IF v_cat_count <> 8 THEN
    RAISE EXCEPTION 'Seed categories không đủ 8 danh mục (hiện có: %)', v_cat_count;
  END IF;

  SELECT count(*) INTO v_tag_count
  FROM public.tags
  WHERE id IN (
    '22222222-2222-4222-8222-222222222201',
    '22222222-2222-4222-8222-222222222202',
    '22222222-2222-4222-8222-222222222203',
    '22222222-2222-4222-8222-222222222204',
    '22222222-2222-4222-8222-222222222205',
    '22222222-2222-4222-8222-222222222206'
  );
  IF v_tag_count <> 6 THEN
    RAISE EXCEPTION 'Seed tags không đủ 6 thẻ (hiện có: %)', v_tag_count;
  END IF;

  SELECT count(*) INTO v_post_count
  FROM public.posts
  WHERE id IN (
    '33333333-3333-4333-8333-333333333301',
    '33333333-3333-4333-8333-333333333302',
    '33333333-3333-4333-8333-333333333303',
    '33333333-3333-4333-8333-333333333304',
    '33333333-3333-4333-8333-333333333305',
    '33333333-3333-4333-8333-333333333306',
    '33333333-3333-4333-8333-333333333307',
    '33333333-3333-4333-8333-333333333308',
    '33333333-3333-4333-8333-333333333309',
    '33333333-3333-4333-8333-333333333310',
    '33333333-3333-4333-8333-333333333311',
    '33333333-3333-4333-8333-333333333312'
  );
  IF v_post_count <> 12 THEN
    RAISE EXCEPTION 'Seed posts không đủ 12 bài viết (hiện có: %)', v_post_count;
  END IF;

  SELECT count(*) INTO v_file_count
  FROM public.post_files
  WHERE id IN (
    '44444444-4444-4444-8444-444444444401',
    '44444444-4444-4444-8444-444444444402',
    '44444444-4444-4444-8444-444444444403',
    '44444444-4444-4444-8444-444444444404',
    '44444444-4444-4444-8444-444444444405',
    '44444444-4444-4444-8444-444444444406',
    '44444444-4444-4444-8444-444444444407',
    '44444444-4444-4444-8444-444444444408',
    '44444444-4444-4444-8444-444444444409',
    '44444444-4444-4444-8444-444444444410',
    '44444444-4444-4444-8444-444444444411',
    '44444444-4444-4444-8444-444444444412',
    '44444444-4444-4444-8444-444444444413'
  );
  IF v_file_count <> 13 THEN
    RAISE EXCEPTION 'Seed post_files không đủ 13 file (hiện có: %)', v_file_count;
  END IF;

  SELECT count(*) INTO v_post_tag_count
  FROM public.post_tags
  WHERE post_id IN (
    '33333333-3333-4333-8333-333333333301',
    '33333333-3333-4333-8333-333333333302',
    '33333333-3333-4333-8333-333333333303',
    '33333333-3333-4333-8333-333333333304',
    '33333333-3333-4333-8333-333333333305',
    '33333333-3333-4333-8333-333333333306',
    '33333333-3333-4333-8333-333333333307',
    '33333333-3333-4333-8333-333333333308',
    '33333333-3333-4333-8333-333333333309',
    '33333333-3333-4333-8333-333333333310',
    '33333333-3333-4333-8333-333333333311'
  );
  IF v_post_tag_count < 18 THEN
    RAISE EXCEPTION 'Seed post_tags không đủ 18 liên kết (hiện có: %)', v_post_tag_count;
  END IF;

  SELECT count(*) INTO v_feedback_count
  FROM public.feedback
  WHERE id IN (
    '55555555-5555-4555-8555-555555555501',
    '55555555-5555-4555-8555-555555555502'
  );
  IF v_feedback_count <> 2 THEN
    RAISE EXCEPTION 'Seed feedback không đủ 2 bản ghi (hiện có: %)', v_feedback_count;
  END IF;
END;
$$;

COMMIT;
