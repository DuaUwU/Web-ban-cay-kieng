# Ghi công & nguồn tài nguyên — Mộc Lâm

Tài liệu này liệt kê các tài nguyên bên thứ ba được dùng trong website demo **Mộc Lâm** đặt tại `D:\Project`.

## 1. Hình ảnh

- Toàn bộ ảnh minh họa trong `assets/images/` là **ảnh mẫu (stock photo)** được tải về từ
  **Unsplash** (https://unsplash.com) và **Pexels** (https://www.pexels.com), sau đó được
  chuyển đổi sang định dạng WebP nhiều kích thước để tối ưu tốc độ tải.
- Giấy phép tham khảo:
  - Unsplash License: https://unsplash.com/license
  - Pexels License: https://www.pexels.com/license/
- Các ảnh được dùng cho mục đích minh họa giao diện (sản phẩm mẫu, không gian sống, cẩm nang).
  Kho mã nguồn không kèm danh sách ID/URL nguồn cho từng ảnh; khi đưa website vào kinh doanh
  thực tế, bạn nên **thay bằng ảnh sản phẩm thật của vườn ươm** hoặc tự ghi lại nguồn ảnh cụ thể
  (tác giả, liên kết) để tuân thủ đầy đủ giấy phép và quyền hình ảnh.
- `assets/images/favicon.svg` là biểu tượng được vẽ riêng cho dự án.

## 2. Phông chữ

Các file trong `assets/fonts/` được tải từ **Google Fonts** và lưu cục bộ (không gọi mạng khi chạy):

| Phông chữ | Vai trò | Giấy phép |
| --- | --- | --- |
| **Be Vietnam Pro** (400, 500, 600, 700) | Nội dung, nút, biểu mẫu | SIL Open Font License 1.1 |
| **Fraunces** (500, normal + italic) | Tiêu đề nhấn, trích dẫn | SIL Open Font License 1.1 |

- Mỗi phông chỉ giữ subset **Vietnamese** và **Latin** (12 file `.woff2`).
- Google Fonts: https://fonts.google.com
- Nội dung giấy phép SIL OFL 1.1: https://openfontlicense.org/

## 3. Biểu tượng & thư viện

- Bộ biểu tượng SVG nằm trong sprite nội tuyến ở đầu `index.html` (các `<symbol id="i-...">`),
  được vẽ riêng cho dự án — không dùng thư viện icon bên ngoài.
- Không sử dụng framework CSS/JS, không phụ thuộc CDN hay gói npm. Toàn bộ mã nguồn là HTML,
  CSS và JavaScript thuần chạy trực tiếp trên trình duyệt.

## 4. Nội dung chữ

- Tên thương hiệu **Mộc Lâm**, mô tả sản phẩm, bài viết cẩm nang, chính sách, câu hỏi thường gặp
  và các thông tin liên hệ đều là **nội dung mẫu** do dự án soạn, không sao chép từ nguồn khác.
- Mọi số liệu (giá, đánh giá, số đã bán, tồn kho, số liệu thống kê…) mang tính minh họa.

---

_Nếu bạn là tác giả của một hình ảnh và muốn được ghi công cụ thể hơn hoặc yêu cầu gỡ ảnh,
hãy cập nhật trực tiếp `assets/images/` tương ứng._
