<script lang="ts">
	import { Button } from '../../lib/components/ui/button';
</script>

<svelte:head>
	<title>Giới thiệu — Bybuonngu</title>
	<meta name="description" content="Giới thiệu về Bybuonngu và không gian trưng bày ảnh, video cá nhân." />
</svelte:head>

<section class="about-page container">
	<p class="eyebrow">Giới thiệu</p>
	<h1>Bybuonngu</h1>
	<div class="about-copy">
		<p>
			Bybuonngu là một portfolio trực quan nhỏ, nơi ảnh và video được đặt cạnh nhau trong cùng một bảng màu đen — xám — trắng.
		</p>
		<p>
			Mỗi khung hình là một lát cắt của những ngày đã qua: chuyển động của thành phố, ánh sáng cuối ngày, những khoảnh khắc được giữ lại để xem lại.
		</p>
	</div>
	<Button href="/">Xem gallery</Button>
</section>

<style>
	.about-page {
		padding: clamp(5rem, 12vw, 9rem) 0;
	}

	.about-page h1 {
		margin: 0;
		font-size: clamp(3rem, 10vw, 7rem);
		font-weight: 650;
		letter-spacing: -0.06em;
		line-height: 0.95;
	}

	.about-copy {
		max-width: 680px;
		margin-top: 2.5rem;
		color: var(--muted);
		font-size: clamp(1rem, 2vw, 1.15rem);
	}

	.about-copy p {
		margin: 0 0 1.25rem;
	}

	.about-copy p:last-child {
		margin-bottom: 0;
	}
</style>
