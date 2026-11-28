<script lang="ts">
	import { page } from '$app/state';
	import { profile } from '#lib/data/profile.ts';
	import Nav from '#lib/components/Nav.svelte';
	import Contact from '#lib/components/Contact.svelte';
	import type { LayoutProps } from './$types';

	let { children, data }: LayoutProps = $props();
	const canonical = $derived(profile.siteUrl.replace(/\/$/, '') + page.url.pathname);
</script>

<svelte:head>
	<link rel="canonical" href={canonical} />
	<meta property="og:url" content={canonical} />
	<meta property="og:site_name" content={profile.name} />
	<meta property="og:locale" content="id_ID" />
	<meta name="twitter:card" content="summary_large_image" />
	<meta name="author" content={profile.name} />
</svelte:head>

<a
	href="#main"
	class="sr-only z-[60] bg-volt px-4 py-2 font-semibold focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
	>Lewati ke konten</a
>

<Nav />

<main id="main" tabindex="-1" class="outline-none">
	{@render children()}
</main>

<Contact cv={data.cv} />
