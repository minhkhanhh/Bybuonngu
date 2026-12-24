<script lang="ts">
	import type { AdminMediaItem } from '../../media';

	let { items }: { items: AdminMediaItem[] } = $props();

	function confirmDelete(event: SubmitEvent) {
		if (!confirm('Xoá media này khỏi website?')) {
			event.preventDefault();
		}
	}
</script>

<form class="upload-form" method="POST" action="?/upload" enctype="multipart/form-data">
	<label class="file-picker">
		<input type="file" name="files" accept="image/*,video/*" multiple required />
		<span>Chọn ảnh/video</span>
	</label>
	<input class="alt-input" type="text" name="alt" maxlength="120" placeholder="Alt mặc định (tuỳ chọn)" />
	<button class="button" type="submit">Tải lên</button>
</form>

{#if items.length === 0}
	<div class="empty-state">Chưa có media nào. Tải file đầu tiên lên đây.</div>
{:else}
	<div class="admin-grid">
		{#each items as item (item.id)}
			<article class={item.visible ? 'admin-card' : 'admin-card hidden'}>
				<div class="preview" style:aspect-ratio={`${item.width} / ${item.height}`}>
					{#if item.kind === 'image'}
						<img src={item.src} alt={item.alt} loading="lazy" />
					{:else}
						<video src={item.src} muted playsinline preload="metadata"></video>
					{/if}
					{#if !item.visible}
						<span class="hidden-badge">Đã ẩn</span>
					{/if}
				</div>

				<div class="meta">
					<span>{item.kind === 'image' ? 'Ảnh' : 'Video'} · {item.width}×{item.height} · {item.views} lượt xem</span>
				</div>

				<form class="alt-form" method="POST" action="?/updateMedia">
					<input type="hidden" name="id" value={item.id} />
					<input type="text" name="alt" value={item.alt} maxlength="120" aria-label="Alt text" />
					<button class="button small" type="submit">Lưu</button>
				</form>

				<div class="actions">
					<form method="POST" action="?/toggleVisibility">
						<input type="hidden" name="id" value={item.id} />
						<button class="button small" type="submit" name="visible" value={item.visible ? '0' : '1'}>
							{item.visible ? 'Ẩn' : 'Hiện'}
						</button>
					</form>
					<form method="POST" action="?/deleteMedia" onsubmit={confirmDelete}>
						<input type="hidden" name="id" value={item.id} />
						<button class="button small danger" type="submit">Xoá</button>
					</form>
				</div>
			</article>
		{/each}
	</div>
{/if}

<style>
	.upload-form {
		display: flex;
		flex-wrap: wrap;
		gap: 0.75rem;
		align-items: center;
		border: 1px solid var(--border);
		border-radius: 18px;
		background: rgba(16, 16, 18, 0.78);
		padding: 1rem;
		backdrop-filter: blur(12px);
	}

	.file-picker {
		position: relative;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		min-height: 2.75rem;
		border: 1px dashed var(--border-strong);
		border-radius: 999px;
		padding: 0.7rem 1.2rem;
		color: var(--muted);
		cursor: pointer;
		transition: border-color 160ms ease, color 160ms ease, background 160ms ease;
	}

	.file-picker:hover {
		border-color: rgba(255, 255, 255, 0.3);
		color: var(--text);
		background: rgba(255, 255, 255, 0.05);
	}

	.file-picker input {
		position: absolute;
		inset: 0;
		opacity: 0;
		cursor: pointer;
	}

	.alt-input {
		flex: 1;
		min-width: 180px;
		border: 1px solid var(--border);
		border-radius: 999px;
		background: rgba(255, 255, 255, 0.04);
		color: var(--text);
		padding: 0.7rem 1rem;
		outline: none;
	}

	.admin-grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
		gap: 1rem;
		margin-top: 1rem;
	}

	.admin-card {
		overflow: hidden;
		border: 1px solid var(--border);
		border-radius: 18px;
		background: rgba(16, 16, 18, 0.78);
		backdrop-filter: blur(12px);
	}

	.admin-card.hidden {
		opacity: 0.62;
	}

	.preview {
		position: relative;
		background: #000;
	}

	.preview img,
	.preview video {
		width: 100%;
		height: 100%;
		object-fit: cover;
	}

	.hidden-badge {
		position: absolute;
		top: 0.7rem;
		left: 0.7rem;
		border-radius: 999px;
		background: rgba(0, 0, 0, 0.66);
		padding: 0.25rem 0.6rem;
		color: var(--muted);
		font-size: 0.68rem;
		font-weight: 700;
		letter-spacing: 0.1em;
		text-transform: uppercase;
	}

	.meta {
		padding: 0.75rem 0.9rem 0;
		color: var(--muted);
		font-size: 0.78rem;
	}

	.alt-form {
		display: flex;
		gap: 0.5rem;
		padding: 0.7rem 0.9rem;
	}

	.alt-form input {
		flex: 1;
		min-width: 0;
		border: 1px solid var(--border);
		border-radius: 10px;
		background: rgba(255, 255, 255, 0.04);
		color: var(--text);
		padding: 0.55rem 0.7rem;
		font-size: 0.85rem;
		outline: none;
	}

	.actions {
		display: flex;
		gap: 0.5rem;
		padding: 0 0.9rem 0.9rem;
	}

	.actions form {
		flex: 1;
	}

	.button.small {
		width: 100%;
		min-height: 2.35rem;
		padding: 0.55rem 0.8rem;
		font-size: 0.85rem;
	}

	.button.danger {
		border-color: rgba(248, 113, 113, 0.35);
		color: #fecaca;
	}

	.button.danger:hover {
		border-color: rgba(248, 113, 113, 0.6);
		background: rgba(248, 113, 113, 0.12);
	}

	.empty-state {
		margin-top: 1rem;
		border: 1px dashed var(--border-strong);
		border-radius: 18px;
		padding: 3rem 1.5rem;
		color: var(--muted);
		text-align: center;
	}
</style>
