<script lang="ts">
	import type { TopMediaItem } from '../../media';

	let { items }: { items: TopMediaItem[] } = $props();

	let maxViews = $derived(Math.max(1, ...items.map((item) => item.views)));
</script>

<div class="top-list">
	{#if items.length === 0}
		<p class="empty">Chưa có lượt xem nào.</p>
	{:else}
		{#each items as item, index (item.id)}
			<article class="top-item">
				<span class="rank">{index + 1}</span>
				<div class="thumb" style:aspect-ratio={`${item.width} / ${item.height}`}>
					{#if item.kind === 'image'}
						<img src={item.src} alt={item.alt} loading="lazy" />
					{:else}
						<video src={item.src} muted playsinline preload="metadata"></video>
					{/if}
				</div>
				<div class="info">
					<strong>{item.alt}</strong>
					<span>{item.views} lượt xem</span>
					<div class="meter"><span style:width={`${(item.views / maxViews) * 100}%`}></span></div>
				</div>
			</article>
		{/each}
	{/if}
</div>

<style>
	.top-list {
		display: grid;
		gap: 0.75rem;
	}

	.empty {
		margin: 0;
		color: var(--muted);
	}

	.top-item {
		display: grid;
		grid-template-columns: 2rem 64px 1fr;
		gap: 0.85rem;
		align-items: center;
		border: 1px solid var(--border);
		border-radius: 16px;
		background: rgba(16, 16, 18, 0.78);
		padding: 0.7rem;
		backdrop-filter: blur(12px);
	}

	.rank {
		color: var(--faint);
		font-size: 0.85rem;
		text-align: center;
	}

	.thumb {
		overflow: hidden;
		border-radius: 10px;
		background: #000;
	}

	.thumb img,
	.thumb video {
		width: 100%;
		height: 100%;
		object-fit: cover;
	}

	.info {
		min-width: 0;
	}

	.info strong {
		display: block;
		overflow: hidden;
		font-size: 0.92rem;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.info span {
		color: var(--muted);
		font-size: 0.78rem;
	}

	.meter {
		height: 5px;
		margin-top: 0.55rem;
		overflow: hidden;
		border-radius: 999px;
		background: rgba(255, 255, 255, 0.08);
	}

	.meter span {
		display: block;
		height: 100%;
		border-radius: inherit;
		background: rgba(255, 255, 255, 0.75);
	}
</style>
