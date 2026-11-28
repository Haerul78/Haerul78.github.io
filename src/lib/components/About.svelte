<script lang="ts">
	import { onMount } from 'svelte';
	import { gsap } from 'gsap';
	import { ScrollTrigger } from 'gsap/ScrollTrigger';
	import { profile } from '#lib/data/profile.ts';
	import { education } from '#lib/data/resume.ts';
	import Brush from './Brush.svelte';
	import Todo from './Todo.svelte';

	interface Props {
		avatar: string;
	}
	let { avatar }: Props = $props();

	let root: HTMLElement;
	const latestEducation = education[0];
	const paragraphs = profile.about.paragraphs.filter((p) => p.trim());

	onMount(() => {
		gsap.registerPlugin(ScrollTrigger);
		const mm = gsap.matchMedia();
		mm.add('(prefers-reduced-motion: no-preference)', () => {
			// Sapuan kuas "dilukis" saat bagian ini masuk layar.
			root.querySelectorAll<SVGPathElement>('[data-brush]').forEach((path) => {
				const len = path.getTotalLength();
				gsap.fromTo(
					path,
					{ strokeDasharray: len, strokeDashoffset: len },
					{
						strokeDashoffset: 0,
						duration: 1.2,
						ease: 'power2.inOut',
						scrollTrigger: { trigger: path, start: 'top 80%' }
					}
				);
			});
		});
		return () => mm.revert();
	});
</script>

<section id="about" bind:this={root} aria-labelledby="about-title" class="py-16 lg:py-24">
	<div class="grid items-center gap-10 lg:grid-cols-12">
		<!-- Foto dengan sapuan kuas -->
		<div class="relative h-56 overflow-hidden sm:h-72 lg:col-span-3 lg:h-64">
			<Brush
				class="absolute top-1/2 -left-6 z-10 h-36 w-[120%] -translate-y-1/2 mix-blend-multiply"
			/>
			<img
				src={avatar}
				alt="Foto profil GitHub {profile.name}"
				class="absolute inset-y-0 right-0 h-full w-4/5 object-cover contrast-125 grayscale [clip-path:polygon(18%_0,100%_0,100%_100%,0_100%)]"
				width="460"
				height="460"
				loading="lazy"
				decoding="async"
			/>
			<span
				aria-hidden="true"
				class="absolute top-6 right-3 z-20 text-3xl font-light text-paper mix-blend-difference"
				>+</span
			>
		</div>

		<h2
			id="about-title"
			class="px-5 text-[clamp(4rem,9vw,8rem)] type-display [font-weight:600] [font-stretch:70%] sm:px-8 lg:col-span-9 lg:px-0"
		>
			{profile.about.title[0]}<br />
			<span class="relative inline-block">
				<Brush class="absolute -inset-x-4 top-[15%] -z-10 h-[85%] w-[calc(100%+2rem)]" />
				{profile.about.title[1]}
			</span>
		</h2>
	</div>

	<div class="mt-14 grid gap-12 px-5 sm:px-8 lg:grid-cols-12 lg:px-12">
		<div class="space-y-5 text-base leading-relaxed sm:text-lg lg:col-span-6">
			{#each paragraphs as paragraph, i (i)}
				<p>{paragraph}</p>
			{/each}
		</div>

		<dl class="grid content-start gap-x-10 gap-y-8 sm:grid-cols-2 lg:col-span-6">
			<div class="sm:col-span-2">
				<dt class="type-label text-[0.65rem] text-smoke">Fokus teknis</dt>
				<dd class="mt-3">
					<ul class="flex flex-wrap gap-2">
						{#each profile.focus as item (item)}
							<li class="border-2 border-ink px-3 py-1.5 text-sm font-semibold">{item}</li>
						{/each}
					</ul>
				</dd>
			</div>

			<div>
				<dt class="type-label text-[0.65rem] text-smoke">Pendidikan</dt>
				<dd class="mt-2">
					{#if latestEducation}
						<p class="font-bold">{latestEducation.program}</p>
						<p class="text-sm text-smoke">
							{latestEducation.institution}, {latestEducation.period}
						</p>
					{:else}
						<Todo label="Pendidikan belum diisi." where="Pendidikan & Sertifikat" />
					{/if}
				</dd>
			</div>

			<div>
				<dt class="type-label text-[0.65rem] text-smoke">Arah karier</dt>
				<dd class="mt-2">
					{#if profile.about.careerGoal}
						<p class="font-semibold">{profile.about.careerGoal}</p>
					{:else}
						<Todo label="Tulis posisi/peran yang kamu cari." where="Profil & CV" />
					{/if}
				</dd>
			</div>

			<div>
				<dt class="type-label text-[0.65rem] text-smoke">Lokasi</dt>
				<dd class="mt-2 font-semibold">{profile.location}</dd>
			</div>

			{#if profile.availability}
				<div>
					<dt class="type-label text-[0.65rem] text-smoke">Status</dt>
					<dd class="mt-2 flex items-center gap-2 font-semibold">
						<span class="size-2.5 rounded-full bg-volt ring-2 ring-ink"></span>
						{profile.availability}
					</dd>
				</div>
			{/if}
		</dl>
	</div>
</section>
