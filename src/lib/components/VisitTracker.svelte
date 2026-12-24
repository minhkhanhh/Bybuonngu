<script lang="ts">
	import { onMount } from 'svelte';
	import { trackEvent } from '../analytics-client';

	onMount(() => {
		if (window.location.pathname.startsWith('/bydashboard')) return;
		if (sessionStorage.getItem('bybuonngu:visit')) return;

		sessionStorage.setItem('bybuonngu:visit', '1');
		trackEvent('visit');
	});
</script>
