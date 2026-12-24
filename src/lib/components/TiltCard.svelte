<script lang="ts">
	import { onMount, type Snippet } from 'svelte';

	let { children }: { children: Snippet } = $props();

	let element: HTMLDivElement;
	let reducedMotion = false;

	onMount(() => {
		reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
	});

	function handlePointerMove(event: PointerEvent) {
		if (!element || reducedMotion || event.pointerType !== 'mouse') return;

		const rect = element.getBoundingClientRect();
		const x = (event.clientX - rect.left) / rect.width;
		const y = (event.clientY - rect.top) / rect.height;
		const rotateX = (0.5 - y) * 8;
		const rotateY = (x - 0.5) * 10;

		element.style.setProperty('--tilt-glare-x', `${x * 100}%`);
		element.style.setProperty('--tilt-glare-y', `${y * 100}%`);
		element.style.transform = `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateZ(10px)`;
	}

	function resetTilt() {
		if (!element) return;
		element.style.transform = '';
		element.style.setProperty('--tilt-glare-x', '50%');
		element.style.setProperty('--tilt-glare-y', '50%');
	}
</script>

<div
	class="tilt-card"
	role="figure"
	bind:this={element}
	onpointermove={handlePointerMove}
	onpointerleave={resetTilt}
>
	{@render children()}
</div>

<style>
	.tilt-card {
		position: relative;
		display: block;
		width: 100%;
		transition: transform 180ms ease-out;
	}

	.tilt-card::after {
		content: '';
		position: absolute;
		inset: 0;
		z-index: 3;
		border-radius: inherit;
		background: radial-gradient(
			340px circle at var(--tilt-glare-x, 50%) var(--tilt-glare-y, 50%),
			rgba(255, 255, 255, 0.13),
			transparent 68%
		);
		opacity: 0;
		pointer-events: none;
		transition: opacity 220ms ease;
	}

	.tilt-card:hover::after,
	.tilt-card:focus-within::after {
		opacity: 0.55;
	}

	@media (prefers-reduced-motion: reduce) {
		.tilt-card {
			transition: none;
		}
	}
</style>
