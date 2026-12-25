<script lang="ts">
	import { untrack } from 'svelte';
	import type { GallerySettings } from '../../media';
	import { Button } from '../ui/button';
	import { Input } from '../ui/input';
	import { Label } from '../ui/label';
	import {
		Select,
		SelectContent,
		SelectItem,
		SelectTrigger,
		SelectValue
	} from '../ui/select';
	import { Switch } from '../ui/switch';

	let {
		settings,
		orderCount
	}: {
		settings: GallerySettings;
		orderCount: number;
	} = $props();

	let layout = $state(untrack(() => settings.layout));
	let swapMode = $state(untrack(() => settings.swapMode));

	function handleContinuousChange(checked: boolean) {
		if (checked) {
			swapMode = 'continuous';
		} else if (swapMode === 'continuous') {
			swapMode = 'none';
		}
	}

	function handleRandomChange(checked: boolean) {
		if (checked) {
			swapMode = 'random';
		} else if (swapMode === 'random') {
			swapMode = 'none';
		}
	}
</script>

<form class="mode-form" method="POST" action="?/updateGallery">
	<input type="hidden" name="swapMode" value={swapMode} />

	<div class="field-grid">
		<div class="field">
			<Label for="gallery-layout">Chế độ hiển thị</Label>
			<Select type="single" name="layout" bind:value={layout}>
				<SelectTrigger id="gallery-layout" class="w-full">
					<SelectValue placeholder="Chọn chế độ" />
				</SelectTrigger>
				<SelectContent>
					<SelectItem value="grid" label="Lưới ảnh">Lưới ảnh</SelectItem>
					<SelectItem value="filmstrip" label="Thước phim">Thước phim</SelectItem>
				</SelectContent>
			</Select>
		</div>

		{#if layout === 'grid'}
			<div class="field">
				<Label for="gallery-interval">Chu kỳ tráo đổi (giây)</Label>
				<Input
					id="gallery-interval"
					name="intervalSec"
					type="number"
					min="2"
					max="120"
					step="1"
					value={settings.intervalSec}
				/>
			</div>

			<div class="field span-2">
				<span class="field-label">Tráo đổi vị trí (chỉ 1 chế độ hoạt động)</span>
				<div class="switch-row">
					<label class="switch-item">
						<Switch
							checked={swapMode === 'continuous'}
							onCheckedChange={handleContinuousChange}
						/>
						<span>Tráo đổi liên tục — mỗi chu kỳ đổi 1 cặp vị trí</span>
					</label>
					<label class="switch-item">
						<Switch
							checked={swapMode === 'random'}
							onCheckedChange={handleRandomChange}
						/>
						<span>Xáo trộn ngẫu nhiên — mỗi chu kỳ xáo lại toàn bộ</span>
					</label>
				</div>
			</div>
		{:else}
			<div class="field">
				<Label for="filmstrip-speed">Tốc độ chạy (giây/vòng)</Label>
				<Input
					id="filmstrip-speed"
					name="filmstripSpeedSec"
					type="number"
					min="10"
					max="180"
					step="1"
					value={settings.filmstripSpeedSec}
				/>
			</div>

			<div class="field">
				<Label for="filmstrip-rows">Số dải film</Label>
				<Input
					id="filmstrip-rows"
					name="filmstripRows"
					type="number"
					min="1"
					max="5"
					step="1"
					value={settings.filmstripRows}
				/>
			</div>

			<div class="field">
				<Label for="filmstrip-media">Loại media</Label>
				<Select type="single" name="filmstripMedia" value={settings.filmstripMedia}>
					<SelectTrigger id="filmstrip-media" class="w-full">
						<SelectValue placeholder="Chọn loại media" />
					</SelectTrigger>
					<SelectContent>
						<SelectItem value="images" label="Chỉ ảnh">Chỉ ảnh</SelectItem>
						<SelectItem value="all" label="Ảnh + video">Ảnh + video</SelectItem>
					</SelectContent>
				</Select>
			</div>
		{/if}
	</div>

	<div class="form-actions">
		<Button type="submit">Lưu chế độ hiển thị</Button>
	</div>
</form>

<div class="shuffle-box">
	<form method="POST" action="?/shuffleGallery" onsubmit={(event) => {
		if (!confirm('Xáo trộn ngẫu nhiên vị trí toàn bộ ảnh/video trên trang chính một lần?')) {
			event.preventDefault();
		}
	}}>
		<div>
			<strong>Tráo đổi ngẫu nhiên 1 lần</strong>
			<p>
				Xáo trộn thứ tự {orderCount > 0 ? 'toàn bộ' : 'tất cả'} media đang hiển thị trên trang chính ngay lập tức.
				Thứ tự mới được lưu và áp dụng cho mọi khách truy cập.
			</p>
		</div>
		<Button type="submit" variant="outline">Tráo đổi ngay</Button>
	</form>
</div>

<style>
	.mode-form {
		display: grid;
		gap: 1rem;
		border: 1px solid var(--border);
		border-radius: 18px;
		background: rgba(16, 16, 18, 0.78);
		padding: 1.1rem;
		backdrop-filter: blur(12px);
	}

	.field-grid {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 0.85rem;
	}

	.field {
		display: grid;
		gap: 0.4rem;
		align-content: start;
	}

	.field.span-2 {
		grid-column: span 2;
	}

	.field-label {
		color: var(--muted);
		font-size: 0.82rem;
	}

	.switch-row {
		display: grid;
		gap: 0.6rem;
	}

	.switch-item {
		display: flex;
		align-items: center;
		gap: 0.65rem;
		color: var(--text);
		font-size: 0.9rem;
		cursor: pointer;
	}

	.form-actions {
		display: flex;
		justify-content: flex-end;
	}

	.shuffle-box {
		margin-top: 1rem;
		border: 1px solid var(--border);
		border-radius: 18px;
		background: rgba(16, 16, 18, 0.78);
		padding: 1.1rem;
		backdrop-filter: blur(12px);
	}

	.shuffle-box form {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
	}

	.shuffle-box strong {
		display: block;
		margin-bottom: 0.25rem;
	}

	.shuffle-box p {
		margin: 0;
		max-width: 560px;
		color: var(--muted);
		font-size: 0.85rem;
	}

	@media (max-width: 720px) {
		.field-grid {
			grid-template-columns: 1fr;
		}

		.field.span-2 {
			grid-column: auto;
		}
	}
</style>
