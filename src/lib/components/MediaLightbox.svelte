<script lang="ts">
	import type { MediaItem } from '../media';

	let {
		items,
		selectedId,
		onclose,
		onselect
	}: {
		items: MediaItem[];
		selectedId: string | null;
		onclose: () => void;
		onselect: (id: string) => void;
	} = $props();

	let panel = $state<HTMLElement | undefined>(undefined);
	let videoEl = $state<HTMLVideoElement | undefined>(undefined);

	let item = $derived(items.find((media) => media.id === selectedId) ?? null);
	let index = $derived(item ? items.findIndex((media) => media.id === item.id) : -1);

	$effect(() => {
		if (!item || !panel) return;

		document.body.style.overflow = 'hidden';
		panel.querySelector<HTMLButtonElement>('.lightbox-close')?.focus();

		if (item.kind === 'video' && videoEl) {
			videoEl.muted = false;
			void videoEl.play().catch(() => undefined);
		}

		return () => {
			document.body.style.overflow = '';
		};
	});

	function unmuteVideo() {
		if (!videoEl || !videoEl.muted) return;
		videoEl.muted = false;
		void videoEl.play().catch(() => undefined);
	}

	function selectOffset(offset: number) {
		if (!item || items.length === 0) return;
		const nextIndex = (index + offset + items.length) % items.length;
		const nextItem = items[nextIndex];
		if (nextItem) onselect(nextItem.id);
	}

	function handleKeydown(event: KeyboardEvent) {
		if (!item) return;

		if (event.key === 'Escape') {
			event.preventDefault();
			onclose();
		} else if (event.key === 'ArrowLeft') {
			event.preventDefault();
			selectOffset(-1);
		} else if (event.key === 'ArrowRight') {
			event.preventDefault();
			selectOffset(1);
		}
	}
</script>

<svelte:window onkeydown={handleKeydown} />

{#if item}
	<div class="lightbox" role="dialog" aria-modal="true" aria-label={item.alt}>
		<button class="lightbox-backdrop" type="button" aria-label="Đóng" onclick={onclose}></button>

		<section class="lightbox-panel" bind:this={panel}>
			<div class="lightbox-media">
				{#if item.kind === 'image'}
					<img src={item.src} alt={item.alt} width={item.width} height={item.height} />
				{:else}
					<video
						bind:this={videoEl}
						src={item.src}
						controls
						autoplay
						loop
						playsinline
						preload="metadata"
						aria-label={item.alt}
						onclick={unmuteVideo}
					></video>
				{/if}
			</div>

			<button class="lightbox-close" type="button" aria-label="Đóng" onclick={onclose}>×</button>

			{#if items.length > 1}
				<button class="lightbox-nav previous" type="button" aria-label="Media trước" onclick={() => selectOffset(-1)}>‹</button>
				<button class="lightbox-nav next" type="button" aria-label="Media tiếp theo" onclick={() => selectOffset(1)}>›</button>
			{/if}

			<p class="lightbox-caption">{item.alt} · {index + 1}/{items.length}</p>
		</section>
	</div>
{/if}

<style>
	.lightbox {
		position: fixed;
		inset: 0;
		z-index: 90;
		display: grid;
		place-items: center;
		padding: 1.25rem;
	}

	.lightbox-backdrop {
		position: absolute;
		inset: 0;
		border: 0;
		background: rgba(0, 0, 0, 0.84);
		backdrop-filter: blur(14px);
		cursor: pointer;
	}

	.lightbox-panel {
		position: relative;
		z-index: 1;
		display: grid;
		place-items: center;
		max-width: min(1100px, 100%);
		max-height: calc(100vh - 2.5rem);
	}

	.lightbox-media {
		display: grid;
		place-items: center;
		max-width: 100%;
		max-height: calc(100vh - 7rem);
		border: 1px solid var(--border-strong);
		border-radius: var(--radius);
		background: #000;
		overflow: hidden;
		box-shadow: 0 32px 100px rgba(0, 0, 0, 0.7);
	}

	.lightbox-media img,
	.lightbox-media video {
		max-width: 100%;
		max-height: calc(100vh - 7rem);
		width: auto;
		height: auto;
		object-fit: contain;
	}

	.lightbox-close,
	.lightbox-nav {
		position: absolute;
		display: grid;
		place-items: center;
		width: 2.75rem;
		height: 2.75rem;
		border: 1px solid rgba(255, 255, 255, 0.14);
		border-radius: 999px;
		background: rgba(10, 10, 11, 0.78);
		color: #fff;
		cursor: pointer;
		backdrop-filter: blur(12px);
		transition: background 160ms ease, border-color 160ms ease;
	}

	.lightbox-close:hover,
	.lightbox-nav:hover {
		border-color: rgba(255, 255, 255, 0.32);
		background: rgba(255, 255, 255, 0.12);
	}

	.lightbox-close {
		top: -3.5rem;
		right: 0;
		font-size: 1.7rem;
		line-height: 1;
	}

	.lightbox-nav {
		top: 50%;
		font-size: 2rem;
		line-height: 1;
		transform: translateY(-50%);
	}

	.lightbox-nav.previous {
		left: -3.75rem;
	}

	.lightbox-nav.next {
		right: -3.75rem;
	}

	.lightbox-caption {
		position: absolute;
		bottom: -2.7rem;
		left: 50%;
		width: max-content;
		max-width: 100%;
		margin: 0;
		color: var(--muted);
		font-size: 0.85rem;
		text-align: center;
		transform: translateX(-50%);
	}

	@media (max-width: 760px) {
		.lightbox {
			padding: 0.75rem;
		}

		.lightbox-close {
			top: 0.75rem;
			right: 0.75rem;
		}

		.lightbox-nav.previous {
			left: 0.75rem;
		}

		.lightbox-nav.next {
			right: 0.75rem;
		}

		.lightbox-caption {
			bottom: 0.75rem;
		}
	}
</style>
