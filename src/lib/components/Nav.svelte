<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { profile } from '#lib/data/profile.ts';
	import { education, experiences } from '#lib/data/resume.ts';
	import ArrowCircle from './ArrowCircle.svelte';

	const home = resolve('/(site)');
	const hasResume = experiences.length > 0 || education.length > 0 || import.meta.env.DEV;
	const links = [
		{ label: 'Tentang', hash: 'about' },
		{ label: 'Skill', hash: 'skills' },
		{ label: 'Project', hash: 'projects' },
		...(hasResume ? [{ label: 'Pengalaman', hash: 'experience' }] : []),
		{ label: 'Kontak', hash: 'contact' }
	];
	const github = profile.socials.find((s) => s.label.toLowerCase() === 'github')?.url ?? '';

	let open = $state(false);
	let active = $state('');
	const isHome = $derived(page.route.id === '/(site)');

	// Penanda bagian yang sedang dibaca (hanya di halaman utama).
	$effect(() => {
		if (!isHome) {
			active = '';
			return;
		}
		const ids = [...links.map((l) => l.hash), 'all-projects'];
		const sections = ids
			.map((id) => document.getElementById(id))
			.filter((el): el is HTMLElement => !!el);
		const io = new IntersectionObserver(
			(entries) => {
				for (const entry of entries) {
					if (!entry.isIntersecting) continue;
					active = entry.target.id === 'all-projects' ? 'projects' : entry.target.id;
				}
			},
			{ rootMargin: '-40% 0px -55% 0px' }
		);
		sections.forEach((s) => io.observe(s));
		return () => io.disconnect();
	});

	function onkeydown(e: KeyboardEvent) {
		if (e.key === 'Escape' && open) open = false;
	}
</script>

<svelte:window {onkeydown} />

<header class="sticky top-0 z-50 bg-paper/85 backdrop-blur-md">
	<nav
		aria-label="Navigasi utama"
		class="mx-auto flex h-16 max-w-[90rem] items-center justify-between px-5 sm:px-8 lg:h-20 lg:px-12"
	>
		<a
			href={home}
			class="text-2xl font-black tracking-tight [font-stretch:75%]"
			aria-label="{profile.name}, ke halaman utama"
		>
			{profile.initials}<sup class="ml-0.5 text-[0.5em] font-semibold">©</sup>
		</a>

		<ul class="hidden items-center gap-8 md:flex">
			{#each links as link (link.hash)}
				<li>
					<a
						href="{home}#{link.hash}"
						aria-current={active === link.hash ? 'location' : undefined}
						class="relative py-2 type-label text-xs decoration-volt decoration-[0.35em] underline-offset-[-0.1em] hover:underline {active ===
						link.hash
							? 'underline'
							: ''}">{link.label}</a
					>
				</li>
			{/each}
		</ul>

		<div class="flex items-center gap-3">
			{#if github}
				<a
					href={github}
					target="_blank"
					rel="noopener noreferrer"
					class="transition-transform hover:rotate-45"
					aria-label="Profil GitHub {profile.name}"
				>
					<ArrowCircle size="md" variant="volt" />
				</a>
			{/if}
			<button
				type="button"
				class="grid size-11 place-items-center rounded-full bg-ink text-paper md:hidden"
				aria-expanded={open}
				aria-controls="mobile-menu"
				aria-label={open ? 'Tutup menu' : 'Buka menu'}
				onclick={() => (open = !open)}
			>
				<svg
					viewBox="0 0 24 24"
					class="size-5"
					fill="none"
					stroke="currentColor"
					stroke-width="2.4"
					aria-hidden="true"
				>
					{#if open}
						<path d="M6 6l12 12M18 6 6 18" />
					{:else}
						<path d="M4 8h16M4 16h16" />
					{/if}
				</svg>
			</button>
		</div>
	</nav>

	{#if open}
		<ul id="mobile-menu" class="border-t-2 border-ink bg-volt px-5 py-4 md:hidden">
			{#each links as link (link.hash)}
				<li>
					<a
						href="{home}#{link.hash}"
						onclick={() => (open = false)}
						aria-current={active === link.hash ? 'location' : undefined}
						class="flex items-center gap-3 py-2 text-5xl type-display"
					>
						{#if active === link.hash}<span class="size-3 rounded-full bg-ink" aria-hidden="true"
							></span>{/if}
						{link.label}
					</a>
				</li>
			{/each}
		</ul>
	{/if}
</header>
