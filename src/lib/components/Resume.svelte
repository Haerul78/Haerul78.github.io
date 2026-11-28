<!--
	@component
	Pengalaman profesional & pendidikan. Data kosong tidak ditampilkan di website online;
	saat `bun run dev` muncul penanda TODO.
-->
<script lang="ts">
	import { EXPERIENCE_TYPES, labelOf } from '#lib/data/labels.ts';
	import { education, experiences } from '#lib/data/resume.ts';
	import SectionHeader from './SectionHeader.svelte';
	import Todo from './Todo.svelte';

	const dev = import.meta.env.DEV;
	const show = experiences.length > 0 || education.length > 0 || dev;
</script>

{#if show}
	<section
		id="experience"
		aria-labelledby="experience-title"
		class="mx-auto max-w-[90rem] px-5 py-20 sm:px-8 lg:px-12"
	>
		<SectionHeader
			id="experience-title"
			title="Pengalaman & pendidikan"
			intro="Pengalaman kerja, magang, dan organisasi. Project pribadi ada di bagian project, bukan di sini."
		/>

		<div class="mt-12 grid gap-16 lg:grid-cols-12">
			<!-- Pengalaman -->
			<div class="lg:col-span-7">
				<h3 class="border-b-2 border-ink pb-2 text-lg font-extrabold uppercase [font-stretch:85%]">
					Pengalaman
				</h3>
				{#if experiences.length}
					<ol class="mt-6 space-y-10">
						{#each experiences as item, i (i)}
							<li class="grid gap-x-6 gap-y-2 sm:grid-cols-[9rem_1fr]">
								<p class="font-marker text-xl text-hot">{item.period}</p>
								<article>
									<h4 class="text-xl font-extrabold uppercase [font-stretch:85%]">{item.role}</h4>
									<p class="mt-0.5 font-semibold">
										{#if item.url}
											<a
												href={item.url}
												target="_blank"
												rel="noopener noreferrer"
												class="underline decoration-volt decoration-[0.25em] underline-offset-2"
												>{item.organization}</a
											>
										{:else}
											{item.organization}
										{/if}
									</p>
									<p class="mt-1 type-label text-[0.65rem] text-smoke">
										{labelOf(EXPERIENCE_TYPES, item.type)}{#if item.location}<span
												>&nbsp;/ {item.location}</span
											>{/if}
									</p>
									{#if item.responsibilities.length}
										<ul
											class="mt-4 list-disc space-y-1.5 pl-5 text-sm leading-relaxed marker:text-smoke"
										>
											{#each item.responsibilities as r, j (j)}<li>{r}</li>{/each}
										</ul>
									{/if}
									{#if item.achievements.length}
										<p class="mt-4 type-label text-[0.65rem]">Kontribusi & hasil</p>
										<ul class="mt-2 space-y-1.5 text-sm leading-relaxed">
											{#each item.achievements as a, j (j)}
												<li class="flex gap-2">
													<span class="mt-2 size-1.5 shrink-0 bg-volt ring-1 ring-ink"></span>{a}
												</li>
											{/each}
										</ul>
									{/if}
								</article>
							</li>
						{/each}
					</ol>
				{:else}
					<Todo
						class="mt-6"
						label="Belum ada pengalaman kerja/magang/organisasi. Bagian ini otomatis tersembunyi di website online sampai diisi."
						where="Pengalaman"
					/>
				{/if}
			</div>

			<!-- Pendidikan -->
			<div class="lg:col-span-5">
				<h3 class="border-b-2 border-ink pb-2 text-lg font-extrabold uppercase [font-stretch:85%]">
					Pendidikan
				</h3>
				{#if education.length}
					<ul class="mt-6 space-y-4">
						{#each education as item, i (i)}
							<li class="border-2 border-ink p-5">
								<p class="type-label text-[0.65rem] text-smoke">{item.period}</p>
								<h4 class="mt-1 text-lg font-extrabold uppercase [font-stretch:85%]">
									{item.program}
								</h4>
								<p class="font-semibold">{item.institution}</p>
								{#if item.achievements.length}
									<p class="mt-4 type-label text-[0.65rem]">Prestasi</p>
									<ul class="mt-1 list-disc space-y-1 pl-5 text-sm">
										{#each item.achievements as a, j (j)}<li>{a}</li>{/each}
									</ul>
								{/if}
								{#if item.activities.length}
									<p class="mt-4 type-label text-[0.65rem]">Kegiatan</p>
									<ul class="mt-1 list-disc space-y-1 pl-5 text-sm">
										{#each item.activities as a, j (j)}<li>{a}</li>{/each}
									</ul>
								{/if}
							</li>
						{/each}
					</ul>
				{:else}
					<Todo
						class="mt-6"
						label="Isi kampus/sekolah, program studi, dan periode studi."
						where="Pendidikan & Sertifikat"
					/>
				{/if}
			</div>
		</div>
	</section>
{/if}
