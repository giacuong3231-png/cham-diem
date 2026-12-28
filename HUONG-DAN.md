# Chấm: hướng dẫn

Trang: https://cham-diem.netlify.app
Google Sheet mẫu: https://docs.google.com/spreadsheets/d/1LGyHN2SZVvkdMg5_vsGIHTWVI91rz0SK2-GrYEYrNHY/edit

## Đường đi của điểm

```
Canvas / sổ điểm  ->  Bản sao Google Sheet của giáo viên  ->  Dán vào trang Chấm  ->  Xem trong trình duyệt
   (giáo viên tự xuất)      (tài khoản trường, bị hạn chế)      (nút Nạp điểm)         (không gửi đi đâu)
```

## Giáo viên dùng hằng ngày

Đã có bảng điểm riêng với tab Summary thì bỏ qua bước 1, chép cả tab Summary rồi dán vào trang.

1. Mở Sheet mẫu, chọn Tệp > Tạo bản sao vào tài khoản trường. Nhập điểm thật ở bản sao đó.
2. Trong tab Điểm: bấm một ô, Ctrl+A, Ctrl+C.
3. Mở trang, bấm Nạp điểm, dán vào ô trống. Hoặc kéo file CSV vào trang.
4. Gõ tên (không cần dấu) hoặc Student ID vào thanh tìm kiếm. Phím `/` để nhảy tới thanh này.
5. Có điểm mới thì dán lại. Dùng máy chung thì bấm "Xóa điểm khỏi máy" khi xong.

Ngưỡng A, B, C, D sửa ngay trong hộp Nạp điểm. Số mặc định 85, 70, 50, 35 là suy ra từ hình mẫu, cần giáo viên xác nhận.

## Cập nhật giao diện

- Gõ `/capnhat`, kèm yêu cầu sửa nếu có. Hoặc chạy `node tools/capnhat.mjs` trong thư mục này.
- Chỉ kiểm tra, chưa đưa lên: `node tools/capnhat.mjs --thu`
- Xem thử trên máy: `node tools/serve.mjs`, mở http://localhost:4102, Ctrl+C để dừng.
- Gỡ trang: Netlify > dự án cham-diem > Project configuration > Delete project.

## File

- `site/index.html`: trang chính (Dải chấm), kèm `js/dai.js` và `css/dai.css`. `site/nhan-dien.html`: bộ nhận diện.
- `luu-tru/`: hai bản không chọn (Thẻ, Trang lớn) và trang chọn cũ. Thư mục này không được đưa lên mạng.
- `site/js/data.js`: đọc bảng và tính điểm. `site/js/app.js`: tìm kiếm và nạp điểm.
- `site/brand/`: logo SVG.
