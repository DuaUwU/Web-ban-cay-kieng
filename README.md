# Mộc Lâm — Website cây kiểng & bonsai (bản local-first)

Website bán cây kiểng hiện đại, tông xanh lá – trắng kem, chạy **hoàn toàn trên máy**:
thuần HTML/CSS/JavaScript, không cần Node.js, không cần build, không gọi API hay CDN bên ngoài.
Toàn bộ ảnh (WebP) và font (WOFF2) đều nằm sẵn trong thư mục `assets/`.

> Đây là **bản demo giao diện + luồng mua hàng mô phỏng**. Giỏ hàng, đơn hàng, liên hệ… được lưu
> trong `localStorage` của trình duyệt và **không gửi đi đâu cả**. Xem thêm mục
> [Lưu ý & hướng phát triển](#lưu-ý--hướng-phát-triển).

---

## 1. Cách chạy

Không cần cài đặt thêm gì ngoài trình duyệt và Python 3 (tuỳ chọn).

**Cách 1 — Dùng máy chủ tĩnh của Python (khuyến nghị):**

```powershell
cd D:\Project
python -m http.server 5500 --bind 127.0.0.1
```

Mở trình duyệt tại **http://127.0.0.1:5500/**. Dừng máy chủ bằng `Ctrl + C`.

**Cách 2 — Mở trực tiếp file `index.html`:**

Nhấp đôi `index.html` (hoặc kéo thả vào Chrome/Edge/Firefox). Website vẫn hoạt động đầy đủ vì
dùng hash routing (`#/...`), ảnh/font đường dẫn tương đối và `localStorage` được bọc `try/catch`.

**Phím tắt hữu ích:**

| Phím | Tác dụng |
| --- | --- |
| `Ctrl + K` (hoặc `⌘ + K`) / `/` | Mở ô tìm kiếm nhanh |
| `Esc` | Đóng giỏ hàng, menu, tìm kiếm, bộ lọc mobile hoặc dropdown |
| `Tab` / `Shift + Tab` | Di chuyển focus (được giữ trong hộp thoại đang mở) |

---

## 2. Cấu trúc thư mục

```text
D:\Project\
├─ index.html                     # Khung trang: sprite SVG, header, footer, drawer, modal, toast
├─ README.md
├─ CREDITS.md
├─ assets/
│  ├─ css/
│  │  ├─ fonts.css                # @font-face cho 2 bộ font local
│  │  ├─ base.css                 # Biến màu, reset, typography, nút, badge, reveal, toast…
│  │  ├─ layout.css               # Header, nav, dropdown, footer, drawer, menu mobile, search modal
│  │  ├─ components.css           # Thẻ sản phẩm, danh mục, bài viết, form, qty, tabs, review…
│  │  └─ pages.css                # Style riêng từng trang + responsive (desktop/tablet/mobile)
│  ├─ fonts/                      # 12 file WOFF2 (Be Vietnam Pro 400–700, Fraunces 500) – subset Việt + Latin
│  ├─ images/                     # 73 file WebP nhiều kích thước + favicon.svg
│  │  ├─ about/  care/  categories/  hero/  products/  promo/
│  └─ js/                         # Nạp theo thứ tự bằng <script defer>
│     ├─ data.js                  # Dữ liệu: 22 sản phẩm, 5 danh mục, 4 bài cẩm nang, 3 chính sách, FAQ, tỉnh/thành, mã giảm giá
│     ├─ utils.js                 # Định dạng tiền, ngày, số điện thoại, escape HTML, icon, ảnh…
│     ├─ store.js                 # Giỏ hàng, yêu thích, mã giảm giá, đơn hàng, liên hệ, newsletter (localStorage)
│     ├─ ui.js                    # Render thẻ sản phẩm/grid, reveal animation, qty, free-ship meter…
│     ├─ pages-home.js            # Trang chủ, giới thiệu, liên hệ, cẩm nang, chính sách, yêu thích, 404
│     ├─ pages-shop.js            # Danh sách sản phẩm + bộ lọc/tìm kiếm/sắp xếp + phân trang
│     ├─ pages-product.js         # Trang chi tiết sản phẩm
│     ├─ pages-cart.js            # Trang giỏ hàng
│     ├─ pages-checkout.js        # Thanh toán + xác nhận đơn hàng
│     └─ app.js                   # Router hash, overlay, tìm kiếm nhanh, toast, xử lý sự kiện chung
├─ cafe-tra-sua-website.html      # Dự án cũ — giữ nguyên, không liên quan website này
└─ nuoi-meo-pixel.html            # Dự án cũ — giữ nguyên, không liên quan website này
```

---

## 3. Các trang & đường dẫn

Website dùng **hash routing** (một file `index.html` duy nhất).

| Trang | Đường dẫn |
| --- | --- |
| Trang chủ | `#/` |
| Danh sách sản phẩm | `#/san-pham` |
| Chi tiết sản phẩm | `#/san-pham/:slug` — VD `#/san-pham/monstera-thai` |
| Giỏ hàng | `#/gio-hang` |
| Thanh toán | `#/thanh-toan` |
| Đặt hàng thành công | `#/dat-hang-thanh-cong?ma=MA-DON` |
| Danh sách yêu thích | `#/yeu-thich` |
| Giới thiệu | `#/gioi-thieu` |
| Liên hệ (+ FAQ) | `#/lien-he` — thêm `?faq=1` để cuộn tới phần hỏi đáp |
| Cẩm nang chăm cây | `#/cam-nang-cham-cay` — đọc bài: `?bai=anh-sang` (hoặc `tuoi-nuoc`, `dat-va-chau`, `dinh-duong`) |
| Chính sách | `#/chinh-sach/giao-hang`, `#/chinh-sach/doi-tra`, `#/chinh-sach/bao-mat` |
| 404 | Mọi đường dẫn không tồn tại — kèm 4 sản phẩm gợi ý |

**Tham số truy vấn của trang danh sách sản phẩm** (đồng bộ hai chiều với URL, có thể chia sẻ liên kết):

- `danh-muc`: `cay-de-ban`, `bonsai`, `sen-da`, `phong-thuy`, `noi-that`
- `gia`: `duoi-200`, `200-500`, `tren-500`
- `sap-xep`: `featured`, `ban-chay`, `moi`, `gia-tang`, `gia-giam`, `danh-gia`
- `q`: từ khóa tìm kiếm (VD `#/san-pham?q=monstera`)

---

## 4. Tính năng đã xây dựng

### Trang chủ
- Hero banner lớn với ảnh cây thật, điểm nhấn thương hiệu, nút CTA và thanh tin cậy.
- 5 danh mục: **Cây để bàn, Bonsai, Sen đá, Cây phong thủy, Cây nội thất** (ảnh + số lượng sản phẩm).
- **Sản phẩm nổi bật** có tab lọc nhanh: *Tất cả* (7 sản phẩm) và từng danh mục (4 sản phẩm ưu tiên nổi bật/bán chạy).
- Khối khuyến mãi, cẩm nang chăm cây, đánh giá khách hàng, dải CTA và form đăng ký nhận tin.

### Danh sách sản phẩm & tìm kiếm
- 22 sản phẩm mẫu, mỗi sản phẩm có ảnh nhiều kích thước (`srcset`), tên, giá, giá gốc, % giảm, mô tả ngắn, đánh giá, số đã bán.
- **Tìm kiếm** theo tên, mô tả, danh mục, tag (không phân biệt dấu/hoa thường).
- **Lọc** theo danh mục, khoảng giá; **sắp xếp** nổi bật / bán chạy / mới / giá tăng / giá giảm / đánh giá.
- Chip bộ lọc đang áp dụng, nút xóa từng chip / xóa tất cả; trạng thái rỗng thân thiện.
- Phân trang **“Xem thêm”** 9 sản phẩm mỗi lần.
- Bộ lọc trên mobile gọn trong ngăn kéo (drawer) có nút Áp dụng / Đóng.
- **Tìm kiếm nhanh** (modal): gợi ý phổ biến, kết quả trực tiếp kèm ảnh, Enter để xem toàn bộ kết quả.

### Chi tiết sản phẩm
- Ảnh lớn, nhãn giảm giá, đánh giá, giá hiện tại & giá gốc, mô tả, điểm nổi bật.
- Bộ chọn số lượng có giới hạn theo tồn kho; nút **Thêm vào giỏ** (mở giỏ hàng kèm thông báo) và **Thêm/bỏ yêu thích**.
- Các tab thông tin: mô tả chi tiết, cách chăm sóc (ánh sáng, tưới nước, độ khó, kích thước, vị trí), chính sách giao hàng/đổi trả.
- Danh sách sản phẩm liên quan cùng danh mục.

### Giỏ hàng & yêu thích
- **Giỏ hàng trượt (drawer)** truy cập từ mọi trang qua biểu tượng túi ở header; badge số lượng cập nhật tức thì.
- Trang **Giỏ hàng** đầy đủ: ảnh, tên, đơn giá, nút tăng/giảm, ô nhập số lượng (chặn vượt tồn kho), nút xóa.
- Tính tạm tính, giảm giá, phí ship, tổng cộng; thanh tiến trình “miễn phí giao hàng tiêu chuẩn” theo ngưỡng 499.000₫.
- Áp dụng / bỏ **mã giảm giá** ngay trong giỏ (cả drawer và trang giỏ).
- Trang **Yêu thích**: lưu các cây đã thả tim, thêm nhanh vào giỏ hoặc bỏ yêu thích.

### Đặt hàng
- Form giao hàng: Họ tên, Số điện thoại, Email (tuỳ chọn), Tỉnh/Thành phố, Phường/Xã, Địa chỉ, Ghi chú, checkbox đồng ý chính sách.
- Kiểm tra dữ liệu phía trình duyệt: báo lỗi ngay tại trường, `aria-invalid`, thông báo tổng hợp; chuẩn hóa số điện thoại/email.
- **Phương thức giao hàng**:
  - Tiêu chuẩn: 35.000₫, **miễn phí từ 499.000₫**.
  - Hỏa tốc 2 giờ nội thành TP.HCM: 65.000₫ — chỉ chọn được khi Tỉnh/Thành là `TP. Hồ Chí Minh` (nếu không, tự động trả về Tiêu chuẩn kèm thông báo).
- **Thanh toán**: COD (khi nhận hàng) hoặc Chuyển khoản ngân hàng (demo hiển thị thông tin tài khoản và nút sao chép nội dung).
- Tạo mã đơn dạng `MLYYMMDD-XXXX`, lưu vào `moclam_orders_v1`, xóa giỏ sau khi đặt, chuyển tới trang **Đặt hàng thành công** (có thể mở lại bằng `?ma=...` trên cùng trình duyệt).
- Trang thành công hiển thị mã đơn, tóm tắt đơn, thông tin nhận hàng, phương thức thanh toán (kèm khối chuyển khoản nếu chọn) và gợi ý tiếp tục mua.

### Nội dung khác
- **Giới thiệu**: câu chuyện, số liệu, giá trị, quy trình tuyển chọn, thư viện ảnh.
- **Liên hệ**: thông tin vườn ươm (địa chỉ demo 128 Nguyễn Văn Hưởng, Thảo Điền, TP.HCM; hotline `028 7300 6868`; email `hello@moclam.vn`; 08:00–20:00 hằng ngày), form liên hệ có kiểm tra dữ liệu, FAQ dạng accordion.
- **Cẩm nang chăm cây**: 4 bài viết dài (Ánh sáng, Tưới nước, Đất & thay chậu, Dinh dưỡng & phòng bệnh).
- **Chính sách**: Giao hàng & kiểm nhận, Đổi trả & bảo hành 30 ngày, Bảo mật thông tin.
- **Đăng ký nhận tin** ở footer (kiểm tra email, lưu `localStorage`, thông báo thành công).
- **404** thân thiện kèm liên kết về trang chủ, danh sách sản phẩm và 4 sản phẩm gợi ý.

### Giao diện & trải nghiệm
- Bảng màu xanh lá sâu – kem – vàng đồng; font **Be Vietnam Pro** (nội dung) và **Fraunces** (tiêu đề nhấn).
- Responsive đầy đủ: điện thoại (≤ 640px), tablet, desktop; đã kiểm tra 390 / 768 / 1024 / 1440px không tràn ngang, không ảnh lỗi.
- Hiệu ứng reveal nhẹ khi cuộn, hover mượt; tôn trọng `prefers-reduced-motion`.
- Accessibility: skip link, nhãn `aria-*`, giữ focus trong overlay, đóng bằng `Esc`, nút có `aria-label`.

---

## 5. Giá, phí giao hàng & mã giảm giá mẫu

**Phí giao hàng**

| Phương thức | Phí | Điều kiện |
| --- | --- | --- |
| Tiêu chuẩn toàn quốc | 35.000₫ | Miễn phí khi tạm tính hàng hóa (trước giảm giá) từ **499.000₫** |
| Hỏa tốc 2 giờ | 65.000₫ | Chỉ khi Tỉnh/Thành = **TP. Hồ Chí Minh** |

**Mã giảm giá** (nhập ở giỏ hàng, không phân biệt hoa thường, khoảng trắng thừa được bỏ qua)

| Mã | Ưu đãi | Đơn tối thiểu |
| --- | --- | --- |
| `MOCLAM10` | Giảm 10%, tối đa 100.000₫ | 299.000₫ |
| `LAXANH50` | Giảm thẳng 50.000₫ | 399.000₫ |

Ví dụ: đơn 680.000₫, áp `MOCLAM10` (−68.000₫), giao hỏa tốc TP.HCM (+65.000₫) → tổng **677.000₫**.

---

## 6. Dữ liệu lưu trong trình duyệt (localStorage)

| Khóa | Nội dung |
| --- | --- |
| `moclam_cart_v1` | Giỏ hàng: `[{ id, qty }]` |
| `moclam_wishlist_v1` | Danh sách id sản phẩm yêu thích |
| `moclam_promo_v1` | Mã giảm giá đang áp dụng (`{ code }` hoặc `null`) |
| `moclam_orders_v1` | Các đơn hàng đã đặt (mã đơn, thông tin nhận hàng, sản phẩm, tổng tiền, thanh toán…) |
| `moclam_messages_v1` | Tin nhắn gửi từ form liên hệ |
| `moclam_newsletter_v1` | Danh sách email đăng ký nhận tin |
| `moclam_recent_v1` | Danh sách id sản phẩm đã xem gần đây (hiển thị ở mục “Bạn vừa xem” trang chi tiết) |

- Dữ liệu chỉ nằm trên **máy và trình duyệt của bạn**, không gửi lên máy chủ nào.
- Mở liên kết xác nhận ở trình duyệt khác hoặc chế độ ẩn danh khác sẽ không thấy đơn cũ (trang xác nhận báo “Không tìm thấy đơn hàng này”).
- Xóa sạch dữ liệu demo: mở DevTools → **Application → Local Storage** → xóa các khóa `moclam_*`, hoặc chạy `localStorage.clear()` trong Console.

---

## 7. Tùy biến nhanh

| Muốn sửa | Sửa ở đâu |
| --- | --- |
| Sản phẩm, giá, tồn kho, mô tả, tag, danh mục | `assets/js/data.js` (`PRODUCTS`, `CATEGORIES`) |
| Mã giảm giá, ngưỡng miễn phí ship | `assets/js/data.js` (`SHOP.promoCodes`, `SHOP.freeShipThreshold`) |
| Bài cẩm nang, chính sách, FAQ, tỉnh/thành | `assets/js/data.js` (`GUIDES`, `POLICIES`, `FAQS`, `CITIES`) |
| Màu sắc, font, bo góc, bóng đổ | Biến CSS trong `:root` ở `assets/css/base.css` |
| Bố cục header/footer/drawer | `assets/css/layout.css` |
| Style từng trang | `assets/css/pages.css` |
| Hotline, email, địa chỉ, giờ mở cửa | `index.html` (footer/announcement) và `assets/js/pages-home.js` (trang Liên hệ) |

- Ảnh sản phẩm đặt theo quy ước `assets/images/products/<slug>-400.webp` và `<slug>-800.webp` (tỉ lệ 4:5).
- Ảnh danh mục: `assets/images/categories/<slug>-480.webp` và `<slug>-960.webp`.
- Sau khi sửa dữ liệu, chỉ cần tải lại trang (không có bước build).

---

## 8. Kiểm thử đã thực hiện

Đã chạy kiểm thử tự động bằng Chrome headless (không cần cài thêm gói) trước khi bàn giao:

- **62/62** kịch bản ở bộ kiểm thử luồng chính: thêm nhanh vào giỏ, drawer, mã giảm giá (hợp lệ/không hợp lệ/ngưỡng đơn), tăng giảm & giới hạn tồn kho, xóa giỏ, thanh toán (validate, hỏa tốc chỉ TP.HCM, chuyển khoản), lưu đơn & trang thành công, liên hệ, newsletter, FAQ, cẩm nang, chính sách, 404, yêu thích, tab trang chủ…
- **46/46** kịch bản bổ sung: dropdown header, phím `/`, trạng thái rỗng của tìm kiếm/thanh toán/đơn hàng, bộ lọc kết hợp + đồng bộ URL, deep link `#/san-pham?...`, mã giảm giá `LAXANH50`/`MOCLAM10`, giới hạn tồn kho ở trang chi tiết, cuộn tới FAQ, sao đánh giá…
- **Không tràn ngang, không ảnh lỗi, không lỗi JS** trên 13 đường dẫn × 4 bề rộng (390, 768, 1024, 1440px).
- Đã chụp và kiểm tra thủ công giao diện desktop & mobile (390px) ở các trang chính, giỏ hàng, thanh toán, thành công, 404, tìm kiếm, drawer, menu mobile.

---

## 9. Lưu ý & hướng phát triển

- **Đây là bản demo**: không có backend, không thanh toán thật, không gửi email/SMS. Đơn hàng và tin nhắn chỉ lưu cục bộ.
- Thông tin ngân hàng, hotline, địa chỉ, email, mã đơn… đều là dữ liệu mẫu.
- Muốn đưa lên môi trường thật cần tối thiểu: backend/API lưu đơn hàng, cổng thanh toán, email xác nhận, quản trị sản phẩm, và thay ảnh/font phù hợp giấy phép thương hiệu.
- Ảnh và font: xem `CREDITS.md`.

Chúc bạn chăm vườn vui vẻ 🌿
