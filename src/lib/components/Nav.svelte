<script lang="ts">
	import { resolve } from '$app/paths';
	import { profile } from '#lib/data/profile.ts';
	import ArrowCircle from './ArrowCircle.svelte';

	const home = resolve('/(site)');
	const links = [
		{ label: 'Work', hash: 'work' },
		{ label: 'Tentang', hash: 'about' },
		{ label: 'Stack', hash: 'stack' },
		{ label: 'Kontak', hash: 'contact' }
	];
	const github = profile.socials.find((s) => s.label === 'GitHub')?.url ?? '';

	let open = $state(false);
</script>

<header class="sticky top-0 z-50 bg-paper/85 backdrop-blur-md">
	<nav
		class="mx-auto flex h-16 max-w-[90rem] items-center justify-between px-5 sm:px-8 lg:h-20 lg:px-12"
	>
		<a href={home} class="text-2xl font-black tracking-tight [font-stretch:75%]">
			{profile.initials}<sup class="ml-0.5 text-[0.5em] font-semibold">©</sup>
		</a>

		<ul class="hidden items-center gap-10 md:flex">
			{#each links as link (link.hash)}
				<li>
					<a
						href="{home}#{link.hash}"
						class="type-label text-xs decoration-volt decoration-[0.35em] underline-offset-[-0.1em] hover:underline"
						>{link.label}</a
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
					aria-label="Buka profil GitHub"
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
				<svg viewBox="0 0 24 24" class="size-5" fill="none" stroke="currentColor" stroke-width="2.4">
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
						class="type-display block py-2 text-5xl">{link.label}</a
					>
				</li>
			{/each}
		</ul>
	{/if}
</header>
