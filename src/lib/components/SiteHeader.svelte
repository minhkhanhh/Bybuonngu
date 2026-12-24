<script lang="ts">
	import { page } from '$app/state';
	import LogoMark from './LogoMark.svelte';

	const links = [
		{ href: '/', label: 'Gallery' },
		{ href: '/about', label: 'Giới thiệu' }
	];

	let pathname = $derived(page.url.pathname);
</script>

<header class="site-header">
	<a class="brand" href="/" aria-label="Bybuonngu — trang chủ"><LogoMark /></a>
	<nav class="site-nav" aria-label="Điều hướng chính">
		{#each links as link (link.href)}
			<a href={link.href} class={pathname === link.href ? 'active' : undefined} aria-current={pathname === link.href ? 'page' : undefined}>
				{link.label}
			</a>
		{/each}
	</nav>
</header>
