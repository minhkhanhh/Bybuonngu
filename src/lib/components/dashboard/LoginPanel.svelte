<script lang="ts">
	import LogoMark from '../LogoMark.svelte';
	import { Button } from '../ui/button';
	import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
	import { Input } from '../ui/input';
	import { Label } from '../ui/label';

	let { error }: { error?: string } = $props();
</script>

<section class="login-panel container">
	<Card class="w-full max-w-[430px] rounded-3xl border-border/60 bg-[#101012]/80 shadow-2xl backdrop-blur-xl">
		<CardHeader>
			<LogoMark compact />
			<p class="eyebrow">Private area</p>
			<CardTitle>Dashboard</CardTitle>
			<CardDescription>Nhập mật khẩu để quản lý media và xem thống kê Bybuonngu.</CardDescription>
		</CardHeader>
		<CardContent>
			<form class="login-form" method="POST" action="?/login">
				<div class="field">
					<Label for="dashboard-password">Mật khẩu</Label>
					<Input id="dashboard-password" type="password" name="password" autocomplete="current-password" required />
				</div>
				{#if error}
					<p class="form-error" role="alert">{error}</p>
				{/if}
				<Button class="w-full" type="submit">Vào dashboard</Button>
			</form>

			<a class="back-link" href="/">← Về trang chủ</a>
		</CardContent>
	</Card>
</section>

<style>
	.login-panel {
		display: grid;
		place-items: center;
		min-height: calc(100vh - 73px);
		padding-block: 4rem;
	}

	.login-form {
		display: grid;
		gap: 1rem;
	}

	.field {
		display: grid;
		gap: 0.45rem;
	}

	.form-error {
		margin: 0;
		color: #fca5a5;
		font-size: 0.9rem;
	}

	.back-link {
		display: inline-block;
		margin-top: 1.25rem;
		color: var(--muted);
		font-size: 0.9rem;
	}

	.back-link:hover {
		color: var(--text);
	}
</style>
