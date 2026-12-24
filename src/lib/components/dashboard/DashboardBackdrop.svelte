<script lang="ts">
	import type { BackdropSettings, MediaItem } from '../../media';

	let {
		settings,
		items
	}: {
		settings: BackdropSettings;
		items: MediaItem[];
	} = $props();

	let visibleItems = $derived(settings.enabled ? items.slice(0, settings.count) : []);
</script>

{#if visibleItems.length > 0}
	<div
		class="dashboard-backdrop"
		aria-hidden="true"
		style:opacity={settings.opacity}
		style:filter={`blur(${settings.blur}px)`}
		style:grid-template-columns={`repeat(${settings.columns}, minmax(0, 1fr))`}
	>
		{#each visibleItems as item (item.id)}
			{#if item.kind === 'image'}
				<img src={item.src} alt="" loading="lazy" draggable="false" style:aspect-ratio={`${item.width} / ${item.height}`} />
			{/if}
		{/each}
	</div>
{/if}

<style>
	.dashboard-backdrop {
		position: fixed;
		inset: 0;
		z-index: 0;
		display: grid;
		gap: 0.75rem;
		padding: 1rem;
		overflow: hidden;
		pointer-events: none;
	}

	.dashboard-backdrop img {
		width: 100%;
		height: 100%;
		min-height: 0;
		object-fit: cover;
		border-radius: 14px;
		opacity: 0.9;
	}
</style>
