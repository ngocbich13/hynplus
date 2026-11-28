# Đặc tả dự án: Blog chia sẻ tài liệu, khóa học, kiến thức

## 0. Quy tắc làm việc cho AI agent
- Đọc hết file này, lập kế hoạch và chờ tôi duyệt trước khi viết code.
- Làm từng giai đoạn ở mục 9. Xong mỗi giai đoạn: chạy `npm run build`, kiểm tra trên trình duyệt, báo cáo rồi dừng chờ tôi.
- Không tự thêm chức năng hoặc đổi công nghệ khi chưa hỏi.
- Không ghi khóa bí mật vào code. Dùng `.env.local`, kèm `.env.example`.
- Mọi thay đổi database viết thành file trong `supabase/migrations/`.
- Giao diện bằng tiếng Việt, tên biến và hàm bằng tiếng Anh.
- Bước nào tôi phải tự làm (tạo dự án Supabase, bật Google OAuth, deploy) thì hướng dẫn cụ thể.

## 1. Mục tiêu
Web phi thương mại, nơi admin (một mình tôi) đăng tài liệu, khóa học, bài viết. Mọi người xem và tải nhanh, không bắt buộc đăng nhập.

## 2. Công nghệ
- Next.js bản ổn định mới nhất (App Router), TypeScript, Tailwind CSS
- Supabase: PostgreSQL, Auth (email và Google), Storage cho ảnh
- File tài liệu: lưu dạng link ngoài (Google Drive)
- Trình soạn thảo: Tiptap
- Thư viện phụ trợ đã duyệt: `lucide-react` (icon), `sanitize-html` (lọc HTML chống XSS), `server-only` (bảo vệ code server)
- Deploy: Vercel (gói miễn phí), Supabase region Singapore

## 3. Phân quyền
| Chức năng | Khách | Thành viên | Admin |
|---|---|---|---|
| Xem, tìm kiếm, tải tài liệu | Có | Có | Có |
| Gửi góp ý | Có | Có | Có |
| Lưu bài, lịch sử tải, bình luận | Không | Có | Có |
| Đọc và xử lý góp ý | Không | Không | Có |
| Đăng, sửa, xóa bài; quản lý danh mục, thành viên | Không | Không | Có |

Tài khoản mới luôn là `member`. Quyền `admin` chỉ gán thủ công bằng SQL.
Quản lý thành viên chỉ gồm xem danh sách và tìm kiếm (chưa làm khóa tài khoản, không thêm `is_banned`).

## 4. Các trang
- `/`: header có menu, cột danh mục bên trái, banner, ô tìm kiếm, "Sách mới cập nhật" (8 bài, lưới 4 cột), "Xem nhiều nhất" (carousel)
- `/danh-muc/[slug]`: lọc theo loại bài, phân trang 12 bài
- `/bai-viet/[slug]`: tiêu đề, ảnh bìa, mô tả định dạng phong phú, các nút tải (ví dụ "Tải Ebook", "Tải Word"), bài liên quan
- `/tim-kiem`: tìm theo tiêu đề và mô tả ngắn, gõ không dấu vẫn ra kết quả
- `/gop-y`: biểu mẫu góp ý
- `/dang-nhap`, `/dang-ky`, `/quen-mat-khau`
- `/tai-khoan` (giai đoạn 6 - bản hai): bài đã lưu, lịch sử tải
- `/admin`: thống kê, bài viết, danh mục, góp ý, thành viên (xem danh sách và tìm kiếm)

## 5. Chức năng chính
### Đăng bài (admin, ngay trên web)
- Trường: tiêu đề, slug (tự tạo, sửa được), loại (tài liệu / khóa học / kiến thức), danh mục, thẻ, tác giả hoặc nguồn, ảnh bìa, mô tả ngắn, nội dung
- Thêm nhiều link tải, mỗi link có nhãn, URL, thứ tự
- Lưu nháp, xem trước, đăng, ẩn, xóa (có hỏi xác nhận)

### Góp ý
- Trường: loại (góp ý / link hỏng / yêu cầu tài liệu / báo vi phạm bản quyền), nội dung (bắt buộc), email (tùy chọn)
- Gửi qua server, chống spam bằng honeypot, giới hạn tần suất và Cloudflare Turnstile
- Giới hạn tần suất bằng PostgreSQL: dùng bảng riêng (`feedback_rate_limits`), chỉ server truy cập, bật RLS; chỉ lưu hash của IP kèm một secret (`RATE_LIMIT_SECRET`), không lưu IP gốc; tối đa 5 góp ý mỗi giờ, tự xóa bản ghi cũ
- Chỉ admin đọc được; có trạng thái mới / đã đọc / đã xử lý

