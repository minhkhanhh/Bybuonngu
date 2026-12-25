<script lang="ts">
	import { untrack } from 'svelte';
	import { invalidateAll } from '$app/navigation';
	import { Switch } from '../ui/switch';

	let { enabled: initialEnabled }: { enabled: boolean } = $props();

	let enabled = $state(untrack(() => initialEnabled));
	let formEl = $state<HTMLFormElement | null>(null);
	let pending = $state(false);
	let saveError = $state(false);

	$effect(() => {
		enabled = initialEnabled;
		saveError = false;
	});

	async function handleChange(checked: boolean) {
		const previous = enabled;
		enabled = checked;
		saveError = false;
		pending = true;

		if (formEl) {
			const hidden = formEl.querySelector<HTMLInputElement>('input[name="enabled"]');
			if (hidden) hidden.value = checked ? '1' : '0';
			try {
				const res = await fetch('?/toggleTft', {
					method: 'POST',
					body: new FormData(formEl),
					headers: { 'x-sveltekit-action': 'true' }
				});
				const result = (await res.json()) as { type?: string };
				if (result.type !== 'success' && result.type !== 'redirect') {
					throw new Error('action failed');
				}
			} catch {
				enabled = previous;
				saveError = true;
			}
		}

		pending = false;
		await invalidateAll();
	}
</script>

<form
	bind:this={formEl}
	class="tft-toggle"
	method="POST"
	action="?/toggleTft"
	onsubmit={(event) => event.preventDefault()}
>
	<input type="hidden" name="enabled" value={enabled ? '1' : '0'} />
	<div class="tft-toggle-row">
		<div>
			<strong>Hiển thị lịch sử TFT</strong>
			<p>
				Khi bật, phần “Lịch sử TFT” (thống kê và lịch sử trận đấu MetaTFT) sẽ hiển thị ở cuối
				trang chính. Khi tắt, toàn bộ phần này được ẩn với khách truy cập.
			</p>
			{#if saveError}
				<p class="save-error" role="alert">Lưu thất bại, vui lòng thử lại.</p>
			{/if}
		</div>
		<div class="toggle-side">
			<span class="toggle-state">{enabled ? 'Đang bật' : 'Đang tắt'}</span>
			<Switch checked={enabled} disabled={pending} onCheckedChange={handleChange} aria-label="Bật/tắt lịch sử TFT" />
		</div>
	</div>
</form>

<style>
	.tft-toggle {
		border: 1px solid var(--border);
		border-radius: 18px;
		background: rgba(16, 16, 18, 0.78);
		padding: 1.1rem;
		backdrop-filter: blur(12px);
	}

	.tft-toggle-row {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
		flex-wrap: wrap;
	}

	.tft-toggle-row strong {
		display: block;
		margin-bottom: 0.25rem;
	}

	.tft-toggle-row p {
		margin: 0;
		max-width: 560px;
		color: var(--muted);
		font-size: 0.85rem;
	}

	.save-error {
		color: #fca5a5;
	}

	.toggle-side {
		display: flex;
		align-items: center;
		gap: 0.65rem;
	}

	.toggle-state {
		color: var(--muted);
		font-size: 0.82rem;
		white-space: nowrap;
	}
</style>
