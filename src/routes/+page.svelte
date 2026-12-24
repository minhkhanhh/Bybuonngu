<script lang="ts">
	import { trackEvent } from '../lib/analytics-client';
	import type { MediaItem, MediaKind } from '../lib/media';
	import Intro from '../lib/components/Intro.svelte';
	import MediaGrid from '../lib/components/MediaGrid.svelte';
	import MediaLightbox from '../lib/components/MediaLightbox.svelte';

	type Filter = 'all' | MediaKind;

	let { data } = $props();

	const filters: { value: Filter; label: string }[] = [
		{ value: 'all', label: 'Tất cả' },
		{ value: 'image', label: 'Ảnh' },
		{ value: 'video', label: 'Video' }
	];

	let filter = $state<Filter>('all');
	let selectedId = $state<string | null>(null);
	let mediaItems = $derived(data.mediaItems);

	let imageCount = $derived(mediaItems.filter((item) => item.kind === 'image').length);
	let videoCount = $derived(mediaItems.filter((item) => item.kind === 'video').length);
	let filteredItems = $derived(
		filter === 'all' ? mediaItems : mediaItems.filter((item) => item.kind === filter)
	);

	function selectMedia(item: MediaItem) {
		selectedId = item.id;
		trackEvent('media_view', item.id);
	}

	function selectLightboxMedia(id: string) {
		selectedId = id;
		trackEvent('media_view', id);
	}
</script>

<svelte:head>
	<title>Bybuonngu — Ảnh & Video</title>
	<meta name="description" content="Bybuonngu - Ảnh & Video của By" />
</svelte:head>

<Intro />

<section class="hero container">
	<p class="eyebrow">Bybuonngu / By's most memorable moments</p>
	<h1>Nơi những kí ức<br />được giữ lại.</h1>
	<p class="hero-copy">
		Một không gian tối giản để xem ảnh và video — nơi từng khoảnh khắc được sắp xếp lại bằng ánh sáng, chuyển động và khoảng lặng.
	</p>
	<div class="hero-meta" aria-label="Thống kê media">
		<span>{mediaItems.length} media</span>
		<span>{imageCount} ảnh</span>
		<span>{videoCount} video</span>
	</div>
</section>

<section class="gallery-section container" aria-labelledby="gallery-title">
	<div class="gallery-heading">
		<div>
			<p class="eyebrow">Gallery</p>
			<h2 id="gallery-title">Bộ sưu tập</h2>
		</div>
		<div class="filters" role="group" aria-label="Lọc media">
			{#each filters as option (option.value)}
				<button
					type="button"
					class={['filter-button', filter === option.value && 'active']}
					aria-pressed={filter === option.value}
					onclick={() => (filter = option.value)}
				>
					{option.label}
				</button>
			{/each}
		</div>
	</div>

	<MediaGrid items={filteredItems} onselect={selectMedia} />
</section>

<MediaLightbox
	items={filteredItems}
	selectedId={selectedId}
	onclose={() => (selectedId = null)}
	onselect={selectLightboxMedia}
/>

<style>
	.hero {
		padding: clamp(4.5rem, 12vw, 8.5rem) 0 3.5rem;
	}

	.hero h1 {
		max-width: 820px;
		margin: 0;
		font-size: clamp(3rem, 9vw, 7rem);
		font-weight: 650;
		letter-spacing: -0.06em;
		line-height: 0.95;
	}

	.hero-copy {
		max-width: 620px;
		margin: 1.75rem 0 0;
		color: var(--muted);
		font-size: clamp(1rem, 2vw, 1.15rem);
	}

	.hero-meta {
		display: flex;
		flex-wrap: wrap;
		gap: 0.65rem;
		margin-top: 2rem;
	}

	.hero-meta span {
		border: 1px solid var(--border);
		border-radius: 999px;
		padding: 0.45rem 0.85rem;
		background: rgba(255, 255, 255, 0.035);
		color: var(--muted);
		font-size: 0.8rem;
	}

	.gallery-section {
		padding-bottom: 7rem;
	}

	.gallery-heading {
		display: flex;
		align-items: flex-end;
		justify-content: space-between;
		gap: 2rem;
		margin-bottom: 2rem;
	}

	.gallery-heading h2 {
		margin: 0;
		font-size: clamp(2rem, 5vw, 3.5rem);
		font-weight: 650;
		letter-spacing: -0.05em;
	}

	.filters {
		display: flex;
		gap: 0.4rem;
		border: 1px solid var(--border);
		border-radius: 999px;
		padding: 0.3rem;
		background: rgba(255, 255, 255, 0.025);
	}

	.filter-button {
		border: 0;
		border-radius: 999px;
		padding: 0.55rem 1rem;
		background: transparent;
		color: var(--muted);
		cursor: pointer;
		transition: color 160ms ease, background 160ms ease;
	}

	.filter-button:hover {
		color: var(--text);
	}

	.filter-button.active {
		background: rgba(255, 255, 255, 0.12);
		color: #fff;
	}

	@media (max-width: 720px) {
		.gallery-heading {
			align-items: flex-start;
			flex-direction: column;
		}
	}
</style>
