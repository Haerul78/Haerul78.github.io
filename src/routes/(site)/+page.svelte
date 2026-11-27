<script lang="ts">
	import { profile } from '#lib/data/profile.ts';
	import Hero from '#lib/components/Hero.svelte';
	import Marquee from '#lib/components/Marquee.svelte';
	import About from '#lib/components/About.svelte';
	import ProjectCard from '#lib/components/ProjectCard.svelte';
	import Stack from '#lib/components/Stack.svelte';
	import Playground from '#lib/components/Playground.svelte';
	import Archive from '#lib/components/Archive.svelte';
	import ArrowCircle from '#lib/components/ArrowCircle.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<svelte:head>
	<title>{profile.name} — {profile.role}</title>
	<meta name="description" content={profile.intro} />
	<meta property="og:title" content="{profile.name} — {profile.role}" />
	<meta property="og:description" content={profile.intro} />
	<meta property="og:image" content={data.avatar} />
</svelte:head>

<Hero stats={data.stats} activity={data.activity} />

<Marquee />

<div class="mx-auto max-w-[90rem]">
	<About avatar={data.avatar} />
</div>

<section id="work" class="mx-auto max-w-[90rem] px-5 pb-24 sm:px-8 lg:px-12">
	<div class="flex flex-wrap items-center justify-between gap-4">
		<h2 class="flex items-center gap-3 text-[clamp(2rem,4vw,3rem)] font-black uppercase [font-stretch:75%]">
			Selected work <span class="size-[0.4em] rounded-full bg-volt" aria-hidden="true"></span>
		</h2>
		<a
			href={data.githubUrl}
			target="_blank"
			rel="noopener noreferrer"
			class="group inline-flex items-center gap-3 text-xs font-bold uppercase"
		>
			<span class="bg-[linear-gradient(var(--color-volt),var(--color-volt))] bg-[length:100%_45%] bg-bottom bg-no-repeat px-1">
				Semua di GitHub
			</span>
			<ArrowCircle class="transition-transform group-hover:rotate-45" />
		</a>
	</div>

	<ul class="mt-8 grid gap-x-4 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
		{#each data.projects as project (project.repo)}
			<li><ProjectCard {project} /></li>
		{/each}
	</ul>
</section>

<Stack />

{#if profile.fun.playground}
	<Playground />
{/if}

<Archive repos={data.archive} githubUrl={data.githubUrl} />
