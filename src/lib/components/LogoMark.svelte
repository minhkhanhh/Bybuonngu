<script lang="ts">
	import logo from '#lib/assets/LogoBy.png';

	let { compact = false }: { compact?: boolean } = $props();
</script>

<span class={compact ? 'logo-mark logo-mark--compact' : 'logo-mark'} style={`--logo-url: url("${logo}");`}>
	<span class="logo-halo" aria-hidden="true"></span>
	<img src={logo} alt="Bybuonngu" />
</span>

<style>
	.logo-mark {
		position: relative;
		display: inline-flex;
		align-items: center;
		isolation: isolate;
	}

	.logo-halo {
		position: absolute;
		inset: -18% -8%;
		z-index: -1;
		background: linear-gradient(135deg, rgba(255, 255, 255, 0.95), rgba(212, 212, 216, 0.35) 48%, rgba(255, 255, 255, 0.8));
		-webkit-mask-image: var(--logo-url);
		mask-image: var(--logo-url);
		-webkit-mask-size: contain;
		mask-size: contain;
		-webkit-mask-repeat: no-repeat;
		mask-repeat: no-repeat;
		-webkit-mask-position: center;
		mask-position: center;
		filter: blur(16px);
		opacity: 0.36;
		transform: scale(1.05);
		animation: logo-halo-pulse 3.6s ease-in-out infinite;
		pointer-events: none;
	}

	.logo-mark img {
		position: relative;
		z-index: 1;
		display: block;
		height: 38px;
		width: auto;
		filter:
			drop-shadow(0 0 5px rgba(255, 255, 255, 0.55))
			drop-shadow(0 0 14px rgba(212, 212, 216, 0.28))
			drop-shadow(0 0 34px rgba(161, 161, 170, 0.14));
		transition: filter 220ms ease;
	}

	.logo-mark:hover img {
		filter:
			drop-shadow(0 0 8px rgba(255, 255, 255, 0.75))
			drop-shadow(0 0 22px rgba(212, 212, 216, 0.4))
			drop-shadow(0 0 54px rgba(161, 161, 170, 0.22));
	}

	.logo-mark--compact img {
		height: 30px;
	}

	.logo-mark--compact .logo-halo {
		inset: -22% -10%;
		filter: blur(12px);
	}

	@keyframes logo-halo-pulse {
		0%,
		100% {
			opacity: 0.3;
			transform: scale(1.04);
		}

		50% {
			opacity: 0.52;
			transform: scale(1.1);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.logo-halo {
			animation: none;
			opacity: 0.42;
		}
	}
</style>
