# Bybuonngu

Portfolio trực quan bằng SvelteKit + TypeScript, chạy bằng Bun server (`@sveltejs/adapter-bun`).

## Phát triển

```sh
cp .env.example .env
# sửa DASHBOARD_PASSWORD trong .env
bun run dev
```

Mở http://localhost:5173. Dashboard ẩn nằm ở http://localhost:5173/bydashboard.

## Dashboard

- Đăng nhập bằng mật khẩu admin (hash Argon2id trong SQLite).
- Quản lý media: tải lên nhiều ảnh/video, sửa alt, ẩn/hiện, xoá.
- Analytics: visitor theo ngày (ước lượng theo IP + user-agent hash) và top media được xem.
- Phông nền dashboard: bật/tắt, chọn nguồn ảnh, opacity/blur/số cột, chọn thủ công.
- Đổi mật khẩu trong mục **Đổi mật khẩu**.

Nếu chưa set `DASHBOARD_PASSWORD`, có thể tạo/đổi mật khẩu trực tiếp:

```sh
bun run dashboard:password -- mat-khau-moi
```

## Media

- Public gallery đọc từ SQLite (`data/bybuonngu.db`) và stream file từ `data/media/` qua `/media/[id]`.
- Lần đầu chạy, media trong `Image/` được import tự động vào `data/media/`.
- Để import thủ công file mới thêm vào `Image/` sau này:

```sh
bun run media:import
```

Định dạng hỗ trợ: `.jpg`, `.jpeg`, `.png`, `.gif`, `.webp`, `.mp4`, `.mov`, `.m4v`, `.webm`.

## Kiểm tra và build

```sh
bun run check
bun run build
bun run start
```

`bun run build` tạo production server trong `build/`; `bun run start` chạy `bun ./build` (mặc định port 3000, đổi bằng `PORT`/`ORIGIN`).

Thư mục `data/` chứa SQLite + media runtime và không được commit.
