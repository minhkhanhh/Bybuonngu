<script lang="ts">
	import { onMount } from 'svelte';
	import TiltCard from './TiltCard.svelte';
	import type { MediaItem } from '../media';

	let { item, onselect }: { item: MediaItem; onselect: (item: MediaItem) => void } = $props();

	let card: HTMLElement | undefined;

	onMount(() => {
		const video = card?.querySelector('video');
		if (!video) return;

		if (!('IntersectionObserver' in window)) {
			void video.play().catch(() => undefined);
			return;
		}

		const observer = new IntersectionObserver(
			(entries) => {
				for (const entry of entries) {
					if (entry.isIntersecting) {
						void video.play().catch(() => undefined);
					} else {
						video.pause();
					}
				}
			},
			{ rootMargin: '220px 0px' }
		);

		observer.observe(card as Element);

		return () => observer.disconnect();
	});

	function openMedia() {
		onselect(item);
	}

	function handleKeydown(event: KeyboardEvent) {
		if (event.key === 'Enter' || event.key === ' ') {
			event.preventDefault();
			openMedia();
		}
	}
</script>

<article class="media-card" bind:this={card} aria-label={item.alt}>
	<TiltCard>
		<div
			class="media-frame"
			style:aspect-ratio={`${item.width} / ${item.height}`}
			role="button"
			tabindex="0"
			aria-label={`Mở ${item.alt}`}
			onclick={openMedia}
			onkeydown={handleKeydown}
		>
			{#if item.kind === 'image'}
				<img src={item.src} alt={item.alt} width={item.width} height={item.height} loading="lazy" decoding="async" />
			{:else}
				<video
					src={item.src}
					width={item.width}
					height={item.height}
					muted
					loop
					playsinline
					preload="auto"
					aria-label={item.alt}
				></video>
			{/if}

			<span class="media-kind">{item.kind === 'image' ? 'Ảnh' : 'Video'}</span>
			<span class="media-zoom" aria-hidden="true">+</span>
		</div>
	</TiltCard>
</article>

<style>
	@property --led-angle {
		syntax: '<angle>';
		initial-value: 0deg;
		inherits: false;
	}

	.media-card {
		margin-bottom: 1.25rem;
		break-inside: avoid;
	}

	.media-frame {
		position: relative;
		overflow: hidden;
		border: 1px solid var(--border);
		border-radius: var(--radius);
		background: var(--surface);
		cursor: pointer;
		transition: border-color 220ms ease, box-shadow 220ms ease;
	}

	.media-frame:hover,
	.media-frame:focus-visible {
		border-color: rgba(255, 255, 255, 0.34);
		box-shadow:
			0 0 0 1px rgba(255, 255, 255, 0.3),
			0 0 16px rgba(255, 255, 255, 0.14),
			0 0 44px rgba(212, 212, 216, 0.12),
			0 24px 70px rgba(0, 0, 0, 0.48);
		outline: none;
	}

	.media-frame::before {
		content: '';
		position: absolute;
		inset: 0;
		z-index: 4;
		padding: 1px;
		border-radius: inherit;
		background: conic-gradient(
			from var(--led-angle, 0deg),
			transparent 0deg,
			rgba(255, 255, 255, 0.12) 45deg,
			rgba(255, 255, 255, 0.95) 95deg,
			rgba(255, 255, 255, 0.12) 145deg,
			transparent 195deg,
			transparent 360deg
		);
		-webkit-mask:
			linear-gradient(#fff 0 0) content-box,
			linear-gradient(#fff 0 0);
		-webkit-mask-composite: xor;
		mask:
			linear-gradient(#fff 0 0) content-box,
			linear-gradient(#fff 0 0);
		mask-composite: exclude;
		opacity: 0;
		pointer-events: none;
		transition: opacity 220ms ease;
	}

	.media-frame:hover::before,
	.media-frame:focus-visible::before {
		opacity: 1;
		animation: led-spin 1.15s linear infinite;
	}

	.media-frame img,
	.media-frame video {
		width: 100%;
		height: 100%;
		object-fit: cover;
		background: #000;
	}

	@keyframes led-spin {
		to {
			--led-angle: 360deg;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.media-frame:hover::before,
		.media-frame:focus-visible::before {
			animation: none;
		}
	}

	.media-kind {
		position: absolute;
		top: 0.85rem;
		left: 0.85rem;
		z-index: 2;
		border: 1px solid rgba(255, 255, 255, 0.12);
		border-radius: 999px;
		padding: 0.3rem 0.65rem;
		background: rgba(0, 0, 0, 0.48);
		color: rgba(255, 255, 255, 0.82);
		font-size: 0.7rem;
		font-weight: 700;
		letter-spacing: 0.12em;
		text-transform: uppercase;
		backdrop-filter: blur(10px);
	}

	.media-zoom {
		position: absolute;
		right: 0.85rem;
		bottom: 0.85rem;
		z-index: 2;
		display: grid;
		place-items: center;
		width: 2rem;
		height: 2rem;
		border: 1px solid rgba(255, 255, 255, 0.14);
		border-radius: 999px;
		background: rgba(0, 0, 0, 0.5);
		color: #fff;
		font-size: 1.25rem;
		line-height: 1;
		backdrop-filter: blur(10px);
		opacity: 0;
		transform: translateY(6px);
		transition: opacity 180ms ease, transform 180ms ease;
	}

	.media-frame:hover .media-zoom,
	.media-frame:focus-visible .media-zoom {
		opacity: 1;
		transform: translateY(0);
	}
</style>
