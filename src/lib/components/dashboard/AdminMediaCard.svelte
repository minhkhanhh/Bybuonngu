<script lang="ts">
	import { untrack } from 'svelte';
	import { invalidateAll } from '$app/navigation';
	import type { AdminMediaItem } from '../../media';
	import { Badge } from '../ui/badge';
	import { Button } from '../ui/button';
	import { Input } from '../ui/input';
	import { Switch } from '../ui/switch';

	let { item }: { item: AdminMediaItem } = $props();

	let visible = $state(untrack(() => item.visible));

	$effect(() => {
		visible = item.visible;
	});
	let toggleForm = $state<HTMLFormElement | undefined>(undefined);

	async function handleToggle(checked: boolean) {
		visible = checked;
		const hidden = toggleForm?.querySelector<HTMLInputElement>('input[name="visible"]');
		if (hidden) hidden.value = checked ? '1' : '0';
		if (!toggleForm) return;
		await fetch('?/toggleVisibility', { method: 'POST', body: new FormData(toggleForm) });
		await invalidateAll();
	}

	function confirmDelete(event: SubmitEvent) {
		if (!confirm('Xoá media này khỏi website?')) {
			event.preventDefault();
		}
	}
</script>

<article class="admin-card">
	<div class="preview" style:aspect-ratio={`${item.width} / ${item.height}`}>
		{#if item.kind === 'image'}
			<img src={item.src} alt={item.alt} loading="lazy" />
		{:else}
			<video src={item.src} muted playsinline preload="metadata"></video>
		{/if}
		{#if !visible}
			<Badge class="absolute top-3 left-3" variant="secondary">Đã ẩn</Badge>
		{/if}
	</div>

	<div class="meta">
		<span>{item.kind === 'image' ? 'Ảnh' : 'Video'} · {item.width}×{item.height} · {item.views} lượt xem</span>
	</div>

	<form class="alt-form" method="POST" action="?/updateMedia">
		<input type="hidden" name="id" value={item.id} />
		<Input type="text" name="alt" value={item.alt} maxlength={120} aria-label="Alt text" class="flex-1 min-w-0" />
		<Button size="sm" variant="secondary" type="submit">Lưu</Button>
	</form>

	<div class="actions">
		<form
			class="toggle-form"
			method="POST"
			action="?/toggleVisibility"
			bind:this={toggleForm}
			onsubmit={(event) => event.preventDefault()}
		>
			<input type="hidden" name="id" value={item.id} />
			<input type="hidden" name="visible" value={item.visible ? '1' : '0'} />
			<label class="toggle-label">
				<Switch checked={visible} onCheckedChange={handleToggle} aria-label={visible ? 'Đang hiển thị — bấm để ẩn' : 'Đang ẩn — bấm để hiển thị'} />
				<span>{visible ? 'Đang hiện' : 'Đã ẩn'}</span>
			</label>
		</form>
		<form method="POST" action="?/deleteMedia" onsubmit={confirmDelete}>
			<input type="hidden" name="id" value={item.id} />
			<Button size="sm" variant="destructive" class="w-full" type="submit">Xoá</Button>
		</form>
	</div>
</article>

<style>
	.admin-card {
		overflow: hidden;
		break-inside: avoid;
		margin-bottom: 1rem;
		border: 1px solid var(--border);
		border-radius: 18px;
		background: rgba(16, 16, 18, 0.78);
		backdrop-filter: blur(12px);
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

	.actions {
		display: flex;
		gap: 0.5rem;
		padding: 0 0.9rem 0.9rem;
	}

	.actions form {
		flex: 1;
	}

	.toggle-form {
		display: flex;
		align-items: center;
	}

	.toggle-label {
		display: flex;
		align-items: center;
		gap: 0.55rem;
		color: var(--muted);
		font-size: 0.82rem;
		cursor: pointer;
		width: 100%;
	}
</style>
