<script lang="ts">
	import type { ArchiveRepo } from '#lib/types.ts';
	import ArrowCircle from './ArrowCircle.svelte';

	interface Props {
		repos: ArchiveRepo[];
		githubUrl: string;
	}
	let { repos, githubUrl }: Props = $props();

	const LIMIT = 6;
	let expanded = $state(false);
	const visible = $derived(expanded ? repos : repos.slice(0, LIMIT));
</script>

{#if repos.length}
	<section class="mx-auto max-w-[90rem] px-5 py-20 sm:px-8 lg:px-12">
		<div class="flex flex-wrap items-end justify-between gap-4">
			<h2 class="type-display text-[clamp(2.75rem,6vw,5rem)]">Arsip GitHub</h2>
			<p class="max-w-xs text-sm text-smoke">
				Latihan dan eksperimen lain. Daftar ini ikut bertambah setiap ada repo baru.
			</p>
		</div>

		<ul class="mt-8 border-t-2 border-ink">
			{#each visible as repo (repo.name)}
				<li class="border-b border-ink/20">
					<a
						href={repo.url}
						target="_blank"
						rel="noopener noreferrer"
						class="group flex flex-wrap items-center gap-x-6 gap-y-1 px-2 py-4 transition-colors hover:bg-volt sm:flex-nowrap"
					>
						<span class="min-w-0 flex-1 font-extrabold uppercase [font-stretch:85%] sm:w-64 sm:flex-none">
							{repo.name}
						</span>
						<span class="order-last w-full truncate text-sm text-smoke group-hover:text-ink sm:order-none sm:w-auto sm:flex-1">
							{repo.description ?? 'Tanpa deskripsi'}
						</span>
						<span class="hidden w-28 text-xs font-semibold sm:block">{repo.language ?? ''}</span>
						<ArrowCircle size="xs" />
					</a>
				</li>
			{/each}
		</ul>

		<div class="mt-6 flex flex-wrap gap-6 text-sm font-bold uppercase">
			{#if repos.length > LIMIT}
				<button type="button" class="uppercase underline decoration-volt decoration-[0.3em] underline-offset-[-0.05em]" onclick={() => (expanded = !expanded)}>
					{expanded ? 'Tampilkan lebih sedikit' : `Tampilkan semua (${repos.length})`}
				</button>
			{/if}
			<a href={githubUrl} target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-2">
				Profil GitHub <ArrowCircle size="xs" />
			</a>
		</div>
	</section>
{/if}