## 6. Database
- `profiles`: id (theo auth.users), display_name, role (`member` | `admin`), created_at
- `categories`: id, name, slug, parent_id, sort_order
- `posts`: id, title, slug, type (`document` | `course` | `knowledge`), status (`draft` | `published` | `hidden`), category_id, author_name, cover_url, excerpt, content, view_count, created_at, updated_at, published_at
- `post_files`: id, post_id, label, url, sort_order, download_count
- `tags`, `post_tags`
- `feedback`: id, kind (`suggestion` | `broken_link` | `request` | `copyright`), message, email, status (`new` | `read` | `resolved`), created_at
- `feedback_rate_limits`: id, ip_hash, created_at (bảng riêng giới hạn tần suất góp ý)
- Giai đoạn 6 (Bản hai) mới tạo: `bookmarks`, `download_history`, `comments`
- Tổ chức file SQL (chạy thủ công trong Supabase SQL Editor):
  - Schema & RLS trong `supabase/migrations/`
  - Dữ liệu mẫu trong `supabase/seed.sql` (không để trong `migrations`)
  - Kiểm thử phân quyền RLS trong `supabase/tests/rls_check.sql`

## 7. Bảo mật (bắt buộc)
- Bật Row Level Security cho mọi bảng
- Khách chỉ đọc bài `published` cùng file và thẻ của bài đó
- Chỉ admin được ghi vào bài viết, danh mục, thẻ và Storage
- `feedback`: chỉ server được thêm sau khi kiểm tra chống spam; chỉ admin được đọc và sửa
- `feedback_rate_limits`: bật RLS, không tạo policy cho client (chỉ server truy cập)
- Người dùng không tự sửa được `role`
- Bảng của giai đoạn 6 (bản hai): mỗi người chỉ truy cập dữ liệu của mình; bình luận thì ai cũng đọc được, chủ bình luận và admin được xóa
- Kiểm tra quyền admin ở server, không chỉ ẩn nút
- Lọc HTML của nội dung để chống XSS (dùng `sanitize-html`)
- Dùng Publishable key và Secret key mới của Supabase (không dùng `anon` và `service_role`). Biến môi trường: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY`
- Secret key chỉ dùng ở server; mọi file dùng `SUPABASE_SECRET_KEY` phải `import "server-only"`
- Tăng lượt xem và lượt tải bằng hàm database, không cho khách sửa bảng trực tiếp
- Mọi hàm `SECURITY DEFINER` phải đặt `search_path` an toàn và chỉ cấp quyền `EXECUTE` cho vai trò cần dùng
- Có file `supabase/tests/rls_check.sql` kiểm tra quyền của khách, thành viên, admin (gồm cả việc thành viên thử tự đổi `role`)

## 8. Giao diện
- Bố cục kiểu web chia sẻ sách: menu ngang, danh mục bên trái, thẻ bài gồm ảnh bìa, tên và nút "Tải về" màu xanh
- Nền xám nhạt, thẻ trắng, tiêu đề mục màu cam, menu danh mục xanh dương
- Tên web, logo, banner là của riêng tôi (dùng tạm tên "Kho Tài Liệu")
- Ưu tiên điện thoại: lưới 2 cột, danh mục thành menu trượt
- Tải nhanh: tối ưu ảnh, cache trang công khai, có trạng thái đang tải, trống và lỗi
- SEO: metadata, Open Graph, sitemap, robots.txt

## 9. Giai đoạn
1. Khởi tạo dự án, database, RLS, dữ liệu mẫu
2. Trang chủ, danh mục, chi tiết, tìm kiếm
3. Đăng nhập, trang admin, đăng bài
4. Góp ý
5. Kiểm thử, SEO, hướng dẫn deploy (hết bản đầu)
6. Bản hai: lưu bài, lịch sử tải, bình luận, quản lý bình luận
7. Sau này: khóa học nhiều bài học, video, tiến độ (đặc tả riêng)

## 10. Tiêu chí hoàn thành bản đầu
- Khách xem và tải được tài liệu mà không cần đăng nhập
- Thành viên và khách không vào được `/admin`, kể cả khi gọi API trực tiếp
- Khách và thành viên không đọc được góp ý và bài nháp
- Admin đăng bài từ điện thoại hoặc máy tính, bài hiện đúng ngoài trang chủ
- Không vỡ giao diện ở chiều rộng 360px
- `npm run build` không lỗi