<!--
	@component
	Cover project. Pakai gambar kalau ada `cover`, kalau tidak, cover tipografi
	sesuai `theme`. Ukuran teks memakai container query (cqw) supaya proporsional
	di kartu kecil, kartu besar, maupun halaman detail.
-->
<script lang="ts">
	import type { Project } from '#lib/types.ts';

	interface Props {
		project: Project;
		large?: boolean;
		/** Gambar di atas lipatan layar: jangan lazy-load. */
		eager?: boolean;
	}
	let { project, large = false, eager = false }: Props = $props();

	const year = $derived(project.createdAt ? new Date(project.createdAt).getFullYear() : '');
	const bg: Record<Project['theme'], string> = {
		volt: 'bg-volt',
		ink: 'bg-ink',
		hot: 'bg-hot',
		tang: 'bg-tang',
		fog: 'bg-fog'
	};
</script>

<div
	class="@container grain relative overflow-hidden {large ? 'aspect-[16/7]' : 'aspect-[4/3]'} {bg[
		project.theme
	]}"
>
	{#if project.cover}
		<img
			src={project.cover}
			alt={large ? `Tampilan ${project.title}` : ''}
			class="absolute inset-0 size-full object-cover object-top transition-transform duration-700 group-hover:scale-105"
			loading={eager ? 'eager' : 'lazy'}
			decoding="async"
			width="1440"
			height="900"
		/>
	{:else if project.theme === 'volt'}
		<div class="flex h-full flex-col justify-between p-[6%]">
			<div class="flex justify-between text-[clamp(0.55rem,2.6cqw,0.9rem)] font-semibold">
				<span class="bg-ink px-1.5 py-0.5 text-volt">{project.language ?? 'Code'}</span>
				<span>{year}</span>
			</div>
			<p
				class="{large
					? 'text-[clamp(1.25rem,6cqw,6rem)]'
					: 'text-[clamp(1.25rem,9cqw,6rem)]'} leading-[0.95] font-extrabold tracking-tight [font-stretch:80%]"
			>
				{project.tagline}
			</p>
		</div>
	{:else if project.theme === 'ink'}
		<p
			aria-hidden="true"
			class="absolute -bottom-[6%] -left-[3%] text-[26cqw] type-display whitespace-nowrap text-transparent [-webkit-text-stroke:1.5px_var(--color-volt)]"
		>
			{project.title}
		</p>
		<p
			class="absolute top-[7%] left-[6%] max-w-[70%] text-[clamp(0.75rem,4cqw,1.35rem)] font-semibold text-paper/80"
		>
			{project.tagline}
		</p>
		<span class="absolute top-[7%] right-[6%] size-3 rounded-full bg-volt"></span>
	{:else if project.theme === 'fog'}
		<div
			class="flex h-full flex-col items-center justify-center bg-[radial-gradient(circle_at_30%_20%,#fff,#bdbdb8)] p-[6%] text-center"
		>
			<p
				class="type-display {large
					? 'text-[12cqw]'
					: 'text-[17cqw]'} text-paper drop-shadow-[0_3px_0_#000]"
			>
				{project.title}
			</p>
			{#if project.tagline !== project.title}
				<p class="mt-[3cqw] text-[clamp(0.7rem,3.6cqw,1.2rem)] font-semibold">{project.tagline}</p>
			{/if}
		</div>
	{:else}
		<!-- hot & tang: gaya stiker -->
		<div class="flex h-full flex-col items-start justify-center p-[7%]">
			<p
				class="font-marker {large
					? 'text-[5.5cqw]'
					: 'text-[8.5cqw]'} -rotate-3 leading-[1.05] text-ink"
			>
				{project.tagline}
			</p>
			<span
				class="mt-[4cqw] rotate-2 bg-paper px-2 py-0.5 text-[clamp(0.55rem,2.6cqw,0.85rem)] font-bold uppercase"
			>
				{project.language ?? 'Code'}
			</span>
		</div>
	{/if}
</div>
