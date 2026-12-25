<script lang="ts">
	import { Button } from '../ui/button';
	import { Input } from '../ui/input';
	import { Label } from '../ui/label';

	let { error }: { error?: string } = $props();
</script>

<form class="security-form" method="POST" action="?/changePassword">
	<h2>Đổi mật khẩu</h2>
	<p class="hint">Sau khi đổi, tất cả phiên đăng nhập sẽ bị đăng xuất.</p>

	<div class="field">
		<Label for="current-password">Mật khẩu hiện tại</Label>
		<Input id="current-password" type="password" name="current" autocomplete="current-password" required />
	</div>
	<div class="field">
		<Label for="new-password">Mật khẩu mới</Label>
		<Input id="new-password" type="password" name="next" autocomplete="new-password" minlength={8} required />
	</div>
	<div class="field">
		<Label for="confirm-password">Nhập lại mật khẩu mới</Label>
		<Input id="confirm-password" type="password" name="confirm" autocomplete="new-password" minlength={8} required />
	</div>

	{#if error}
		<p class="form-error" role="alert">{error}</p>
	{/if}

	<Button type="submit">Đổi mật khẩu</Button>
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

	.field {
		display: grid;
		gap: 0.4rem;
	}

	.form-error {
		margin: 0;
		color: #fca5a5;
		font-size: 0.88rem;
	}
</style>
