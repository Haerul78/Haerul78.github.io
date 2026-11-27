<script lang="ts">
	import Nav from '#lib/components/Nav.svelte';
	import Contact from '#lib/components/Contact.svelte';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();
</script>

<a
	href="#main"
	class="sr-only z-[60] bg-volt px-4 py-2 font-semibold focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
	>Lewati ke konten</a
>

<Nav />

<main id="main">
	{@render children()}
</main>

<Contact />
