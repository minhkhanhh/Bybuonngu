<script lang="ts">
	import { page } from '$app/state';
	import LogoMark from '../LogoMark.svelte';
	import { Button } from '../ui/button';

	const links = [
		{ href: '#overview', label: 'Tổng quan' },
		{ href: '#media', label: 'Media' },
		{ href: '#display', label: 'Chế độ' },
		{ href: '#appearance', label: 'Giao diện' },
		{ href: '#security', label: 'Mật khẩu' }
	];

	let pathname = $derived(page.url.pathname);
	let isDashboard = $derived(pathname.startsWith('/bydashboard'));
</script>

{#if isDashboard}
	<header class="site-header">
		<a class="brand" href="/" aria-label="Bybuonngu — trang chủ"><LogoMark /></a>
		<nav class="site-nav" aria-label="Điều hướng dashboard">
			{#each links as link (link.href)}
				<a href={link.href}>{link.label}</a>
			{/each}
			<Button href="/" variant="ghost" size="sm">Trang chủ</Button>
			<form method="POST" action="?/logout">
				<Button type="submit" variant="secondary" size="sm">Đăng xuất</Button>
			</form>
		</nav>
	</header>
{:else}
	<header class="site-header">
		<a class="brand" href="/" aria-label="Bybuonngu — trang chủ"><LogoMark /></a>
		<nav class="site-nav" aria-label="Điều hướng chính">
			<a href="/" class={pathname === '/' ? 'active' : undefined} aria-current={pathname === '/' ? 'page' : undefined}>Gallery</a>
			<a href="/about" class={pathname === '/about' ? 'active' : undefined} aria-current={pathname === '/about' ? 'page' : undefined}>Giới thiệu</a>
		</nav>
	</header>
{/if}
