<!--
	@component
	Kartu project yang dipakai di "Project pilihan" dan "Semua project".
	Datanya satu sumber: src/lib/content/projects.json + GitHub.
-->
<script lang="ts">
	import { resolve } from '$app/paths';
	import { categoryLabel } from '#lib/data/labels.ts';
	import type { Project } from '#lib/types.ts';
	import ArrowCircle from './ArrowCircle.svelte';
	import Icon from './Icon.svelte';
	import ProjectCover from './ProjectCover.svelte';

	interface Props {
		project: Project;
		variant?: 'featured' | 'compact';
		headingLevel?: 'h3' | 'h4';
	}
	let { project, variant = 'compact', headingLevel = 'h3' }: Props = $props();

	const href = $derived(resolve('/(site)/projects/[repo]', { repo: project.repo }));
	const maxTags = $derived(variant === 'featured' ? 6 : 4);
	const tags = $derived(project.tech.slice(0, maxTags));
	const more = $derived(project.tech.length - tags.length);
</script>

<article class="group flex h-full flex-col">
	<a {href} class="relative block" tabindex="-1" aria-hidden="true">
		<ProjectCover {project} />
		<ArrowCircle
			size="md"
			class="absolute right-3 bottom-3 z-10 scale-0 transition-transform duration-300 group-hover:scale-100"
		/>
	</a>

	<div class="mt-4 flex flex-1 flex-col">
		<p class="type-label text-[0.65rem] text-smoke">
			{categoryLabel(project.category)}{#if project.team && project.team.contributors > 1}<span
					>&nbsp;/ Proyek tim</span
				>{/if}
		</p>
		<svelte:element
			this={headingLevel}
			class="mt-1 font-extrabold uppercase [font-stretch:85%] {variant === 'featured'
				? 'text-2xl'
				: 'text-lg'}"
		>
			<a
				{href}
				class="decoration-volt decoration-[0.3em] underline-offset-[-0.05em] hover:underline focus-visible:underline"
			>
				{project.title}
			</a>
		</svelte:element>

		{#if project.description}
			<p
				class="mt-2 text-sm leading-relaxed text-ink/80 {variant === 'compact'
					? 'line-clamp-3'
					: 'line-clamp-4'}"
			>
				{project.description}
			</p>
		{/if}

		{#if tags.length}
			<ul class="mt-3 flex flex-wrap gap-1.5" aria-label="Teknologi">
				{#each tags as tag (tag)}
					<li class="bg-fog px-2 py-0.5 text-[0.7rem] font-semibold">{tag}</li>
				{/each}
				{#if more > 0}
					<li class="px-1 py-0.5 text-[0.7rem] font-semibold text-smoke">+{more}</li>
				{/if}
			</ul>
		{/if}

		<div
			class="mt-auto flex flex-wrap items-center gap-x-5 gap-y-2 pt-4 text-xs font-bold uppercase"
		>
			<a {href} class="inline-flex items-center gap-1.5 hover:text-ultra">
				Detail <span class="sr-only">{project.title}</span>
				<ArrowCircle size="xs" />
			</a>
			{#if project.demo}
				<a
					href={project.demo}
					target="_blank"
					rel="noopener noreferrer"
					class="inline-flex items-center gap-1.5 hover:text-ultra"
				>
					<Icon name="link" class="size-3.5" /> Demo <span class="sr-only">{project.title}</span>
				</a>
			{/if}
			<a
				href={project.url}
				target="_blank"
				rel="noopener noreferrer"
				class="inline-flex items-center gap-1.5 hover:text-ultra"
			>
				<Icon name="github" class="size-3.5" /> Kode
				<span class="sr-only">{project.title} di GitHub</span>
			</a>
		</div>
	</div>
</article>
