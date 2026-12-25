<script lang="ts">
	import { page } from '$app/state';
	import BackdropSettings from '../../lib/components/dashboard/BackdropSettings.svelte';
	import DashboardBackdrop from '../../lib/components/dashboard/DashboardBackdrop.svelte';
	import GalleryModeSettings from '../../lib/components/dashboard/GalleryModeSettings.svelte';
	import LoginPanel from '../../lib/components/dashboard/LoginPanel.svelte';
	import MediaManager from '../../lib/components/dashboard/MediaManager.svelte';
	import SecurityPanel from '../../lib/components/dashboard/SecurityPanel.svelte';
	import StatsCards from '../../lib/components/dashboard/StatsCards.svelte';
	import TopMediaList from '../../lib/components/dashboard/TopMediaList.svelte';
	import TftVisibilitySettings from '../../lib/components/dashboard/TftVisibilitySettings.svelte';
	import VisitorsChart from '../../lib/components/dashboard/VisitorsChart.svelte';

	let { data, form } = $props();

	let authedData = $derived(data.authed ? data : null);
	let formError = $derived((form as { error?: string } | null | undefined)?.error);
	let formField = $derived((form as { field?: string } | null | undefined)?.field);
	let loginError = $derived(formField === 'login' ? formError : undefined);
	let passwordError = $derived(formField === 'password' ? formError : undefined);
	let notice = $derived(page.url.searchParams.get('notice'));
	let noticeError = $derived(page.url.searchParams.get('error'));

	let noticeText = $derived(
		notice === 'uploaded'
			? 'Đã tải lên media.'
			: notice === 'deleted'
				? 'Đã xoá media.'
				: notice === 'updated'
					? 'Đã cập nhật media.'
					: notice === 'backdrop'
						? 'Đã lưu giao diện nền.'
						: notice === 'gallery'
							? 'Đã lưu chế độ hiển thị.'
							: notice === 'shuffled'
								? 'Đã xáo trộn vị trí media trên trang chính.'
								: null
	);
</script>

<svelte:head>
	<title>Dashboard — Bybuonngu</title>
	<meta name="robots" content="noindex,nofollow" />
</svelte:head>

{#if authedData}
	<DashboardBackdrop settings={authedData.backdrop.settings} items={authedData.backdrop.items} />

	<div class="dashboard-page container">
		{#if noticeText}
			<div class="notice" role="status">{noticeText}</div>
		{/if}
		{#if noticeError}
			<div class="notice error" role="alert">{noticeError}</div>
		{/if}

		<header class="dashboard-header" id="overview">
			<div>
				<p class="eyebrow">Bybuonngu / private</p>
				<h1>Dashboard</h1>
			</div>
			<div class="header-actions">
				<span>Xin chào, {authedData.user.username}</span>
			</div>
		</header>

		<div class="stats-spacing">
			<StatsCards stats={authedData.stats} />
		</div>

		<div class="analytics-grid">
			<section class="panel">
				<div class="panel-heading">
					<p class="eyebrow">Analytics</p>
					<h2>Lượt truy cập 30 ngày</h2>
				</div>
				<VisitorsChart data={authedData.dailyVisitors} />
			</section>

			<section class="panel">
				<div class="panel-heading">
					<p class="eyebrow">Top media</p>
					<h2>Được xem nhiều nhất</h2>
				</div>
				<TopMediaList items={authedData.topMedia} />
			</section>
		</div>

		<section class="panel" id="media">
			<div class="panel-heading">
				<p class="eyebrow">Media</p>
				<h2>Quản lý ảnh & video</h2>
			</div>
			<MediaManager items={authedData.media} />
		</section>

		<section class="panel" id="display">
			<div class="panel-heading">
				<p class="eyebrow">Display mode</p>
				<h2>Chế độ hiển thị trang chính</h2>
			</div>
			<GalleryModeSettings settings={authedData.gallery} orderCount={authedData.galleryOrderCount} />
		</section>

		<section class="panel" id="tft">
			<div class="panel-heading">
				<p class="eyebrow">TFT</p>
				<h2>Lịch sử TFT</h2>
			</div>
			<TftVisibilitySettings enabled={authedData.tftEnabled} />
		</section>

		<section class="panel" id="appearance">
			<div class="panel-heading">
				<p class="eyebrow">Appearance</p>
				<h2>Phông nền dashboard</h2>
			</div>
			<BackdropSettings settings={authedData.backdrop.settings} media={authedData.media} />
		</section>

		<section class="panel narrow" id="security">
			<SecurityPanel error={passwordError} />
		</section>
	</div>
{:else}
	<LoginPanel error={loginError} />
{/if}

<style>
	.dashboard-page {
		position: relative;
		z-index: 1;
		padding-block: 2.5rem 6rem;
	}

	.notice {
		margin-bottom: 1rem;
		border: 1px solid var(--border);
		border-radius: 14px;
		background: rgba(255, 255, 255, 0.06);
		color: var(--text);
		padding: 0.8rem 1rem;
		font-size: 0.9rem;
	}

	.notice.error {
		border-color: rgba(248, 113, 113, 0.35);
		background: rgba(248, 113, 113, 0.1);
		color: #fecaca;
	}

	.dashboard-header {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-end;
		justify-content: space-between;
		gap: 1.25rem;
		margin-bottom: 1.5rem;
		scroll-margin-top: 6rem;
	}

	.dashboard-header h1 {
		margin: 0;
		font-size: clamp(2.4rem, 7vw, 4.5rem);
		font-weight: 650;
		letter-spacing: -0.06em;
		line-height: 0.95;
	}

	.header-actions {
		display: flex;
		align-items: center;
		gap: 0.6rem;
		color: var(--muted);
		font-size: 0.9rem;
	}

	.stats-spacing {
		margin-bottom: 1.25rem;
	}

	.analytics-grid {
		display: grid;
		gap: 1.25rem;
		margin-bottom: 1.25rem;
	}

	.panel {
		border: 1px solid var(--border);
		border-radius: 22px;
		background: rgba(8, 8, 9, 0.72);
		padding: clamp(1rem, 3vw, 1.5rem);
		backdrop-filter: blur(16px);
		scroll-margin-top: 6rem;
	}

	.panel.narrow {
		max-width: 560px;
	}

	.panel-heading {
		margin-bottom: 1rem;
	}

	.panel-heading h2 {
		margin: 0;
		font-size: clamp(1.4rem, 3vw, 2rem);
		letter-spacing: -0.04em;
	}

	@media (min-width: 980px) {
		.analytics-grid {
			grid-template-columns: minmax(0, 1.4fr) minmax(320px, 0.8fr);
		}
	}
</style>
