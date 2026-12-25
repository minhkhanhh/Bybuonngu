<script lang="ts">
	import { onMount } from 'svelte';
	import type { BackdropSettings, MediaItem } from '../../media';

	let {
		settings,
		items
	}: {
		settings: BackdropSettings;
		items: MediaItem[];
	} = $props();

	let pointerX = $state(0);
	let pointerY = $state(0);
	let reducedMotion = $state(false);

	const maxTiles = 48;

	onMount(() => {
		reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

		function handlePointerMove(event: PointerEvent) {
			pointerX = (event.clientX / window.innerWidth - 0.5) * 2;
			pointerY = (event.clientY / window.innerHeight - 0.5) * 2;
		}

		window.addEventListener('pointermove', handlePointerMove, { passive: true });
		return () => window.removeEventListener('pointermove', handlePointerMove);
	});

	let visibleItems = $derived(settings.enabled ? items.slice(0, Math.min(settings.count, maxTiles)) : []);

	function hashId(id: string) {
		let hash = 0;
		for (let index = 0; index < id.length; index += 1) {
			hash = (hash * 31 + id.charCodeAt(index)) >>> 0;
		}
		return hash;
	}

	function rand(id: string, salt: number, min: number, max: number) {
		const value = ((hashId(id) ^ (salt * 2654435761)) >>> 0) / 4294967295;
		return min + value * (max - min);
	}

	function tileStyle(item: MediaItem, index: number) {
		const left = rand(item.id, 1, 2, 94);
		const top = rand(item.id, 2, 2, 90);
		const width = rand(item.id, 3, 130, 280);
		const duration = rand(item.id, 4, 16, 34);
		const delay = rand(item.id, 5, -duration, 0);
		const driftX = rand(item.id, 6, -46, 46);
		const driftY = rand(item.id, 7, -40, 40);
		const rotate = rand(item.id, 8, -7, 7);

		return [
			`left:${left}%`,
			`top:${top}%`,
			`width:${width}px`,
			`aspect-ratio:${item.width} / ${item.height}`,
			`--drift-x:${driftX}px`,
			`--drift-y:${driftY}px`,
			`--rotate:${rotate}deg`,
			`animation-duration:${duration}s`,
			`animation-delay:${delay}s`,
			`z-index:${index % 3}`
		].join(';');
	}
</script>

{#if visibleItems.length > 0}
	<div
		class={['dashboard-backdrop', !reducedMotion && 'animated']}
		aria-hidden="true"
		style:opacity={settings.opacity}
		style:filter={`blur(${settings.blur}px)`}
		style:--parallax-x={`${pointerX * 14}px`}
		style:--parallax-y={`${pointerY * 10}px`}
	>
		{#each visibleItems as item, index (item.id)}
			{#if item.kind === 'image'}
				<img
					class="backdrop-tile"
					src={item.src}
					alt=""
					loading="lazy"
					draggable="false"
					style={tileStyle(item, index)}
				/>
			{/if}
		{/each}
	</div>
{/if}

<style>
	.dashboard-backdrop {
		position: fixed;
		inset: 0;
		z-index: 0;
		overflow: hidden;
		pointer-events: none;
		transform: translate(var(--parallax-x, 0px), var(--parallax-y, 0px));
		transition: transform 0.6s ease-out;
	}

	.backdrop-tile {
		position: absolute;
		height: auto;
		object-fit: cover;
		border-radius: 14px;
		opacity: 0.9;
	}

	.dashboard-backdrop.animated .backdrop-tile {
		animation-name: backdrop-drift;
		animation-timing-function: ease-in-out;
		animation-iteration-count: infinite;
		animation-direction: alternate;
	}

	@keyframes backdrop-drift {
		from {
			transform: translate(0, 0) rotate(0deg);
		}
		to {
			transform: translate(var(--drift-x), var(--drift-y)) rotate(var(--rotate));
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.dashboard-backdrop {
			transition: none;
		}
	}
</style>
