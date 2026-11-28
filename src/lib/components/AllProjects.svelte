<!--
	@component
	Semua project (pilihan + arsip) dengan filter kategori dan "Muat lebih banyak".
	Data dan kartunya sama dengan bagian Project pilihan, jadi menambah project
	cukup lewat projects.json / admin tanpa mengubah komponen ini.
-->
<script lang="ts">
	import { tick } from 'svelte';
	import { CATEGORIES, categoryLabel } from '#lib/data/labels.ts';
	import type { CategoryId, Project } from '#lib/types.ts';
	import ProjectCard from './ProjectCard.svelte';
	import SectionHeader from './SectionHeader.svelte';

	interface Props {
		projects: Project[];
		githubUrl: string;
	}
	let { projects, githubUrl }: Props = $props();

	const PAGE = 6;
	let active = $state<CategoryId | 'all'>('all');
	let limit = $state(PAGE);
	let list: HTMLUListElement | undefined = $state();

	const count = (id: CategoryId) => projects.filter((p) => p.category === id).length;
	const filtered = $derived(
		active === 'all' ? projects : projects.filter((p) => p.category === active)
	);
	const shown = $derived(filtered.slice(0, limit));
	const remaining = $derived(Math.max(0, filtered.length - limit));

	function select(id: CategoryId | 'all') {
		active = id;
		limit = PAGE;
	}

	async function loadMore() {
		const firstNew = limit;
		limit += PAGE;
		await tick();
		// Pindahkan fokus ke kartu pertama yang baru muncul (untuk pengguna keyboard).
		list?.querySelectorAll<HTMLElement>('h3 a')[firstNew]?.focus();
	}

	const chip = (on: boolean) =>
		`inline-flex items-center gap-2 border-2 px-3 py-1.5 text-xs font-bold uppercase transition-colors ${
			on ? 'border-ink bg-ink text-volt' : 'border-ink/20 hover:border-ink'
		}`;
</script>

<section
	id="all-projects"
	aria-labelledby="all-projects-title"
	class="mx-auto max-w-[90rem] px-5 py-20 sm:px-8 lg:px-12"
>
	<SectionHeader
		id="all-projects-title"
		title="Semua project"
		intro="Project pilihan di atas plus latihan dan eksperimen lain. Daftar ini ikut bertambah setiap ada project baru."
	>
		{#snippet aside()}
			<a
				href={githubUrl}
				target="_blank"
				rel="noopener noreferrer"
				class="text-xs font-bold uppercase underline decoration-volt decoration-[0.3em] underline-offset-[-0.05em]"
			>
				Semua repo di GitHub
			</a>
		{/snippet}
	</SectionHeader>

	<div class="mt-10 flex flex-wrap gap-2" role="group" aria-label="Filter kategori project">
		<button
			type="button"
			class={chip(active === 'all')}
			aria-pressed={active === 'all'}
			onclick={() => select('all')}
		>
			Semua <span class="opacity-60">{projects.length}</span>
		</button>
		{#each CATEGORIES as cat (cat.id)}
			{@const n = count(cat.id)}
			<button
				type="button"
				class="{chip(active === cat.id)} {n === 0 && active !== cat.id ? 'text-smoke/70' : ''}"
				aria-pressed={active === cat.id}
				onclick={() => select(cat.id)}
			>
				{cat.label} <span class="opacity-60">{n}</span>
			</button>
		{/each}
	</div>

	<p class="sr-only" aria-live="polite">
		Menampilkan {shown.length} dari {filtered.length} project{active === 'all'
			? ''
			: ` kategori ${categoryLabel(active)}`}.
	</p>

	{#if filtered.length === 0}
		<div
			class="mt-10 grid place-items-center border-2 border-dashed border-ink/30 px-6 py-16 text-center"
		>
			<p class="font-marker text-2xl">Belum ada project di kategori ini.</p>
			<p class="mt-2 max-w-sm text-sm text-smoke">
				Project {active === 'all' ? '' : categoryLabel(active).toLowerCase()} akan muncul di sini begitu
				ditambahkan.
			</p>
			<button
				type="button"
				class="mt-6 border-2 border-ink px-5 py-2.5 text-xs font-bold uppercase hover:bg-volt"
				onclick={() => select('all')}
			>
				Lihat semua project
			</button>
		</div>
	{:else}
		<ul bind:this={list} class="mt-10 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
			{#each shown as project (project.repo)}
				<li><ProjectCard {project} /></li>
			{/each}
		</ul>

		{#if remaining > 0}
			<div class="mt-12 flex justify-center">
				<button
					type="button"
					class="border-2 border-ink bg-paper px-6 py-3 text-xs font-bold uppercase hover:bg-volt"
					onclick={loadMore}
				>
					Muat lebih banyak <span class="text-smoke">({remaining} lagi)</span>
				</button>
			</div>
		{/if}
	{/if}
</section>
