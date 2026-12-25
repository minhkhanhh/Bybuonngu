<script lang="ts">
	import { untrack } from 'svelte';
	import type { AdminMediaItem, BackdropSettings } from '../../media';
	import { Button } from '../ui/button';
	import { Input } from '../ui/input';
	import { Label } from '../ui/label';
	import { Switch } from '../ui/switch';

	let {
		settings,
		media
	}: {
		settings: BackdropSettings;
		media: AdminMediaItem[];
	} = $props();

	let enabled = $state(untrack(() => settings.enabled));
	let imageOptions = $derived(media.filter((item) => item.kind === 'image' && item.visible));
</script>

<form class="backdrop-form" method="POST" action="?/updateBackdrop">
	<input type="hidden" name="enabled" value={enabled ? 'on' : ''} />

	<label class="toggle-row">
		<Switch bind:checked={enabled} />
		<span>Bật phông nền ảnh phía sau dashboard</span>
	</label>

	<div class="field-grid">
		<div class="field">
			<Label for="backdrop-source">Nguồn ảnh</Label>
			<select id="backdrop-source" name="source">
				<option value="top" selected={settings.source === 'top'}>Được xem nhiều nhất</option>
				<option value="all" selected={settings.source === 'all'}>Tất cả ảnh đang hiện</option>
				<option value="random" selected={settings.source === 'random'}>Ngẫu nhiên</option>
				<option value="manual" selected={settings.source === 'manual'}>Chọn thủ công</option>
			</select>
		</div>

		<div class="field">
			<Label for="backdrop-count">Số lượng</Label>
			<Input id="backdrop-count" name="count" type="number" min="6" max="60" step="1" value={settings.count} />
		</div>

		<div class="field">
			<Label for="backdrop-blur">Độ mờ (px)</Label>
			<Input id="backdrop-blur" name="blur" type="number" min="0" max="40" step="1" value={settings.blur} />
		</div>

		<div class="field">
			<Label for="backdrop-opacity">Độ trong suốt</Label>
			<Input id="backdrop-opacity" name="opacity" type="number" min="0" max="0.5" step="0.01" value={settings.opacity} />
		</div>

		<div class="field">
			<Label for="backdrop-columns">Số cột</Label>
			<Input id="backdrop-columns" name="columns" type="number" min="3" max="10" step="1" value={settings.columns} />
		</div>
	</div>

	{#if settings.source === 'manual'}
		<div class="field">
			<Label for="backdrop-manual">Chọn ảnh làm nền (giữ Ctrl/Cmd để chọn nhiều)</Label>
			<select id="backdrop-manual" name="selectedIds" multiple size="8">
				{#each imageOptions as item (item.id)}
					<option value={item.id} selected={settings.selectedIds.includes(item.id)}>{item.alt}</option>
				{/each}
			</select>
		</div>
	{/if}

	<div class="form-actions">
		<Button type="submit">Lưu giao diện nền</Button>
	</div>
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
		cursor: pointer;
	}

	.toggle-row span {
		font-size: 0.92rem;
	}

	.field-grid {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 0.85rem;
	}

	.field {
		display: grid;
		gap: 0.4rem;
	}

	select {
		width: 100%;
		border: 1px solid var(--border);
		border-radius: 12px;
		background: rgba(255, 255, 255, 0.04);
		color: var(--text);
		padding: 0.7rem 0.85rem;
		font: inherit;
		font-size: 0.9rem;
		outline: none;
	}

	select[multiple] {
		min-height: 10rem;
	}

	.form-actions {
		display: flex;
		justify-content: flex-end;
	}

	@media (min-width: 720px) {
		.field-grid {
			grid-template-columns: repeat(5, minmax(0, 1fr));
		}
	}
</style>
