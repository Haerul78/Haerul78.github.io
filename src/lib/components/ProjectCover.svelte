<!--
	@component
	Cover project. Pakai gambar kalau ada `cover`, kalau tidak, cover tipografi
	sesuai `theme`.
-->
<script lang="ts">
	import type { Project } from '#lib/types.ts';

	interface Props {
		project: Project;
		large?: boolean;
	}
	let { project, large = false }: Props = $props();

	const year = $derived(project.createdAt ? new Date(project.createdAt).getFullYear() : '');
</script>

<div
	class="grain relative overflow-hidden {large ? 'aspect-[16/7]' : 'aspect-[4/3]'}"
	class:bg-volt={project.theme === 'volt'}
	class:bg-ink={project.theme === 'ink'}
	class:bg-hot={project.theme === 'hot'}
	class:bg-tang={project.theme === 'tang'}
	class:bg-fog={project.theme === 'fog'}
>
	{#if project.cover}
		<img
			src={project.cover}
			alt=""
			class="absolute inset-0 size-full object-cover transition-transform duration-700 group-hover:scale-105"
			loading="lazy"
		/>
	{:else if project.theme === 'volt'}
		<div class="flex h-full flex-col justify-between p-[6%]">
			<div class="flex justify-between text-[0.6rem] font-semibold">
				<span class="bg-ink px-1.5 py-0.5 text-volt">{project.language ?? 'Code'}</span>
				<span>{year}</span>
			</div>
			<p
				class="font-extrabold tracking-tight [font-stretch:80%] {large
					? 'text-[clamp(2.5rem,6vw,6rem)]'
					: 'text-[clamp(1.6rem,2.8vw,2.4rem)]'} leading-[0.95]"
			>
				{project.tagline}
			</p>
		</div>
	{:else if project.theme === 'ink'}
		<p
			aria-hidden="true"
			class="type-display absolute -bottom-[6%] -left-[3%] whitespace-nowrap text-[clamp(4rem,11vw,9rem)] text-transparent [-webkit-text-stroke:1.5px_var(--color-volt)] {large
				? 'text-[clamp(6rem,18vw,16rem)]'
				: ''}"
		>
			{project.title}
		</p>
		<p class="absolute top-[7%] left-[6%] max-w-[70%] text-sm font-semibold text-paper/80">
			{project.tagline}
		</p>
		<span class="absolute top-[7%] right-[6%] size-3 rounded-full bg-volt"></span>
	{:else if project.theme === 'fog'}
		<div class="grid h-full place-items-center bg-[radial-gradient(circle_at_30%_20%,#fff,#bdbdb8)]">
			<p class="type-display text-[clamp(3rem,7vw,6rem)] text-paper drop-shadow-[0_3px_0_#000] {large ? 'text-[clamp(5rem,14vw,12rem)]' : ''}">
				{project.tagline}
			</p>
		</div>
	{:else}
		<!-- hot & tang: gaya stiker -->
		<div class="flex h-full flex-col items-start justify-center p-[7%]">
			<p
				class="font-marker leading-[1.05] text-ink {large
					? 'text-[clamp(2.5rem,6vw,5.5rem)]'
					: 'text-[clamp(1.6rem,2.6vw,2.3rem)]'} -rotate-3"
			>
				{project.tagline}
			</p>
			<span class="mt-4 rotate-2 bg-paper px-2 py-0.5 text-[0.65rem] font-bold uppercase">
				{project.language ?? 'Code'}
			</span>
		</div>
	{/if}
</div>
