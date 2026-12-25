<script lang="ts">
	import MediaCard from './MediaCard.svelte';
	import type { MediaItem } from '../media';

	let { items, onselect }: { items: MediaItem[]; onselect: (item: MediaItem) => void } = $props();
</script>

{#if items.length === 0}
	<div class="empty-state">
		<p>Chưa có media nào trong mục này.</p>
	</div>
{:else}
	<div class="media-grid">
		{#each items as item (item.id)}
			<MediaCard {item} {onselect} />
		{/each}
	</div>
{/if}

<style>
	.media-grid {
		columns: 240px;
		column-gap: 1rem;
	}

	.empty-state {
		border: 1px dashed var(--border-strong);
		border-radius: var(--radius);
		padding: 4rem 2rem;
		color: var(--muted);
		text-align: center;
	}
</style>
