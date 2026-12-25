<script lang="ts">
	import { onMount } from 'svelte';
	import {
		formatDuration,
		formatRelativeTime,
		placementClass,
		queueLabel,
		rankIconUrl,
		roundLabel,
		setLabel,
		tftIcon,
		type TftMatch,
		type TftProfile
	} from '../tft';

	let { tft }: { tft: TftProfile | null } = $props();

	const PAGE_SIZE = 10;
	let page = $state(1);
	let mounted = $state(false);
	onMount(() => {
		mounted = true;
	});

	let totalPages = $derived(tft ? Math.max(1, Math.ceil(tft.matches.length / PAGE_SIZE)) : 1);
	let pageMatches = $derived(
		tft ? tft.matches.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE) : []
	);
	let pageNumbers = $derived.by(() => {
		const pages: (number | '…')[] = [];
		const push = (p: number | '…') => {
			if (pages[pages.length - 1] !== p) pages.push(p);
		};
		for (let p = 1; p <= totalPages; p++) {
			if (p === 1 || p === totalPages || Math.abs(p - page) <= 1) push(p);
			else if (pages[pages.length - 1] !== '…') push('…');
		}
		return pages;
	});

	function goToPage(p: number) {
		page = Math.min(Math.max(1, p), totalPages);
	}
	let currentSet = $derived(tft?.sets.find((s) => s.isCurrent) ?? tft?.sets[0] ?? null);

	function unitSortKey(unit: { cost: number | null; name: string }) {
		return -(unit.cost ?? 0);
	}

	function sortedUnits(match: TftMatch) {
		return [...match.units].sort(
			(a, b) => unitSortKey(a) - unitSortKey(b) || a.apiName.localeCompare(b.apiName)
		);
	}

	function matchTime(timestamp: number): string {
		if (!mounted) return new Date(timestamp).toISOString().slice(0, 16).replace('T', ' ');
		return formatRelativeTime(timestamp);
	}

	function formatNum(n: number | null | undefined): string {
		if (n == null) return '—';
		if (n >= 1000) return `${(n / 1000).toFixed(1).replace(/\.0$/, '')}k`;
		return String(n);
	}

	function pct(rate: number): string {
		return `${(rate * 100).toFixed(1)}%`;
	}

	function lpDeltaLabel(delta: number | null): string {
		if (delta == null) return '';
		const sign = delta > 0 ? '+' : delta < 0 ? '−' : '±';
		return `${sign}${Math.abs(delta)}`;
	}

	const chart = $derived.by(() => {
		const pts = tft?.lpHistory ?? [];
		if (pts.length < 2) return null;
		const w = 640;
		const h = 150;
		const padX = 6;
		const padY = 14;
		const vals = pts.map((p) => p.lp);
		const min = Math.min(...vals);
		const max = Math.max(...vals);
		const range = max - min || 1;
		const stepX = (w - padX * 2) / (pts.length - 1);
		const coords = pts.map((p, i) => {
			const x = padX + i * stepX;
			const y = h - padY - ((p.lp - min) / range) * (h - padY * 2);
			return { x, y };
		});
		const line = coords.map((c) => `${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(' ');
		const area = `M ${padX},${h - padY} L ${line.replace(/ /g, ' L ')} L ${w - padX},${h - padY} Z`;
		return { line, area, min, max, w, h };
	});

	function viNumber(n: number): string {
		return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
	}

	function serverTopPercent(): string | null {
		if (!tft?.player.serverRank || !tft.player.serverTotal) return null;
		const pctValue = (tft.player.serverRank / tft.player.serverTotal) * 100;
		return `Top ${pctValue.toFixed(1)}%`;
	}
</script>

{#if tft}
	<section class="tft-section container" aria-labelledby="tft-title">
		<div class="tft-heading">
			<div>
				<p class="eyebrow">TFT / Teamfight Tactics</p>
				<h2 id="tft-title">Lịch sử TFT</h2>
			</div>
			<a class="tft-link" href={tft.player.profileUrl} target="_blank" rel="noopener noreferrer">
				MetaTFT ↗
			</a>
		</div>

		<article class="tft-player card">
			<div class="player-main">
				<img class="player-icon" src={tft.player.profileIconUrl} alt="" loading="lazy" />
				<div class="player-id">
					<h3>{tft.player.name}<span class="tagline">#{tft.player.tagline}</span></h3>
					<p class="player-sub">
						{tft.player.rankText}
						{#if tft.player.rankNumeric != null}
							· {tft.player.rankNumeric} LP
						{/if}
						· {tft.player.numGames} trận
					</p>
					{#if tft.player.peakText}
						<p class="player-peak">Peak: {tft.player.peakText}</p>
					{/if}
				</div>
				{#if rankIconUrl(tft.player.rankText)}
					<img class="rank-icon" src={rankIconUrl(tft.player.rankText)} alt="rank" loading="lazy" />
				{/if}
			</div>
			{#if tft.player.serverRank}
				<p class="server-rank">
					Rank #{viNumber(tft.player.serverRank)}
					{#if tft.player.serverTotal}
						/ {viNumber(tft.player.serverTotal)}
						{#if serverTopPercent()}
							· {serverTopPercent()} server VN
						{/if}
					{/if}
				</p>
			{/if}
		</article>

		<div class="tft-stats">
			<div class="stat-card">
				<span class="stat-value">{tft.stats.avgPlace.toFixed(2)}</span>
				<span class="stat-label">Avg Place</span>
				<span class="stat-sub">{tft.stats.games} games</span>
			</div>
			<div class="stat-card">
				<span class="stat-value">{pct(tft.stats.top4Rate)}</span>
				<span class="stat-label">Top 4</span>
				<span class="stat-sub">{Math.round(tft.stats.top4Rate * tft.stats.games)} games</span>
			</div>
			<div class="stat-card">
				<span class="stat-value">{pct(tft.stats.winRate)}</span>
				<span class="stat-label">Win</span>
				<span class="stat-sub">{Math.round(tft.stats.winRate * tft.stats.games)} games</span>
			</div>
		</div>

		{#if currentSet}
			<article class="tft-card">
				<div class="card-heading">
					<h3>LP History · {currentSet.label}</h3>
					<span class="card-hint">{currentSet.ratingText ?? ''}</span>
				</div>
				{#if chart}
					<svg
						class="lp-chart"
						viewBox={`0 0 ${chart.w} ${chart.h}`}
						preserveAspectRatio="none"
						role="img"
						aria-label="Biểu đồ LP history"
					>
						<path class="lp-area" d={chart.area} />
						<polyline class="lp-line" points={chart.line} fill="none" />
					</svg>
					<div class="lp-scale">
						<span>{chart.min} LP</span>
						<span>{chart.max} LP</span>
					</div>
				{:else}
					<p class="empty-note">Chưa đủ dữ liệu LP.</p>
				{/if}
			</article>
		{/if}

		{#if tft.sets.length > 1}
			<div class="set-chips" aria-label="Rating theo set">
				{#each tft.sets as s (s.set)}
					<div class={['set-chip', s.isCurrent && 'current']} title={s.peakText ?? ''}>
						<strong>{s.label}</strong>
						<span>{s.ratingText ?? '—'}{#if s.numGames} · {s.numGames} games{/if}</span>
					</div>
				{/each}
			</div>
		{/if}

		<div class="match-history">
			<div class="card-heading">
				<h3>Match History</h3>
				<span class="card-hint">{tft.matches.length} trận</span>
			</div>

			{#each pageMatches as match (match.id)}
				<article class="match-card" style:content-visibility="auto">
					<div class="match-top">
						<span class="placement {placementClass(match.placement)}">{match.placement || '—'}</span>
						<div class="match-info">
							<p class="match-line">
								<strong>{queueLabel(match.queueId)}</strong>
								<span>{matchTime(match.timestamp)}</span>
							</p>
							<p class="match-line dim">
								{#if formatDuration(match.durationSec)}
									{formatDuration(match.durationSec)}
								{/if}
								{#if roundLabel(match.lastRound)}
									· {roundLabel(match.lastRound)}
								{/if}
								{#if match.patch}
									· {match.patch}
								{/if}
							</p>
						</div>
						{#if match.lpAfter != null}
							<div class="match-lp">
								<span class="lp-after">{match.lpAfter} LP</span>
								{#if match.lpDelta != null}
									<span class={['lp-delta', match.lpDelta < 0 ? 'neg' : 'pos']}>
										{lpDeltaLabel(match.lpDelta)} LP
									</span>
								{/if}
							</div>
						{/if}
					</div>

					{#if sortedUnits(match).length}
						<div class="unit-grid">
							{#each sortedUnits(match) as unit, unitIndex (unit.apiName + '-' + unitIndex)}
								<div class="unit-cell" title="{unit.name}{unit.cost ? ` · ${unit.cost} cost` : ''}">
									<div class="unit-icon-wrap">
										<img
											class="unit-icon"
											src={tftIcon('champions', unit.apiName)}
											alt={unit.name}
											loading="lazy"
											onerror={(e) => ((e.currentTarget as HTMLImageElement).style.display = 'none')}
										/>
										{#if unit.stars > 1}
											<span class="stars">{'★'.repeat(unit.stars)}</span>
										{/if}
									</div>
									{#if unit.items.length}
										<div class="item-row">
											{#each unit.items.slice(0, 3) as item, itemIndex (item.apiName + '-' + itemIndex)}
												<img
													class="item-icon"
													src={tftIcon('items', item.apiName)}
													alt={item.name}
													title={item.name}
													loading="lazy"
													onerror={(e) => ((e.currentTarget as HTMLImageElement).style.display = 'none')}
												/>
											{/each}
										</div>
									{/if}
								</div>
							{/each}
						</div>
					{/if}

					{#if match.traits.length || match.augments.length}
						<div class="match-tags">
							{#each match.traits as trait, traitIndex (trait.apiName + '-' + traitIndex)}
								<img
									class="trait-icon"
									src={tftIcon('traits', trait.apiName)}
									alt={trait.name}
									title="{trait.name}{trait.breakpoint ? ` ${trait.breakpoint}` : ''}"
									loading="lazy"
									onerror={(e) => ((e.currentTarget as HTMLImageElement).style.display = 'none')}
								/>
							{/each}
							{#each match.augments as aug, augIndex (aug.apiName + '-' + augIndex)}
								<img
									class="trait-icon augment"
									src={tftIcon('augments', aug.apiName)}
									alt={aug.name}
									title={aug.name}
									loading="lazy"
									onerror={(e) => ((e.currentTarget as HTMLImageElement).style.display = 'none')}
								/>
							{/each}
						</div>
					{/if}

					{#if match.level != null || match.damage != null || match.eliminations != null}
						<p class="match-stats">
							{#if match.level != null}Lv {match.level}{/if}
							{#if match.damage != null}· DMG {formatNum(match.damage)}{/if}
							{#if match.eliminations != null}· Elim {match.eliminations}{/if}
						</p>
					{/if}
				</article>
			{/each}

			{#if totalPages > 1}
				<nav class="pagination" aria-label="Phân trang trận đấu">
					<button
						type="button"
						class="page-btn"
						disabled={page <= 1}
						onclick={() => goToPage(page - 1)}
						aria-label="Trang trước"
					>
						‹
					</button>
					{#each pageNumbers as p, pageIndex (pageIndex)}
						{#if p === '…'}
							<span class="page-ellipsis">…</span>
						{:else}
							<button
								type="button"
								class={['page-btn', p === page && 'active']}
								aria-current={p === page ? 'page' : undefined}
								onclick={() => goToPage(p)}
							>
								{p}
							</button>
						{/if}
					{/each}
					<button
						type="button"
						class="page-btn"
						disabled={page >= totalPages}
						onclick={() => goToPage(page + 1)}
						aria-label="Trang sau"
					>
						›
					</button>
				</nav>
			{/if}
		</div>

		{#if tft.unitStats.length}
			<article class="tft-card">
				<div class="card-heading">
					<h3>Unit Stats</h3>
					<span class="card-hint">{setLabel(currentSet?.set ?? '')} · Ranked</span>
				</div>
				<div class="unit-table-wrap">
					<table class="unit-table">
						<thead>
							<tr>
								<th>Unit</th>
								<th>Games</th>
								<th>Avg Place</th>
								<th>Win Rate</th>
								<th>Top 4</th>
								<th>LP</th>
							</tr>
						</thead>
						<tbody>
							{#each tft.unitStats as unit (unit.apiName)}
								<tr>
									<td>
										<span class="unit-name-cell">
											<img
												class="unit-icon-sm"
												src={tftIcon('champions', unit.apiName)}
												alt=""
												loading="lazy"
												onerror={(e) => ((e.currentTarget as HTMLImageElement).style.display = 'none')}
											/>
											{unit.name}
										</span>
									</td>
									<td>{unit.games}</td>
									<td>{unit.avgPlace.toFixed(2)}</td>
									<td>{pct(unit.win)}</td>
									<td>{pct(unit.top4)}</td>
									<td class={unit.lpDelta < 0 ? 'neg' : 'pos'}>
										{unit.lpDelta > 0 ? '+' : ''}{unit.lpDelta}
									</td>
								</tr>
							{/each}
						</tbody>
					</table>
				</div>
			</article>
		{/if}
	</section>
{/if}

<style>
	.tft-section {
		padding-bottom: 7rem;
	}

	.tft-heading {
		display: flex;
		align-items: flex-end;
		justify-content: space-between;
		gap: 2rem;
		margin-bottom: 2rem;
	}

	.tft-heading h2 {
		margin: 0;
		font-size: clamp(2rem, 5vw, 3.5rem);
		font-weight: 650;
		letter-spacing: -0.05em;
	}

	.tft-link {
		color: var(--muted);
		font-size: 0.85rem;
		border: 1px solid var(--border);
		border-radius: 999px;
		padding: 0.45rem 0.95rem;
		transition: color 180ms ease, border-color 180ms ease;
		white-space: nowrap;
	}

	.tft-link:hover {
		color: var(--text);
		border-color: var(--border-strong);
	}

	.card {
		background: var(--surface);
		border: 1px solid var(--border);
		border-radius: var(--radius);
	}

	.tft-player {
		padding: 1.4rem 1.5rem;
		margin-bottom: 1.25rem;
	}

	.player-main {
		display: flex;
		align-items: center;
		gap: 1.1rem;
	}

	.player-icon {
		width: 64px;
		height: 64px;
		border-radius: 14px;
		border: 1px solid var(--border);
		background: var(--surface-strong);
		object-fit: cover;
		flex-shrink: 0;
	}

	.player-id {
		min-width: 0;
	}

	.player-id h3 {
		margin: 0;
		font-size: 1.35rem;
		font-weight: 650;
		letter-spacing: -0.02em;
	}

	.tagline {
		color: var(--muted);
		font-weight: 500;
	}

	.player-sub {
		margin: 0.2rem 0 0;
		color: var(--muted);
		font-size: 0.9rem;
	}

	.player-peak {
		margin: 0.15rem 0 0;
		color: var(--faint);
		font-size: 0.8rem;
	}

	.rank-icon {
		width: 44px;
		height: 44px;
		margin-left: auto;
		flex-shrink: 0;
	}

	.server-rank {
		margin: 1rem 0 0;
		padding-top: 0.9rem;
		border-top: 1px solid var(--border);
		color: var(--faint);
		font-size: 0.82rem;
	}

	.tft-stats {
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		gap: 1rem;
		margin-bottom: 1.25rem;
	}

	.stat-card {
		display: flex;
		flex-direction: column;
		gap: 0.15rem;
		background: var(--surface);
		border: 1px solid var(--border);
		border-radius: var(--radius);
		padding: 1.1rem 1.25rem;
	}

	.stat-value {
		font-size: clamp(1.6rem, 3vw, 2.2rem);
		font-weight: 700;
		letter-spacing: -0.04em;
		line-height: 1;
	}

	.stat-label {
		color: var(--muted);
		font-size: 0.85rem;
		font-weight: 600;
	}

	.stat-sub {
		color: var(--faint);
		font-size: 0.75rem;
	}

	.tft-card {
		background: var(--surface);
		border: 1px solid var(--border);
		border-radius: var(--radius);
		padding: 1.25rem 1.4rem;
		margin-bottom: 1.25rem;
	}

	.card-heading {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: 1rem;
		margin-bottom: 1rem;
	}

	.card-heading h3 {
		margin: 0;
		font-size: 1.05rem;
		font-weight: 650;
		letter-spacing: -0.02em;
	}

	.card-hint {
		color: var(--faint);
		font-size: 0.78rem;
	}

	.lp-chart {
		width: 100%;
		height: 150px;
		display: block;
	}

	.lp-line {
		stroke: var(--text);
		stroke-width: 1.6;
		stroke-linejoin: round;
		stroke-linecap: round;
		opacity: 0.9;
	}

	.lp-area {
		fill: rgba(255, 255, 255, 0.07);
	}

	.lp-scale {
		display: flex;
		justify-content: space-between;
		color: var(--faint);
		font-size: 0.72rem;
		margin-top: 0.35rem;
	}

	.empty-note {
		margin: 0;
		color: var(--faint);
		font-size: 0.85rem;
	}

	.set-chips {
		display: flex;
		flex-wrap: wrap;
		gap: 0.6rem;
		margin-bottom: 1.5rem;
	}

	.set-chip {
		display: flex;
		flex-direction: column;
		gap: 0.1rem;
		border: 1px solid var(--border);
		border-radius: 12px;
		padding: 0.55rem 0.85rem;
		background: rgba(255, 255, 255, 0.02);
		min-width: 110px;
	}

	.set-chip.current {
		border-color: var(--border-strong);
		background: rgba(255, 255, 255, 0.05);
	}

	.set-chip strong {
		font-size: 0.8rem;
		font-weight: 650;
	}

	.set-chip span {
		color: var(--faint);
		font-size: 0.72rem;
	}

	.match-history {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
		margin-bottom: 1.5rem;
	}

	.match-card {
		background: var(--surface);
		border: 1px solid var(--border);
		border-radius: var(--radius);
		padding: 1rem 1.2rem;
	}

	.match-top {
		display: flex;
		align-items: center;
		gap: 0.9rem;
	}

	.placement {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 44px;
		height: 44px;
		border-radius: 12px;
		font-size: 1.25rem;
		font-weight: 750;
		letter-spacing: -0.03em;
		flex-shrink: 0;
		border: 1px solid var(--border);
	}

	.placement.p1 {
		background: rgba(255, 255, 255, 0.92);
		color: #050505;
		border-color: transparent;
	}

	.placement.top4 {
		background: rgba(255, 255, 255, 0.22);
		color: var(--text);
	}

	.placement.bottom4 {
		background: rgba(255, 255, 255, 0.07);
		color: var(--muted);
	}

	.match-info {
		min-width: 0;
		flex: 1;
	}

	.match-line {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: 0.45rem;
		margin: 0;
		font-size: 0.88rem;
	}

	.match-line.dim {
		color: var(--faint);
		font-size: 0.76rem;
		margin-top: 0.15rem;
	}

	.match-lp {
		display: flex;
		flex-direction: column;
		align-items: flex-end;
		gap: 0.1rem;
		flex-shrink: 0;
	}

	.lp-after {
		font-size: 0.82rem;
		font-weight: 600;
		color: var(--text);
	}

	.lp-delta {
		font-size: 0.78rem;
		font-weight: 600;
	}

	.lp-delta.pos {
		color: var(--text);
		opacity: 0.85;
	}

	.lp-delta.neg {
		color: var(--faint);
	}

	.unit-grid {
		display: flex;
		flex-wrap: wrap;
		gap: 0.55rem;
		margin-top: 0.9rem;
	}

	.unit-cell {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.25rem;
	}

	.unit-icon-wrap {
		position: relative;
		width: 44px;
		height: 44px;
	}

	.unit-icon {
		width: 44px;
		height: 44px;
		border-radius: 10px;
		border: 1px solid var(--border);
		background: var(--surface-strong);
		object-fit: cover;
	}

	.stars {
		position: absolute;
		right: -2px;
		bottom: -3px;
		font-size: 9px;
		line-height: 1;
		color: var(--text);
		text-shadow: 0 1px 2px rgba(0, 0, 0, 0.9);
		letter-spacing: -1px;
	}

	.item-row {
		display: flex;
		gap: 2px;
		height: 14px;
	}

	.item-icon {
		width: 14px;
		height: 14px;
		border-radius: 3px;
		border: 1px solid var(--border);
		background: var(--surface-strong);
		object-fit: cover;
	}

	.match-tags {
		display: flex;
		flex-wrap: wrap;
		gap: 0.3rem;
		margin-top: 0.7rem;
	}

	.trait-icon {
		width: 24px;
		height: 24px;
		border-radius: 6px;
		border: 1px solid var(--border);
		background: var(--surface-strong);
		object-fit: cover;
	}

	.trait-icon.augment {
		border-radius: 50%;
	}

	.match-stats {
		margin: 0.7rem 0 0;
		color: var(--faint);
		font-size: 0.74rem;
	}

	.pagination {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 0.4rem;
		margin-top: 0.4rem;
	}

	.page-btn {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		min-width: 2.4rem;
		height: 2.4rem;
		border: 1px solid var(--border);
		border-radius: 10px;
		background: rgba(255, 255, 255, 0.03);
		color: var(--muted);
		font-size: 0.85rem;
		font-weight: 600;
		cursor: pointer;
		transition: color 180ms ease, border-color 180ms ease, background 180ms ease;
		padding: 0 0.5rem;
	}

	.page-btn:hover:not(:disabled):not(.active) {
		color: var(--text);
		border-color: var(--border-strong);
		background: rgba(255, 255, 255, 0.07);
	}

	.page-btn.active {
		background: rgba(255, 255, 255, 0.9);
		color: #050505;
		border-color: transparent;
	}

	.page-btn:disabled {
		opacity: 0.35;
		cursor: default;
	}

	.page-ellipsis {
		color: var(--faint);
		padding: 0 0.2rem;
	}

	.unit-table-wrap {
		overflow-x: auto;
	}

	.unit-table {
		width: 100%;
		border-collapse: collapse;
		font-size: 0.82rem;
	}

	.unit-table th {
		text-align: left;
		color: var(--faint);
		font-weight: 600;
		font-size: 0.72rem;
		text-transform: uppercase;
		letter-spacing: 0.06em;
		padding: 0.45rem 0.75rem;
		border-bottom: 1px solid var(--border);
		white-space: nowrap;
	}

	.unit-table td {
		padding: 0.55rem 0.75rem;
		border-bottom: 1px solid var(--border);
		color: var(--muted);
		white-space: nowrap;
	}

	.unit-table tbody tr:last-child td {
		border-bottom: none;
	}

	.unit-table tbody tr:hover td {
		color: var(--text);
		background: rgba(255, 255, 255, 0.02);
	}

	.unit-name-cell {
		display: inline-flex;
		align-items: center;
		gap: 0.55rem;
		color: var(--text);
		font-weight: 500;
	}

	.unit-icon-sm {
		width: 24px;
		height: 24px;
		border-radius: 6px;
		border: 1px solid var(--border);
		background: var(--surface-strong);
		object-fit: cover;
	}

	.unit-table td.pos {
		color: var(--text);
	}

	.unit-table td.neg {
		color: var(--faint);
	}

	@media (max-width: 720px) {
		.tft-heading {
			align-items: flex-start;
			flex-direction: column;
			gap: 1rem;
		}

		.tft-stats {
			grid-template-columns: 1fr;
		}

		.match-lp {
			align-items: flex-start;
		}

		.unit-grid {
			gap: 0.4rem;
		}
	}
</style>
