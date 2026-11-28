<!--
	@component
	Perjalanan belajar: urutan kronologis perkembangan teknis (bukan riwayat kerja).
-->
<script lang="ts">
	import { journey } from '#lib/data/resume.ts';

	// Data disimpan dari yang terbaru; ditampilkan dari yang terlama supaya pertumbuhannya terbaca.
	const steps = [...journey].reverse();
	const cols = ['lg:grid-cols-1', 'lg:grid-cols-2', 'lg:grid-cols-3', 'lg:grid-cols-4'][
		Math.min(steps.length, 4) - 1
	];
</script>

{#if steps.length}
	<section
		id="journey"
		aria-labelledby="journey-title"
		class="grain overflow-hidden bg-ink text-paper"
	>
		<div class="mx-auto max-w-[90rem] px-5 py-20 sm:px-8 lg:px-12 lg:py-28">
			<div class="flex flex-wrap items-end justify-between gap-8">
				<div>
					<h2 id="journey-title" class="text-[clamp(3rem,7vw,6rem)] type-display">
						Perjalanan<br /><span class="text-volt">belajar</span>
					</h2>
					<p class="mt-5 max-w-md text-paper/70">
						Bagaimana skill saya tumbuh dari tahun ke tahun, dilihat dari project yang saya buat.
					</p>
				</div>
				<p
					aria-hidden="true"
					class="hidden rotate-6 rounded-[50%] border-2 border-paper px-6 py-4 text-center font-marker text-xl leading-tight sm:block"
				>
					Masih<br />terus<br />belajar
				</p>
			</div>

			<ol
				class="relative mt-16 grid gap-10 border-l-2 border-paper/20 pl-8 {cols} lg:border-t-2 lg:border-l-0 lg:pt-10 lg:pl-0"
			>
				{#each steps as step, i (i)}
					<li class="relative lg:pr-6">
						<span
							class="absolute top-1.5 -left-[39px] size-3.5 rounded-full bg-volt ring-4 ring-ink lg:-top-[49px] lg:left-0"
						></span>
						<p class="font-marker text-3xl text-hot">{step.period}</p>
						<h3 class="mt-2 text-xl leading-tight font-extrabold uppercase [font-stretch:85%]">
							{step.title}
						</h3>
						<p class="mt-2 type-label text-[0.65rem] text-paper/50">{step.place}</p>
						<p class="mt-3 text-sm leading-relaxed text-paper/75">{step.text}</p>
					</li>
				{/each}
			</ol>
		</div>
	</section>
{/if}
