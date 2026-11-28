<!--
	@component
	Sertifikat, pelatihan, penghargaan, kompetisi. Hanya tampil kalau ada data
	(saat `bun run dev` muncul penanda TODO).
-->
<script lang="ts">
	import { CERTIFICATION_KINDS, labelOf } from '#lib/data/labels.ts';
	import { certifications } from '#lib/data/resume.ts';
	import Icon from './Icon.svelte';
	import SectionHeader from './SectionHeader.svelte';
	import Todo from './Todo.svelte';

	const dev = import.meta.env.DEV;
</script>

{#if certifications.length || dev}
	<section
		id="certifications"
		aria-labelledby="cert-title"
		class="mx-auto max-w-[90rem] px-5 py-20 sm:px-8 lg:px-12"
	>
		<SectionHeader id="cert-title" title="Sertifikat & prestasi" />

		{#if certifications.length}
			<ul class="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
				{#each certifications as item, i (i)}
					<li class="flex flex-col border-2 border-ink p-5">
						<p class="flex items-center justify-between gap-3">
							<span class="bg-volt px-2 py-0.5 text-[0.65rem] font-bold uppercase"
								>{labelOf(CERTIFICATION_KINDS, item.kind)}</span
							>
							<span class="text-xs font-semibold text-smoke">{item.date}</span>
						</p>
						<h3 class="mt-3 text-lg leading-tight font-extrabold uppercase [font-stretch:85%]">
							{item.title}
						</h3>
						<p class="mt-1 text-sm font-semibold">{item.issuer}</p>
						{#if item.description}<p class="mt-2 text-sm text-ink/80">{item.description}</p>{/if}
						{#if item.url}
							<a
								href={item.url}
								target="_blank"
								rel="noopener noreferrer"
								class="mt-auto inline-flex items-center gap-1.5 pt-4 text-xs font-bold uppercase hover:text-ultra"
							>
								<Icon name="link" class="size-3.5" /> Lihat kredensial
								<span class="sr-only">{item.title}</span>
							</a>
						{/if}
					</li>
				{/each}
			</ul>
		{:else}
			<Todo
				class="mt-8"
				label="Belum ada sertifikat/pelatihan/penghargaan. Bagian ini otomatis tersembunyi di website online sampai diisi."
				where="Pendidikan & Sertifikat"
			/>
		{/if}
	</section>
{/if}
