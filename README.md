# Session 06 · Cùng lời giao, trước và sau quy ước

Ứng dụng đặt phòng họp dùng React, Vite và SQLite. Bản này là **app-b**, có quy ước và ảnh thiết kế trước khi giao việc.

- [Bảng so sánh 12 quyết định](comparison.md)
- [Quy ước đã rà soát](AGENTS.md)
- [Ảnh thiết kế gốc](docs/design/)
- [Bằng chứng hai phiên độc lập và câu giao giống nhau](docs/evidence/experiment.json)
- [Báo cáo bấm thử A](docs/evidence/a/functional.json) · [Báo cáo bấm thử B](docs/evidence/b/functional.json)

## Chạy ứng dụng

Cần Node.js **22.18 trở lên** (có `node:sqlite`).

```sh
npm install
npm run server
```

Ở terminal khác:

```sh
npm run dev
```

Mở http://localhost:5190. API chạy tại http://localhost:5191. Lần đầu server tạo SQLite và dữ liệu mẫu của starter; cơ sở dữ liệu không được đưa lên Git.

```sh
npm test
npm run build
```

`npm test` kiểm tra nâng cấp dữ liệu cũ, đặt/hủy, quyền hủy của Nam, chặn trùng giờ và lưu sau khi khởi động lại server bằng cơ sở dữ liệu tạm.

Để chạy lại 16 bước trình duyệt (cần Chrome đã cài), dừng hai server trước, cài công cụ tùy chọn rồi chạy:

```sh
npm install --no-save --package-lock=false playwright
npm run test:browser
```

Script tự bật/tắt server và Chrome headless, dùng SQLite tạm, ghi ảnh và JSON vào `artifacts/browser/` (không commit). Hai cổng 5190/5191 phải trống để tránh chạm dữ liệu phiên đang chạy.

## Ảnh hai lượt đặt cạnh nhau

Trái là A, phải là B. Cùng dữ liệu starter, desktop 1100×720 và điện thoại rộng 375px. B không tạo thêm lịch “Ôn tập sprint” từ ảnh mẫu.

### Phòng họp

![Phòng họp A và B](docs/evidence/comparison/rooms.png)

### Lịch của tôi

![Lịch của tôi A và B](docs/evidence/comparison/my-bookings.png)

### Điện thoại

![Phòng họp trên điện thoại A và B](docs/evidence/comparison/rooms-mobile.png)

![Lịch trên điện thoại A và B](docs/evidence/comparison/my-bookings-mobile.png)

Ảnh B trước lần chỉnh nhãn truy cập được giữ ở [b-initial](docs/evidence/b-initial/). Ảnh hủy lịch và thử lại khi mất mạng ở [b](docs/evidence/b/).

Hai bản nằm ở hai thư mục ngang hàng `app-a`, `app-b` trong workspace, mỗi bản có repo Git riêng. Bản A được đóng gói trong [app-a.bundle](docs/evidence/app-a.bundle); có thể phục hồi bằng `git clone docs/evidence/app-a.bundle ../app-a-review`. `team-notes.md` nằm ngoài hai repo. Mọi commit trong bài dùng message `first commit`, không có trailer đồng tác giả.
