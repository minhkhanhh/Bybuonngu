<script lang="ts">
	let {
		stats
	}: {
		stats: {
			totalMedia: number;
			visibleMedia: number;
			hiddenMedia: number;
			totalMediaViews: number;
			visitorsToday: number;
			visitorsLast7Days: number;
		};
	} = $props();

	const cards = $derived([
		{ label: 'Tổng media', value: stats.totalMedia },
		{ label: 'Đang hiển thị', value: stats.visibleMedia },
		{ label: 'Đã ẩn', value: stats.hiddenMedia },
		{ label: 'Lượt xem media', value: stats.totalMediaViews },
		{ label: 'Visitor hôm nay', value: stats.visitorsToday },
		{ label: 'Visitor 7 ngày', value: stats.visitorsLast7Days }
	]);
</script>

<div class="stats-grid">
	{#each cards as card (card.label)}
		<div class="stat-card">
			<strong>{card.value}</strong>
			<span>{card.label}</span>
		</div>
	{/each}
</div>

<style>
	.stats-grid {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 0.85rem;
	}

	.stat-card {
		border: 1px solid var(--border);
		border-radius: 18px;
		background: rgba(16, 16, 18, 0.78);
		padding: 1rem 1.1rem;
		backdrop-filter: blur(12px);
	}

	.stat-card strong {
		display: block;
		font-size: clamp(1.6rem, 4vw, 2.3rem);
		letter-spacing: -0.04em;
		line-height: 1;
	}

	.stat-card span {
		display: block;
		margin-top: 0.45rem;
		color: var(--muted);
		font-size: 0.82rem;
	}

	@media (min-width: 760px) {
		.stats-grid {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
	}

	@media (min-width: 1100px) {
		.stats-grid {
			grid-template-columns: repeat(6, minmax(0, 1fr));
		}
	}
</style>
