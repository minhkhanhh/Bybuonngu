<script lang="ts">
	import { onMount } from 'svelte';
	import { fade } from 'svelte/transition';

	let visible = $state(true);

	onMount(() => {
		const timeout = window.setTimeout(() => {
			visible = false;
		}, 2000);

		return () => window.clearTimeout(timeout);
	});
</script>

{#if visible}
	<div class="intro" transition:fade={{ duration: 450 }}>
		<div class="intro-content">
			<p class="intro-kicker">Created by Bybuonngu</p>
			<h1 class="signature" aria-label="Bybuonngu">Bybuonngu</h1>
			<div class="signature-line" aria-hidden="true"></div>
			<p class="intro-copy">Ảnh & video theo cách riêng của Bybuonngu</p>
		</div>
		<button class="skip-intro" type="button" onclick={() => (visible = false)}>
			Bỏ qua intro
		</button>
	</div>
{/if}

<style>
	.intro {
		position: fixed;
		inset: 0;
		z-index: 100;
		display: grid;
		place-items: center;
		overflow: hidden;
		background: #000;
	}

	.intro-content {
		position: relative;
		padding: 2rem;
		text-align: center;
	}

	.intro-kicker {
		margin: 0 0 1rem;
		color: #8b8b93;
		font-size: 0.78rem;
		font-weight: 700;
		letter-spacing: 0.28em;
		text-transform: uppercase;
	}

	.signature {
		margin: 0;
		max-width: 100%;
		color: #fff;
		font-family: 'Great Vibes', 'Snell Roundhand', 'Brush Script MT', 'Segoe Script', cursive;
		font-size: clamp(2.75rem, 10vw, 8rem);
		font-weight: 400;
		line-height: 1.05;
		letter-spacing: 0.015em;
		white-space: nowrap;
		text-shadow:
			0 0 10px rgba(255, 255, 255, 0.5),
			0 0 28px rgba(212, 212, 216, 0.32),
			0 0 70px rgba(161, 161, 170, 0.2);
		clip-path: inset(0 100% 0 0);
		filter: blur(12px);
		opacity: 0.15;
		animation: signature-write 1.7s cubic-bezier(0.22, 0.65, 0.2, 1) 120ms forwards;
	}

	.signature-line {
		width: min(520px, 72vw);
		height: 1px;
		margin: 1.2rem auto 0;
		background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.75), transparent);
		box-shadow: 0 0 18px rgba(255, 255, 255, 0.32);
		transform: scaleX(0);
		transform-origin: left center;
		animation: line-reveal 800ms cubic-bezier(0.2, 0.75, 0.2, 1) 1500ms forwards;
	}

	.intro-copy {
		margin: 1.1rem 0 0;
		color: #8f8f96;
		font-size: 0.9rem;
		opacity: 0;
		animation: intro-copy-in 550ms ease 1350ms forwards;
	}

	.skip-intro {
		position: absolute;
		bottom: 2rem;
		left: 50%;
		border: 1px solid rgba(255, 255, 255, 0.14);
		border-radius: 999px;
		padding: 0.65rem 1rem;
		background: rgba(255, 255, 255, 0.04);
		color: #d4d4d8;
		cursor: pointer;
		transform: translateX(-50%);
		transition: background 180ms ease, border-color 180ms ease;
	}

	.skip-intro:hover {
		border-color: rgba(255, 255, 255, 0.3);
		background: rgba(255, 255, 255, 0.08);
	}

	@keyframes signature-write {
		from {
			clip-path: inset(0 100% 0 0);
			filter: blur(12px);
			opacity: 0.15;
			letter-spacing: 0.14em;
			transform: translateX(-12px);
		}

		to {
			clip-path: inset(0 0% 0 0);
			filter: blur(0);
			opacity: 1;
			letter-spacing: 0.015em;
			transform: translateX(0);
		}
	}

	@keyframes line-reveal {
		to {
			transform: scaleX(1);
		}
	}

	@keyframes intro-copy-in {
		to {
			opacity: 1;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.signature {
			clip-path: none;
			filter: none;
			animation: none;
			transform: none;
			opacity: 1;
		}

		.signature-line,
		.intro-copy {
			animation: none;
			transform: none;
			opacity: 1;
		}
	}
</style>
