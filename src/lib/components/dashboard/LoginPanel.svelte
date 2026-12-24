<script lang="ts">
	import LogoMark from '../LogoMark.svelte';

	let { error }: { error?: string } = $props();
</script>

<section class="login-panel container">
	<div class="login-card">
		<LogoMark compact />
		<p class="eyebrow">Private area</p>
		<h1>Dashboard</h1>
		<p class="login-copy">Nhập mật khẩu để quản lý media và xem thống kê Bybuonngu.</p>

		<form class="login-form" method="POST" action="?/login">
			<label>
				<span>Mật khẩu</span>
				<input type="password" name="password" autocomplete="current-password" required />
			</label>
			{#if error}
				<p class="form-error" role="alert">{error}</p>
			{/if}
			<button class="button login-button" type="submit">Vào dashboard</button>
		</form>

		<a class="back-link" href="/">← Về trang chủ</a>
	</div>
</section>

<style>
	.login-panel {
		display: grid;
		place-items: center;
		min-height: calc(100vh - 73px);
		padding-block: 4rem;
	}

	.login-card {
		width: min(430px, 100%);
		border: 1px solid var(--border);
		border-radius: 24px;
		background: rgba(16, 16, 18, 0.82);
		padding: clamp(1.5rem, 5vw, 2.5rem);
		box-shadow: 0 30px 90px rgba(0, 0, 0, 0.55);
		backdrop-filter: blur(18px);
	}

	.login-card h1 {
		margin: 0.4rem 0 0.75rem;
		font-size: clamp(2.2rem, 7vw, 3.4rem);
		letter-spacing: -0.05em;
	}

	.login-copy {
		margin: 0 0 1.75rem;
		color: var(--muted);
	}

	.login-form {
		display: grid;
		gap: 1rem;
	}

	.login-form label {
		display: grid;
		gap: 0.45rem;
		color: var(--muted);
		font-size: 0.9rem;
	}

	.login-form input {
		width: 100%;
		border: 1px solid var(--border-strong);
		border-radius: 14px;
		background: rgba(255, 255, 255, 0.04);
		color: var(--text);
		padding: 0.85rem 1rem;
		outline: none;
		transition: border-color 160ms ease, box-shadow 160ms ease;
	}

	.login-form input:focus {
		border-color: rgba(255, 255, 255, 0.34);
		box-shadow: 0 0 0 3px rgba(255, 255, 255, 0.08);
	}

	.form-error {
		margin: 0;
		color: #fca5a5;
		font-size: 0.9rem;
	}

	.login-button {
		width: 100%;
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
