---
name: capnhat
description: Dùng khi gõ /capnhat để đưa bản giao diện mới của trang Chấm lên Netlify. Chạy kiểm thử, chặn điểm thật, đưa lên và đối chiếu bản đang chạy.
---

# /capnhat

1. Có yêu cầu sửa giao diện đi kèm thì sửa trong `site/` trước, xem thử bằng `node tools/serve.mjs`.
2. Từ thư mục gốc của repo, chạy `node tools/capnhat.mjs`.
3. Lệnh in `DUNG:` thì đọc lý do và sửa đúng chỗ đó. Không bỏ chốt chặn điểm thật.

Trang không chứa điểm. Giáo viên tự dán điểm vào trình duyệt bằng nút "Nạp điểm". Không đưa tên, Student ID hay điểm của học sinh thật vào repo hoặc lên Netlify.
