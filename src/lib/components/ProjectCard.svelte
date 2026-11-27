<script lang="ts">
	import { resolve } from '$app/paths';
	import type { Project } from '#lib/types.ts';
	import ArrowCircle from './ArrowCircle.svelte';
	import ProjectCover from './ProjectCover.svelte';

	interface Props {
		project: Project;
	}
	let { project }: Props = $props();
</script>

<a href={resolve('/(site)/projects/[repo]', { repo: project.repo })} class="group block">
	<div class="relative">
		<ProjectCover {project} />
		<ArrowCircle
			size="md"
			class="absolute right-3 bottom-3 z-10 scale-0 transition-transform duration-300 group-hover:scale-100 group-focus-visible:scale-100"
		/>
	</div>
	<h3 class="mt-3 text-base font-extrabold uppercase [font-stretch:85%] group-hover:underline decoration-volt decoration-[0.3em] underline-offset-[-0.05em]">
		{project.title}
	</h3>
	<p class="type-label mt-0.5 text-[0.65rem] text-smoke">{project.category}</p>
</a>
