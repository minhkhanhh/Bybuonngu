<script lang="ts">
	let { data }: { data: { day: string; visitors: number }[] } = $props();

	let maxVisitors = $derived(Math.max(1, ...data.map((point) => point.visitors)));

	function heightFor(visitors: number) {
		if (visitors <= 0) return 0;
		return Math.max(5, (visitors / maxVisitors) * 100);
	}
</script>

<div class="chart" role="img" aria-label="Biểu đồ visitor theo ngày">
	{#each data as point, index (point.day)}
		<div class="bar" title={`${point.day}: ${point.visitors} visitor`}>
			<div class="bar-track">
				<div class="bar-fill" style:height={`${heightFor(point.visitors)}%`}></div>
			</div>
			<span class="bar-label">{index % 5 === 0 || index === data.length - 1 ? point.day.slice(5) : ''}</span>
		</div>
	{/each}
</div>

<style>
	.chart {
		display: flex;
		align-items: stretch;
		gap: 5px;
		height: 190px;
		border: 1px solid var(--border);
		border-radius: 18px;
		background: rgba(16, 16, 18, 0.78);
		padding: 1rem;
		backdrop-filter: blur(12px);
	}

	.bar {
		flex: 1;
		display: flex;
		flex-direction: column;
		justify-content: flex-end;
		min-width: 0;
	}

	.bar-track {
		display: flex;
		align-items: flex-end;
		height: 145px;
		border-bottom: 1px solid var(--border);
	}

	.bar-fill {
		width: 100%;
		border-radius: 7px 7px 0 0;
		background: linear-gradient(180deg, rgba(255, 255, 255, 0.85), rgba(255, 255, 255, 0.22));
		transition: height 240ms ease;
	}

	.bar-label {
		height: 1.2rem;
		margin-top: 0.4rem;
		color: var(--faint);
		font-size: 0.62rem;
		text-align: center;
		white-space: nowrap;
		overflow: hidden;
	}
</style>
