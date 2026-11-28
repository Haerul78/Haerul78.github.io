<script lang="ts">
	import { onMount } from 'svelte';
	import { gsap } from 'gsap';
	import { profile } from '#lib/data/profile.ts';
	import type { Activity, Stat } from '#lib/types.ts';
	import ArrowCircle from './ArrowCircle.svelte';
	import CvButton from './CvButton.svelte';
	import SocialLinks from './SocialLinks.svelte';
	import RetroWorkshop from './3d/RetroWorkshop.svelte';

	interface Props {
		stats: Stat[];
		activity: Activity[];
		cv: string | null;
		/** Aset scene 3D (null = belum ada, pakai placeholder/ilustrasi). */
		workshop: {
			model: string | null;
			fallback: string | null;
			preview: { src: string; title: string } | null;
		};
	}
	let { stats, activity, cv, workshop }: Props = $props();

	const tagline = profile.headline.join(' ').replaceAll('{o}', 'o');
	const screenContent = $derived({
		activity: activity.map((a) => ({ hash: a.hash, repo: a.repo })),
		preview: workshop.preview,
		tagline
	});

	let root: HTMLElement;
	const marqueeText = `${profile.availability} ✦ `.repeat(2);

	onMount(() => {
		const mm = gsap.matchMedia();
		mm.add('(prefers-reduced-motion: no-preference)', () => {
			const tl = gsap.timeline({ defaults: { ease: 'expo.out', duration: 1.1 } });
			tl.from('[data-line]', { yPercent: 105, stagger: 0.09 })
				.from('[data-o]', { rotate: -180, scale: 0, duration: 0.9, ease: 'back.out(2)' }, 0.35)
				.from('[data-stage]', { y: 40, opacity: 0, duration: 1.4 }, 0.1)
				.from('[data-fade]', { y: 16, opacity: 0, stagger: 0.06, duration: 0.8 }, 0.5);

			// Angka statistik naik dari nol.
			root.querySelectorAll<HTMLElement>('[data-count]').forEach((el) => {
				const target = Number(el.dataset.count);
				const obj = { v: 0 };
				tl.to(
					obj,
					{
						v: target,
						duration: 1.4,
						ease: 'power3.out',
						onUpdate: () => (el.textContent = String(Math.round(obj.v)))
					},
					0.7
				);
			});
		});

		return () => mm.revert();
	});
</script>

<section bind:this={root} class="mx-auto max-w-[90rem] px-5 pt-6 pb-16 sm:px-8 lg:px-12 lg:pt-10">
	<div class="grid items-center gap-12 lg:grid-cols-12 lg:items-start lg:gap-10">
		<!-- Kiri: sapaan, nama, tagline, ajakan -->
		<div class="min-w-0 lg:col-span-6">
			<h1 aria-label="{profile.greeting} {profile.name}. {tagline}">
				<span data-fade class="block text-sm font-semibold text-smoke" aria-hidden="true"
					>{profile.greeting}</span
				>
				<span data-fade class="mt-1 flex flex-wrap items-center gap-x-4 gap-y-2" aria-hidden="true">
					<span class="text-[clamp(1.35rem,2.4vw,2rem)] font-black uppercase [font-stretch:80%]"
						>{profile.name}</span
					>
					<span class="bg-volt px-2 py-1 type-label text-[0.7rem]" style="line-height:1.2"
						>{profile.tag}</span
					>
				</span>
				<span class="mt-4 block text-[clamp(4rem,8vw,8.75rem)] type-display" aria-hidden="true">
					{#each profile.headline as line, i (i)}
						{@const parts = line.split('{o}')}
						<!-- overflow-hidden hanya di teks, supaya animasi naik "terpotong" rapi -->
						<span class="block overflow-hidden pb-[0.04em]">
							<span data-line class="block whitespace-nowrap">
								{parts[0]}{#if parts.length > 1}<span
										data-o
										class="mx-[0.02em] inline-grid size-[0.74em] translate-y-[0.03em] place-items-center rounded-full border-[0.075em] border-ink align-top"
										><svg
											viewBox="0 0 24 24"
											class="size-[0.38em]"
											fill="none"
											stroke="currentColor"
											stroke-width="3.2"
											><path d="M7 17 17 7M8.5 7H17v8.5" stroke-linecap="square" /></svg
										></span
									>{parts[1]}{/if}
							</span>
						</span>
					{/each}
				</span>
			</h1>

			<p data-fade class="mt-6 max-w-lg text-base leading-relaxed sm:text-lg">
				{profile.intro}
			</p>

			<div data-fade class="mt-6 flex flex-wrap items-center gap-3">
				<a
					href="#projects"
					class="group inline-flex items-center gap-3 border-2 border-ink bg-volt px-5 py-2.5 text-xs font-bold uppercase transition-colors hover:bg-ink hover:text-volt"
				>
					Lihat project
					<ArrowCircle size="xs" class="transition-transform group-hover:rotate-45" />
				</a>
				<CvButton {cv} />
				<SocialLinks class="sm:ml-3" />
			</div>

			{#if stats.length}
				<dl class="mt-14 grid grid-cols-2 gap-y-8 sm:grid-cols-4">
					{#each stats as stat, i (stat.label)}
						<div
							data-fade
							class="flex flex-col pr-6 {i > 0 ? 'sm:border-l sm:border-ink/20 sm:pl-6' : ''}"
						>
							<dt class="order-last mt-2 max-w-[7rem] type-label text-[0.65rem] text-smoke">
								{stat.label}
							</dt>
							<dd class="text-4xl font-extrabold tracking-tight [font-stretch:80%]">
								<span data-count={stat.value}>{stat.value}</span>{stat.suffix ?? ''}
							</dd>
						</div>
					{/each}
				</dl>
			{/if}
		</div>

		<!-- Kanan: Retro CRT Workshop (3D) -->
		<div class="relative min-w-0 lg:col-span-6 lg:mt-14">
			<div
				data-stage
				class="relative aspect-[5/4] w-full overflow-hidden bg-[radial-gradient(120%_90%_at_60%_35%,#1d2b45_0%,#121a2b_48%,#0b0f17_100%)] shadow-[10px_10px_0_var(--color-volt)]"
			>
				<RetroWorkshop
					modelUrl={workshop.model}
					fallbackImage={workshop.fallback}
					content={screenContent}
				/>
				<!-- Garis lantai & vignette tipis -->
				<div
					aria-hidden="true"
					class="pointer-events-none absolute inset-0 bg-[radial-gradient(transparent_55%,rgba(0,0,0,0.45))]"
				></div>
			</div>

			<!-- Badge berputar -->
			<div
				class="absolute -right-3 -bottom-10 z-10 grid size-28 place-items-center rounded-full bg-volt sm:-right-6 sm:size-32"
			>
				<svg aria-hidden="true" viewBox="0 0 100 100" class="absolute inset-0 animate-spin-slow">
					<defs>
						<path id="badge-circle" d="M50 50m-36 0a36 36 0 1 1 72 0a36 36 0 1 1-72 0" />
					</defs>
					<text class="fill-ink text-[8.6px] font-bold uppercase" style="letter-spacing:.18em">
						<textPath href="#badge-circle">{marqueeText}</textPath>
					</text>
				</svg>
				<span class="sr-only">{profile.availability}</span>
				<ArrowCircle size="md" />
			</div>
		</div>
	</div>
</section>
