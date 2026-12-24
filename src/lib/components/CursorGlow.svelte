<script lang="ts">
	import { onMount } from 'svelte';

	onMount(() => {
		const root = document.documentElement;

		function updateGlow(event: PointerEvent) {
			root.style.setProperty('--mouse-x', `${event.clientX}px`);
			root.style.setProperty('--mouse-y', `${event.clientY}px`);
		}

		window.addEventListener('pointermove', updateGlow, { passive: true });

		return () => window.removeEventListener('pointermove', updateGlow);
	});
</script>

<div class="cursor-glow" aria-hidden="true"></div>

<style>
	.cursor-glow {
		position: fixed;
		inset: 0;
		z-index: 0;
		pointer-events: none;
		background:
			radial-gradient(
				560px circle at var(--mouse-x, 50vw) var(--mouse-y, 50vh),
				rgba(161, 161, 170, 0.16),
				rgba(161, 161, 170, 0.07) 34%,
				transparent 68%
			),
			radial-gradient(
				220px circle at var(--mouse-x, 50vw) var(--mouse-y, 50vh),
				rgba(228, 228, 231, 0.12),
				transparent 72%
			);
	}

	@media (hover: none), (pointer: coarse) {
		.cursor-glow {
			display: none;
		}
	}
</style>
