<!--
	@component
	Skill & teknologi. Tidak ada persentase: buktinya adalah project yang memakai
	skill tersebut (dihitung otomatis dari data project).
-->
<script lang="ts">
	import { skills } from '#lib/data/skills.ts';
	import SectionHeader from './SectionHeader.svelte';

	interface Props {
		/** skill -> judul project yang memakainya */
		usage: Record<string, string[]>;
	}
	let { usage }: Props = $props();

	const used = (skill: string) => usage[skill] ?? [];
</script>

<section
	id="skills"
	aria-labelledby="skills-title"
	class="mx-auto max-w-[90rem] px-5 py-20 sm:px-8 lg:px-12"
>
	<SectionHeader
		id="skills-title"
		title="Skill & teknologi"
		intro="Dikelompokkan dari project yang benar-benar saya kerjakan. Angka kecil = jumlah project di website ini yang memakai teknologi tersebut."
	/>

	<!-- Skill utama -->
	<h3 class="mt-12 type-label text-xs">Skill utama</h3>
	<ul class="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
		{#each skills.primary as skill (skill)}
			{@const projects = used(skill)}
			<li class="flex items-start justify-between gap-4 border-2 border-ink bg-volt p-4">
				<div class="min-w-0">
					<p class="text-2xl font-black uppercase [font-stretch:75%]">{skill}</p>
					{#if projects.length}
						<p class="mt-1 text-xs leading-snug">Dipakai di {projects.join(', ')}</p>
					{/if}
				</div>
				{#if projects.length}
					<span
						class="grid size-9 shrink-0 place-items-center rounded-full bg-ink text-sm font-bold text-volt"
						aria-label="{projects.length} project"
					>
						{projects.length}
					</span>
				{/if}
			</li>
		{/each}
	</ul>

	<!-- Per kategori -->
	<div class="mt-12 grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
		{#each skills.groups.filter((g) => g.items.length) as group (group.id)}
			<div>
				<h3 class="border-b-2 border-ink pb-2 text-lg font-extrabold uppercase [font-stretch:85%]">
					{group.label}
				</h3>
				<ul class="mt-4 flex flex-wrap gap-2">
					{#each group.items as item (item)}
						{@const n = used(item).length}
						<li
							class="inline-flex items-center gap-2 border border-ink/25 bg-paper px-2.5 py-1 text-sm font-semibold"
							title={n ? `Dipakai di: ${used(item).join(', ')}` : undefined}
						>
							{item}
							{#if n}
								<span
									class="bg-ink px-1.5 text-[0.65rem] font-bold text-volt"
									aria-label="{n} project">{n}</span
								>
							{/if}
						</li>
					{/each}
				</ul>
			</div>
		{/each}
	</div>
</section>
