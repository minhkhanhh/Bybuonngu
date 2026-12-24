<script lang="ts">
	let { error }: { error?: string } = $props();
</script>

<form class="security-form" method="POST" action="?/changePassword">
	<h2>Đổi mật khẩu</h2>
	<p class="hint">Sau khi đổi, tất cả phiên đăng nhập sẽ bị đăng xuất.</p>

	<label>
		<span>Mật khẩu hiện tại</span>
		<input type="password" name="current" autocomplete="current-password" required />
	</label>
	<label>
		<span>Mật khẩu mới</span>
		<input type="password" name="next" autocomplete="new-password" minlength="8" required />
	</label>
	<label>
		<span>Nhập lại mật khẩu mới</span>
		<input type="password" name="confirm" autocomplete="new-password" minlength="8" required />
	</label>

	{#if error}
		<p class="form-error" role="alert">{error}</p>
	{/if}

	<button class="button" type="submit">Đổi mật khẩu</button>
</form>

<style>
	.security-form {
		display: grid;
		gap: 0.85rem;
		border: 1px solid var(--border);
		border-radius: 18px;
		background: rgba(16, 16, 18, 0.78);
		padding: 1.1rem;
		backdrop-filter: blur(12px);
	}

	.security-form h2 {
		margin: 0;
		font-size: 1.15rem;
	}

	.hint {
		margin: -0.4rem 0 0;
		color: var(--muted);
		font-size: 0.85rem;
	}

	.security-form label {
		display: grid;
		gap: 0.4rem;
		color: var(--muted);
		font-size: 0.82rem;
	}

	.security-form input {
		border: 1px solid var(--border);
		border-radius: 12px;
		background: rgba(255, 255, 255, 0.04);
		color: var(--text);
		padding: 0.75rem 0.9rem;
		outline: none;
	}

	.form-error {
		margin: 0;
		color: #fca5a5;
		font-size: 0.88rem;
	}
</style>
