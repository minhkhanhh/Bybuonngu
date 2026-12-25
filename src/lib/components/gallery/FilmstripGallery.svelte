<script lang="ts">
	import type { MediaItem } from '../../media';

	let {
		items,
		speedSec,
		rows,
		onselect
	}: {
		items: MediaItem[];
		speedSec: number;
		rows: number;
		onselect: (item: MediaItem) => void;
	} = $props();

	let columnItems = $derived.by(() => {
		const count = Math.max(1, Math.min(rows, items.length || 1));
		const result: MediaItem[][] = Array.from({ length: count }, () => []);
		items.forEach((item, index) => result[index % count].push(item));
		return result.filter((column) => column.length > 0);
	});

	let maxColumnLength = $derived(Math.max(1, ...columnItems.map((column) => column.length)));

	function columnDuration(column: MediaItem[]) {
		return Math.max(8, speedSec * (column.length / maxColumnLength));
	}

	function handleTileEnter(event: MouseEvent) {
		const tile = event.currentTarget as HTMLElement;
		const video = tile.querySelector('video');
		video?.play().catch(() => undefined);
	}

	function handleTileLeave(event: MouseEvent) {
		const tile = event.currentTarget as HTMLElement;
		const video = tile.querySelector('video');
		video?.pause();
	}
</script>

{#if items.length === 0}
	<div class="empty-state">
		<p>Chưa có media nào trong mục này.</p>
	</div>
{:else}
	<div class="filmstrip-gallery">
		{#each columnItems as column, columnIndex (columnIndex)}
			<div
				class={['filmstrip-column', columnIndex % 2 === 1 && 'reverse', columnIndex % 2 === 1 && 'offset']}
				style:margin-top={columnIndex % 2 === 1 ? 'clamp(2rem, 7vh, 4.5rem)' : '0'}
			>
				<div class="filmstrip-track" style:animation-duration={`${columnDuration(column)}s`}>
					<div class="filmstrip-inner">
						{#each [0, 1] as copy (copy)}
							<div class="filmstrip-copy">
								{#each column as item (item.id)}
									<button
										type="button"
										class="film-frame"
										style:aspect-ratio={`${item.width} / ${item.height}`}
										aria-label={item.alt}
										onclick={() => onselect(item)}
										onmouseenter={handleTileEnter}
										onmouseleave={handleTileLeave}
									>
										{#if item.kind === 'image'}
											<img src={item.src} alt="" loading="lazy" draggable="false" />
										{:else}
											<video src={item.src} muted loop playsinline preload="metadata"></video>
										{/if}
									</button>
								{/each}
							</div>
						{/each}
					</div>
				</div>
			</div>
		{/each}
	</div>
{/if}

<style>
	.filmstrip-gallery {
		display: flex;
		gap: 1.1rem;
		align-items: flex-start;
		overflow: hidden;
		padding-block: 0.75rem;
	}

	.filmstrip-column {
		flex: 1 1 0;
		min-width: 0;
		height: clamp(480px, 78vh, 860px);
		overflow: hidden;
		border-inline: 1px solid rgba(255, 255, 255, 0.1);
		background:
			linear-gradient(90deg, rgba(255, 255, 255, 0.03), rgba(0, 0, 0, 0.25)),
			#0b0b0c;
		padding-block: 0.55rem;
	}

	.filmstrip-track {
		display: flex;
		flex-direction: column;
		width: 100%;
		height: max-content;
		animation: filmstrip-scroll var(--film-duration, 40s) linear infinite;
		will-change: transform;
	}

	.filmstrip-column.reverse .filmstrip-track {
		animation-direction: reverse;
	}

	.filmstrip-inner {
		display: flex;
		flex-direction: column;
		padding-block: 0.45rem;
	}

	.filmstrip-copy {
		display: flex;
		flex-direction: column;
		gap: 0.9rem;
		padding-bottom: 0.9rem;
	}

	.film-frame {
		position: relative;
		display: block;
		width: 100%;
		height: auto;
		border: 1px solid rgba(255, 255, 255, 0.14);
		border-radius: 8px;
		background: #000;
		overflow: hidden;
		cursor: pointer;
		padding: 0;
		flex: 0 0 auto;
	}

	.film-frame::before,
	.film-frame::after {
		content: '';
		position: absolute;
		top: 0;
		bottom: 0;
		width: 9px;
		background-image: repeating-linear-gradient(
			180deg,
			rgba(255, 255, 255, 0.22) 0 7px,
			transparent 7px 15px
		);
		background-size: 100% 15px;
		background-repeat: repeat-y;
		background-color: rgba(0, 0, 0, 0.55);
		z-index: 2;
	}

	.film-frame::before {
		left: 0;
	}

	.film-frame::after {
		right: 0;
	}

	.film-frame img,
	.film-frame video {
		width: 100%;
		height: 100%;
		object-fit: cover;
		display: block;
	}

	.film-frame:hover {
		border-color: rgba(255, 255, 255, 0.4);
	}

	.empty-state {
		border: 1px dashed var(--border-strong);
		border-radius: var(--radius);
		padding: 4rem 2rem;
		color: var(--muted);
		text-align: center;
	}

	@keyframes filmstrip-scroll {
		from {
			transform: translateY(0);
		}
		to {
			transform: translateY(-50%);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.filmstrip-track {
			animation: none;
		}
	}
</style>
