# Chấm

Trang tra điểm lớp: gõ tên học sinh, thấy điểm từng môn và vị trí trong lớp.

Trang đang chạy: https://cham-diem.netlify.app

![Trang Chấm với học sinh giả](docs/trang-chinh.webp)

## Quy tắc quan trọng nhất

**Không đưa điểm thật vào repo này.** Trang chỉ có giao diện và 24 học sinh giả. Điểm thật do giáo viên dán vào bằng nút "Nạp điểm", được đọc trong trình duyệt và không gửi đi đâu.

Ba lớp giữ quy tắc đó:

- `.gitignore` bỏ qua file CSV và Excel, trừ file mẫu.
- `tools/capnhat.mjs` dừng lại nếu thư mục `site` có file điểm lạ.
- `site/_headers` chặn trang gửi dữ liệu ra ngoài (`connect-src 'none'`).

## Chạy trên máy

Cần Node.js 22 trở lên. Không phải cài thêm thư viện.

```
node tools/serve.mjs              # mở http://localhost:4102, Ctrl+C để dừng
node --test test/data.test.mjs    # kiểm thử phần đọc và tính điểm
node tools/capnhat.mjs --thu      # kiểm tra đầy đủ, chưa đưa lên mạng
```

## Đưa bản mới lên mạng

```
netlify login
node tools/capnhat.mjs
```

Cần Netlify CLI và quyền vào dự án Netlify `cham-diem`. Muốn dùng Netlify của riêng mình thì tạo dự án mới, rồi thay `siteId` và `url` trong `tools/netlify-site.json`. Đẩy code lên GitHub không tự cập nhật trang.

Dùng Claude Code thì gõ `/capnhat` trong thư mục này.

## Sửa ở đâu

| Muốn đổi | File |
|---|---|
| Bố cục, dải chấm, chú thích khi trỏ chuột | `site/js/dai.js`, `site/css/dai.css` |
| Thanh tìm kiếm, hộp Nạp điểm | `site/js/app.js`, `site/css/base.css` |
| Cách đọc bảng điểm, ngưỡng xếp loại mặc định | `site/js/data.js` |
| Học sinh giả | `site/js/demo.js` |
| Logo, bộ nhận diện | `site/brand/`, `site/nhan-dien.html` |

`luu-tru/` giữ hai bản giao diện không chọn và trang chọn cũ. Thư mục này không được đưa lên mạng.

Cách dùng cho giáo viên: [HUONG-DAN.md](HUONG-DAN.md). Việc còn lại: [TIEN-DO.md](TIEN-DO.md).

## Giấy phép

Chữ Be Vietnam Pro theo SIL Open Font License 1.1, xem [site/fonts/OFL.txt](site/fonts/OFL.txt).
