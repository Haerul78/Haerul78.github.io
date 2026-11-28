<script lang="ts">
	import { profile } from '#lib/data/profile.ts';
	import Hero from '#lib/components/Hero.svelte';
	import Marquee from '#lib/components/Marquee.svelte';
	import About from '#lib/components/About.svelte';
	import Skills from '#lib/components/Skills.svelte';
	import WorkshopSection from '#lib/components/WorkshopSection.svelte';
	import ProjectCard from '#lib/components/ProjectCard.svelte';
	import SectionHeader from '#lib/components/SectionHeader.svelte';
	import AllProjects from '#lib/components/AllProjects.svelte';
	import Resume from '#lib/components/Resume.svelte';
	import Journey from '#lib/components/Journey.svelte';
	import Certifications from '#lib/components/Certifications.svelte';
	import Playground from '#lib/components/Playground.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const featured = $derived(data.projects.filter((p) => p.featured));
	const title = `${profile.name} | ${profile.role}`;
	const description = `${profile.intro}`.slice(0, 300);
	const jsonLd = JSON.stringify({
		'@context': 'https://schema.org',
		'@type': 'Person',
		name: profile.name,
		jobTitle: profile.role,
		url: profile.siteUrl,
		address: { '@type': 'PostalAddress', addressCountry: 'ID' },
		sameAs: profile.socials.filter((s) => s.url).map((s) => s.url)
	});
	// `<` di-escape supaya isi JSON tidak bisa menutup tag script.
	const jsonLdTag =
		`<script type="application/ld+json">${jsonLd.replaceAll('<', String.fromCharCode(92) + 'u003c')}</` +
		'script>';
</script>

<svelte:head>
	<title>{title}</title>
	<meta name="description" content={description} />
	<meta property="og:type" content="profile" />
	<meta property="og:title" content={title} />
	<meta property="og:description" content={description} />
	<meta property="og:image" content={data.avatar} />
	<meta property="og:image:alt" content="Foto profil {profile.name}" />
	<!-- eslint-disable-next-line svelte/no-at-html-tags -->
	{@html jsonLdTag}
</svelte:head>

<Hero stats={data.stats} activity={data.activity} cv={data.cv} />

<Marquee />

<div class="mx-auto max-w-[90rem]">
	<About avatar={data.avatar} />
</div>

<Skills usage={data.skillProjects} />

<WorkshopSection activity={data.activity} workshop={data.workshop} />

<section
	id="projects"
	aria-labelledby="projects-title"
	class="mx-auto max-w-[90rem] px-5 py-20 sm:px-8 lg:px-12"
>
	<SectionHeader
		id="projects-title"
		title="Project pilihan"
		intro="Project dengan fitur paling lengkap dan kontribusi terbesar saya. Semua kodenya bisa dicek di GitHub."
	/>
	<ul class="mt-12 grid gap-x-6 gap-y-14 md:grid-cols-2">
		{#each featured as project (project.repo)}
			<li><ProjectCard {project} variant="featured" /></li>
		{/each}
	</ul>
</section>

<AllProjects projects={data.projects} githubUrl={data.githubUrl} />

<Resume />

<Journey />

<Certifications />

{#if profile.fun.playground}
	<Playground />
{/if}
