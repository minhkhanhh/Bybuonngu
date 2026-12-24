<script lang="ts">
	import type { AdminMediaItem, BackdropSettings } from '../../media';

	let {
		settings,
		media
	}: {
		settings: BackdropSettings;
		media: AdminMediaItem[];
	} = $props();

	let imageOptions = $derived(media.filter((item) => item.kind === 'image' && item.visible));
</script>

<form class="backdrop-form" method="POST" action="?/updateBackdrop">
	<label class="toggle-row">
		<input type="checkbox" name="enabled" checked={settings.enabled} />
		<span>Bật phông nền ảnh phía sau dashboard</span>
	</label>

	<div class="field-grid">
		<label>
			<span>Nguồn ảnh</span>
			<select name="source">
				<option value="top" selected={settings.source === 'top'}>Được xem nhiều nhất</option>
				<option value="all" selected={settings.source === 'all'}>Tất cả ảnh đang hiện</option>
				<option value="random" selected={settings.source === 'random'}>Ngẫu nhiên</option>
				<option value="manual" selected={settings.source === 'manual'}>Chọn thủ công</option>
			</select>
		</label>

		<label>
			<span>Số lượng</span>
			<input type="number" name="count" min="6" max="60" step="1" value={settings.count} />
		</label>

		<label>
			<span>Độ mờ (px)</span>
			<input type="number" name="blur" min="0" max="40" step="1" value={settings.blur} />
		</label>

		<label>
			<span>Độ trong suốt</span>
			<input type="number" name="opacity" min="0" max="0.5" step="0.01" value={settings.opacity} />
		</label>

		<label>
			<span>Số cột</span>
			<input type="number" name="columns" min="3" max="10" step="1" value={settings.columns} />
		</label>
	</div>

	{#if settings.source === 'manual'}
		<label class="manual-picker">
			<span>Chọn ảnh làm nền (giữ Ctrl/Cmd để chọn nhiều)</span>
			<select name="selectedIds" multiple size="8">
				{#each imageOptions as item (item.id)}
					<option value={item.id} selected={settings.selectedIds.includes(item.id)}>{item.alt}</option>
				{/each}
			</select>
		</label>
	{/if}

	<button class="button" type="submit">Lưu giao diện nền</button>
</form>

<style>
	.backdrop-form {
		display: grid;
		gap: 1rem;
		border: 1px solid var(--border);
		border-radius: 18px;
		background: rgba(16, 16, 18, 0.78);
		padding: 1.1rem;
		backdrop-filter: blur(12px);
	}

	.toggle-row {
		display: flex;
		align-items: center;
		gap: 0.6rem;
		color: var(--text);
	}

	.field-grid {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 0.85rem;
	}

	.backdrop-form label {
		display: grid;
		gap: 0.4rem;
		color: var(--muted);
		font-size: 0.82rem;
	}

	.toggle-row span {
		font-size: 0.92rem;
	}

	select,
	input[type='number'] {
		width: 100%;
		border: 1px solid var(--border);
		border-radius: 12px;
		background: rgba(255, 255, 255, 0.04);
		color: var(--text);
		padding: 0.7rem 0.85rem;
		outline: none;
	}

	.manual-picker select {
		min-height: 10rem;
	}

	@media (min-width: 720px) {
		.field-grid {
			grid-template-columns: repeat(5, minmax(0, 1fr));
		}
	}
</style>
