<script lang="ts">
	import { flip } from 'svelte/animate';
	import MediaCard from '../MediaCard.svelte';
	import type { GallerySwapMode, MediaItem } from '../../media';

	let {
		items,
		mode,
		intervalSec,
		onselect
	}: {
		items: MediaItem[];
		mode: Exclude<GallerySwapMode, 'none'>;
		intervalSec: number;
		onselect: (item: MediaItem) => void;
	} = $props();

	let order = $state<MediaItem[] | null>(null);

	$effect(() => {
		void items;
		order = null;
	});

	$effect(() => {
		if (items.length < 2) return;
		if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

		const interval = window.setInterval(() => {
			const base = order ?? items;
			if (base.length < 2) return;

			if (mode === 'continuous') {
				const next = [...base];
				const a = Math.floor(Math.random() * next.length);
				let b = Math.floor(Math.random() * next.length);
				if (a === b) b = (b + 1) % next.length;
				[next[a], next[b]] = [next[b], next[a]];
				order = next;
			} else {
				const next = [...base];
				for (let index = next.length - 1; index > 0; index -= 1) {
					const swapIndex = Math.floor(Math.random() * (index + 1));
					[next[index], next[swapIndex]] = [next[swapIndex], next[index]];
				}
				order = next;
			}
		}, intervalSec * 1000);

		return () => window.clearInterval(interval);
	});

	let displayItems = $derived(order ?? items);
</script>

{#if displayItems.length === 0}
	<div class="empty-state">
		<p>Chưa có media nào trong mục này.</p>
	</div>
{:else}
	<div class="swap-grid">
		{#each displayItems as item (item.id)}
			<div class="swap-item" animate:flip={{ duration: 650, easing: (t) => t * (2 - t) }}>
				<MediaCard {item} {onselect} />
			</div>
		{/each}
	</div>
{/if}

<style>
	.swap-grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(230px, 1fr));
		gap: 1.25rem;
	}

	.swap-item {
		min-width: 0;
	}

	.empty-state {
		border: 1px dashed var(--border-strong);
		border-radius: var(--radius);
		padding: 4rem 2rem;
		color: var(--muted);
		text-align: center;
	}
</style>
