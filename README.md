# DautrailVN — Landing Page 3D (Three.js) & Admin CMS

Landing page bán kỷ vật chạy trail (mô hình route địa hình 3D, tượng VĐV, kệ & khung huy chương, hộp quà CLB/BTC) được thiết kế theo phong cách **Topographic Night** tối giản, nổi bật với mô hình địa hình **Three.js tương tác trực tiếp** và tập trung tối đa vào chuyển đổi sang **Facebook Messenger** (`m.me/dautrailVN`).

Đi kèm trang quản trị `/admin` cho phép chỉnh sửa toàn bộ nội dung (CRUD) và upload ảnh trực tiếp lên **Supabase Storage**, sẵn sàng deploy miễn phí trên **Vercel**.

---

## 1. Chạy thử trên máy (Local)

```bash
npm install
npm run dev
```

Mở trình duyệt:
- Landing page: `http://localhost:3000`
- Trang quản trị: `http://localhost:3000/admin`

> Chưa có Supabase? Ứng dụng vẫn chạy bình thường với bộ nội dung và 8 ảnh sản phẩm mẫu tích hợp sẵn trong `src/content/default.ts` và `public/images/`. Trang `/admin` sẽ hiển thị hướng dẫn kết nối Supabase.

---

## 2. Kết nối Supabase (lưu dữ liệu, upload ảnh & đăng nhập Admin)

1. Tạo project miễn phí tại [supabase.com](https://supabase.com) (chọn region **Singapore** cho tốc độ tải tại Việt Nam).
2. Vào **SQL Editor**, copy toàn bộ nội dung file [`supabase/schema.sql`](./supabase/schema.sql) và nhấn **Run**.
   - Tạo bảng `public.site_content` (lưu toàn bộ nội dung dưới dạng JSONB, 1 dòng `id = 1`).
   - Tạo public Storage bucket tên `media` cùng policy cho phép mọi người xem ảnh và chỉ user đã đăng nhập mới được upload/sửa/xoá.
3. Tạo tài khoản Admin:
   - Vào **Authentication → Users → Add user** → tạo email & mật khẩu quản trị.
   - Vào **Authentication → Sign In / Providers** → tắt mục **Allow new users to sign up** để người lạ không tự đăng ký được.
4. Cấu hình biến môi trường:
   - Copy `.env.example` thành `.env.local` và điền:
     ```env
     NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
     NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-public-key
     ADMIN_EMAILS=admin@dautrail.vn
     ```
   - `ADMIN_EMAILS` hỗ trợ nhiều email cách nhau bằng dấu phẩy. Server Action sẽ kiểm tra email này trước khi cho phép lưu thay đổi.
5. Khởi động lại `npm run dev` và đăng nhập tại `/admin/login`.

---

## 3. Deploy lên Vercel

1. Đẩy code lên GitHub / GitLab.
2. Vào [vercel.com](https://vercel.com) → **Add New Project** → chọn repo.
3. Trong mục **Environment Variables**, thêm đúng 3 biến:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `ADMIN_EMAILS`
4. Nhấn **Deploy**.

---

## 4. Sử dụng trang Admin (`/admin`)

- **Cài đặt & SEO**: tên thương hiệu, logo, link Messenger (`https://m.me/...`), Fanpage, số điện thoại, Zalo, Meta Pixel ID, SEO title/description/OG image.
- **Hero & HUD 3D**: eyebrow, tiêu đề chính, dòng nhấn màu xanh volt, mô tả, chữ nút CTA, tên cung đường và 3 chỉ số HUD.
- **Dải tên giải**: danh sách tên các giải trail chạy ngang (marquee).
- **Danh mục & Sản phẩm**: thêm/xoá/đổi thứ tự, upload nhiều ảnh (tự nén WebP ≤ 2000px trước khi đẩy lên Supabase Storage), sắp xếp ảnh chính, sửa mô tả, giá ("Inbox báo giá" hoặc giá cụ thể), badge, cờ nổi bật.
- **Thư viện ảnh, Feedback, Quy trình, FAQ, CTA cuối**: chỉnh sửa đầy đủ CRUD, sắp xếp vị trí lên/xuống.
- Sau khi chỉnh sửa, bấm **Lưu thay đổi** — hệ thống lưu vào Supabase và tự làm mới trang chủ (`revalidatePath('/')`).

---

## 5. Theo dõi chuyển đổi Messenger (`ref` tracking)

Mọi nút kêu gọi nhắn tin trên landing page đều tự động gắn tham số `?ref=<nguồn>` vào link Messenger (`https://m.me/dautrailVN?ref=...`):

- `nav` — nút Messenger trên thanh menu
- `hero` — nút chính ở khu vực đầu trang
- `product_<id>` — nút **Nhắn tư vấn** của từng sản phẩm
- `final` — nút lớn ở khối kêu gọi cuối trang
- `footer` — link ở chân trang
- `floating_bubble` — bong bóng Messenger nổi góc phải
- `mobile_bar` — thanh CTA cố định đáy màn hình trên điện thoại

Nếu bạn điền **Meta Pixel ID** trong mục Cài đặt, mỗi cú bấm cũng tự động gửi event `Contact` kèm `content_name: ref` về Meta Ads Manager.
