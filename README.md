# Bybuonngu

Portfolio trực quan bằng SvelteKit + TypeScript, chạy và quản lý dependency bằng Bun.

## Phát triển

```sh
bun run dev
```

Mở http://localhost:5173. Script `dev` tự chạy `scripts/sync-media.ts` trước khi khởi động Vite bằng Bun runtime.

## Media

Thêm ảnh/video vào thư mục `Image/` với định dạng `.jpg`, `.jpeg`, `.png`, `.gif`, `.webp`, `.mp4`, `.mov`, `.m4v` hoặc `.webm`. Khi chạy `bun run dev` hoặc `bun run build`, script sẽ:

- sao chép media sang `static/media/`
- tạo `src/lib/media-manifest.ts` với URL, loại media và kích thước intrinsic

## Kiểm tra và build

```sh
bun run check
bun run build
bun run preview
```

Với production, hiện project dùng `@sveltejs/adapter-auto`; nếu deploy lên Bun server, cân nhắc chuyển sang `@sveltejs/adapter-bun`.
