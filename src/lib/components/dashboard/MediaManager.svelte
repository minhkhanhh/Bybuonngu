<script lang="ts">
	import { onDestroy } from 'svelte';
	import type { AdminMediaItem } from '../../media';
	import AdminMediaCard from './AdminMediaCard.svelte';
	import { Button } from '../ui/button';
	import { Input } from '../ui/input';

	let { items }: { items: AdminMediaItem[] } = $props();

	interface PendingFile {
		file: File;
		url: string;
		kind: 'image' | 'video';
	}

	let fileInput = $state<HTMLInputElement | undefined>(undefined);
	let pending = $state<PendingFile[]>([]);

	const maxPending = 20;

	function kindOfFile(file: File): 'image' | 'video' {
		return file.type.startsWith('video/') ? 'video' : 'image';
	}

	function handleFileChange(event: Event) {
		const input = event.currentTarget as HTMLInputElement;
		const files = Array.from(input.files ?? []);
		input.value = '';

		for (const file of files) {
			if (pending.length >= maxPending) break;
			pending = [...pending, { file, url: URL.createObjectURL(file), kind: kindOfFile(file) }];
		}
	}

	function syncInputFiles() {
		if (!fileInput) return;
		const transfer = new DataTransfer();
		for (const entry of pending) transfer.items.add(entry.file);
		fileInput.files = transfer.files;
	}

	function removePending(index: number) {
		const entry = pending[index];
		if (entry) URL.revokeObjectURL(entry.url);
		pending = pending.filter((_, i) => i !== index);
		syncInputFiles();
	}

	function handleSubmit(event: SubmitEvent) {
		if (pending.length === 0) {
			event.preventDefault();
			return;
		}
		syncInputFiles();
	}

	onDestroy(() => {
		for (const entry of pending) URL.revokeObjectURL(entry.url);
	});
</script>

<form class="upload-form" method="POST" action="?/upload" enctype="multipart/form-data" onsubmit={handleSubmit}>
	<div class="upload-row">
		<label class="file-picker">
			<input bind:this={fileInput} type="file" accept="image/*,video/*" multiple onchange={handleFileChange} />
			<span>Chọn ảnh/video</span>
		</label>
		<Input class="min-w-[180px] flex-1" type="text" name="alt" maxlength={120} placeholder="Alt mặc định (tuỳ chọn)" />
		<Button type="submit" disabled={pending.length === 0}>Xác nhận tải lên ({pending.length})</Button>
	</div>

	{#if pending.length > 0}
		<div class="pending-grid">
			{#each pending as entry, index (entry.url)}
				<figure class="pending-card">
					<div class="pending-preview">
						{#if entry.kind === 'image'}
							<img src={entry.url} alt="" />
						{:else}
							<video src={entry.url} muted playsinline preload="metadata"></video>
						{/if}
						<button
							type="button"
							class="pending-remove"
							aria-label={`Bỏ ${entry.file.name}`}
							onclick={() => removePending(index)}>×</button
						>
					</div>
					<figcaption title={entry.file.name}>{entry.file.name}</figcaption>
				</figure>
			{/each}
		</div>
	{/if}
</form>

{#if items.length === 0}
	<div class="empty-state">Chưa có media nào. Tải file đầu tiên lên đây.</div>
{:else}
	<div class="admin-grid">
		{#each items as item (item.id)}
			<AdminMediaCard {item} />
		{/each}
	</div>
{/if}

<style>
	.upload-form {
		display: grid;
		gap: 0.9rem;
		border: 1px solid var(--border);
		border-radius: 18px;
		background: rgba(16, 16, 18, 0.78);
		padding: 1rem;
		backdrop-filter: blur(12px);
	}

	.upload-row {
		display: flex;
		flex-wrap: wrap;
		gap: 0.75rem;
		align-items: center;
	}

	.file-picker {
		position: relative;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		min-height: 2.25rem;
		border: 1px dashed var(--border-strong);
		border-radius: 999px;
		padding: 0.55rem 1.1rem;
		color: var(--muted);
		cursor: pointer;
		font-size: 0.9rem;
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

	.pending-grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
		gap: 0.75rem;
	}

	.pending-card {
		margin: 0;
		overflow: hidden;
		border: 1px solid var(--border);
		border-radius: 12px;
		background: rgba(255, 255, 255, 0.03);
	}

	.pending-preview {
		position: relative;
		aspect-ratio: 4 / 3;
		background: #000;
	}

	.pending-preview img,
	.pending-preview video {
		width: 100%;
		height: 100%;
		object-fit: cover;
		display: block;
	}

	.pending-remove {
		position: absolute;
		top: 0.4rem;
		right: 0.4rem;
		display: grid;
		place-items: center;
		width: 1.6rem;
		height: 1.6rem;
		border: 1px solid rgba(255, 255, 255, 0.2);
		border-radius: 999px;
		background: rgba(0, 0, 0, 0.7);
		color: #fff;
		font-size: 1rem;
		line-height: 1;
		cursor: pointer;
	}

	.pending-card figcaption {
		padding: 0.45rem 0.6rem;
		color: var(--muted);
		font-size: 0.72rem;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	.admin-grid {
		columns: 240px;
		column-gap: 1rem;
		margin-top: 1rem;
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
