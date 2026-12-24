<script lang="ts">
	import type { LayoutProps } from './$types';
	import '../app.css';
	import favicon from '#lib/assets/Byfavicon.png';
	import CursorGlow from '../lib/components/CursorGlow.svelte';
	import SiteHeader from '../lib/components/SiteHeader.svelte';
	import VisitTracker from '../lib/components/VisitTracker.svelte';
	import LogoMark from '../lib/components/LogoMark.svelte';

	let { children }: LayoutProps = $props();
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
	<link rel="apple-touch-icon" href={favicon} />
	<meta name="theme-color" content="#050505" />
</svelte:head>

<CursorGlow />
<VisitTracker />
<SiteHeader />

<main class="page-shell">
	{@render children()}
</main>

<footer class="site-footer">
	<div class="footer-brand">
		<LogoMark compact />
		<p>© {new Date().getFullYear()} Bybuonngu</p>
	</div>
	<p>Ảnh & video — dark portfolio</p>
</footer>
