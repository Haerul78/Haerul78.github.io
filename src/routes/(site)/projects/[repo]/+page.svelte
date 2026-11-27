<script lang="ts">
	import { resolve } from '$app/paths';
	import { profile } from '#lib/data/profile.ts';
	import ArrowCircle from '#lib/components/ArrowCircle.svelte';
	import ProjectCover from '#lib/components/ProjectCover.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const project = $derived(data.project);

	const barColors = ['bg-ink', 'bg-volt', 'bg-hot', 'bg-tang', 'bg-ultra', 'bg-fog'];
	const dateFmt = new Intl.DateTimeFormat('id-ID', { month: 'long', year: 'numeric' });
	const fmt = (iso: string | null) => (iso ? dateFmt.format(new Date(iso)) : '—');
</script>

<svelte:head>
	<title>{project.title} — {profile.name}</title>
	<meta name="description" content={project.description} />
</svelte:head>

<article class="mx-auto max-w-[90rem] px-5 pt-8 pb-20 sm:px-8 lg:px-12">
	<a href="{resolve('/(site)')}#work" class="inline-flex items-center gap-2 text-xs font-bold uppercase">
		<ArrowCircle size="xs" class="-rotate-[135deg]" /> Semua project
	</a>

	<header class="mt-8 grid gap-8 lg:grid-cols-12 lg:items-end">
		<div class="lg:col-span-8">
			<p class="type-label text-xs text-smoke">{project.category}</p>
			<h1 class="type-display mt-3 text-[clamp(4rem,12vw,10rem)]">{project.title}</h1>
		</div>
		<div class="flex flex-wrap gap-3 lg:col-span-4 lg:justify-end">
			<a
				href={project.url}
				target="_blank"
				rel="noopener noreferrer"
				class="inline-flex items-center gap-3 bg-ink px-5 py-3 text-xs font-bold text-paper uppercase hover:bg-ultra"
			>
				Kode di GitHub <ArrowCircle size="xs" variant="volt" />
			</a>
			{#if project.demo}
				<a
					href={project.demo}
					target="_blank"
					rel="noopener noreferrer"
					class="inline-flex items-center gap-3 bg-volt px-5 py-3 text-xs font-bold uppercase hover:bg-hot"
				>
					Buka demo <ArrowCircle size="xs" />
				</a>
			{/if}
		</div>
	</header>

	<div class="mt-10">
		<ProjectCover {project} large />
	</div>

	<div class="mt-12 grid gap-12 lg:grid-cols-12">
		<aside class="space-y-8 lg:col-span-4">
			<p class="text-xl leading-snug font-semibold">{project.description}</p>

			<dl class="grid grid-cols-2 gap-6 border-y-2 border-ink py-6 text-sm">
				<div>
					<dt class="type-label text-[0.65rem] text-smoke">Dibuat</dt>
					<dd class="mt-1 font-semibold">{fmt(project.createdAt)}</dd>
				</div>
				<div>
					<dt class="type-label text-[0.65rem] text-smoke">Update terakhir</dt>
					<dd class="mt-1 font-semibold">{fmt(project.pushedAt)}</dd>
				</div>
				<div>
					<dt class="type-label text-[0.65rem] text-smoke">Bintang</dt>
					<dd class="mt-1 font-semibold">{project.stars}</dd>
				</div>
				<div>
					<dt class="type-label text-[0.65rem] text-smoke">Fork</dt>
					<dd class="mt-1 font-semibold">{project.forks}</dd>
				</div>
			</dl>

			{#if data.languages.length}
				<div>
					<h2 class="type-label text-xs">Bahasa</h2>
					<div class="mt-3 flex h-3 overflow-hidden border border-ink">
						{#each data.languages as lang, i (lang.name)}
							<span class={barColors[i % barColors.length]} style="width:{lang.percent}%"></span>
						{/each}
					</div>
					<ul class="mt-3 space-y-1 text-sm">
						{#each data.languages as lang, i (lang.name)}
							<li class="flex items-center gap-2">
								<span class="size-2.5 border border-ink {barColors[i % barColors.length]}"></span>
								{lang.name}
								<span class="ml-auto text-smoke tabular-nums">{lang.percent.toFixed(1)}%</span>
							</li>
						{/each}
					</ul>
				</div>
			{/if}

			{#if project.topics.length}
				<ul class="flex flex-wrap gap-2">
					{#each project.topics as topic (topic)}
						<li class="border border-ink px-2 py-0.5 text-xs font-semibold">#{topic}</li>
					{/each}
				</ul>
			{/if}
		</aside>

		<div class="lg:col-span-8">
			{#if data.readme}
				<!-- README dirender & disanitasi oleh GitHub API -->
				<div class="readme prose max-w-none prose-code:before:content-none prose-code:after:content-none prose-headings:font-extrabold prose-headings:[font-stretch:85%]">
					<!-- eslint-disable-next-line svelte/no-at-html-tags -->
					{@html data.readme}
				</div>
			{:else}
				<div class="grid min-h-60 place-items-center border-2 border-dashed border-ink/30 p-10 text-center">
					<div>
						<p class="font-marker text-2xl">README belum ada.</p>
						<p class="mt-2 text-sm text-smoke">
							Tambahkan README.md di repo ini, lalu build ulang. Isinya akan muncul di sini.
						</p>
					</div>
				</div>
			{/if}
		</div>
	</div>
</article>

{#if data.next.repo !== project.repo}
	<a
		href={resolve('/(site)/projects/[repo]', { repo: data.next.repo })}
		class="group grain block bg-volt px-5 py-12 sm:px-8 lg:px-12"
	>
		<div class="mx-auto flex max-w-[90rem] items-center justify-between gap-6">
			<div>
				<p class="type-label text-xs">Project berikutnya</p>
				<p class="type-display mt-2 text-[clamp(3rem,9vw,7rem)]">{data.next.title}</p>
			</div>
			<ArrowCircle size="lg" class="transition-transform group-hover:rotate-45" />
		</div>
	</a>
{/if}
