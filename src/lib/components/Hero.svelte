<script lang="ts">
	import { onMount } from 'svelte';
	import { gsap } from 'gsap';
	import { profile } from '#lib/data/profile.ts';
	import type { Activity, Stat } from '#lib/types.ts';
	import ArrowCircle from './ArrowCircle.svelte';
	import HeroScene from './HeroScene.svelte';
	import CvButton from './CvButton.svelte';
	import SocialLinks from './SocialLinks.svelte';

	interface Props {
		stats: Stat[];
		activity: Activity[];
		cv: string | null;
	}
	let { stats, activity, cv }: Props = $props();

	const tagline = profile.headline.join(' ').replaceAll('{o}', 'o');

	let root: HTMLElement;
	let now = $state<number | null>(null);

	const rtf = new Intl.RelativeTimeFormat('id', { numeric: 'auto', style: 'narrow' });
	const dateFmt = new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short' });

	function when(iso: string, current: number | null) {
		if (current === null) return dateFmt.format(new Date(iso));
		const days = Math.round((new Date(iso).getTime() - current) / 86_400_000);
		if (Math.abs(days) < 30) return rtf.format(days, 'day');
		const months = Math.round(days / 30);
		if (Math.abs(months) < 12) return rtf.format(months, 'month');
		return rtf.format(Math.round(days / 365), 'year');
	}

	const marqueeText = `${profile.availability} ✦ `.repeat(2);

	onMount(() => {
		now = Date.now();

		const mm = gsap.matchMedia();
		mm.add('(prefers-reduced-motion: no-preference)', () => {
			const tl = gsap.timeline({ defaults: { ease: 'expo.out', duration: 1.1 } });
			tl.from('[data-line]', { yPercent: 105, stagger: 0.09 })
				.from('[data-o]', { rotate: -180, scale: 0, duration: 0.9, ease: 'back.out(2)' }, 0.35)
				.from('[data-blob]', { scale: 0.4, opacity: 0, duration: 1.6 }, 0.1)
				.from('[data-terminal]', { y: 80, rotate: 14, opacity: 0, duration: 1 }, 0.55)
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
	<div class="grid items-center gap-12 lg:grid-cols-12">
		<!-- Kiri: nama, tagline, ajakan -->
		<div class="lg:col-span-7">
			<h1 aria-label="{profile.name}. {tagline}">
				<span data-fade class="flex flex-wrap items-center gap-x-4 gap-y-2" aria-hidden="true">
					<span class="text-[clamp(1.35rem,2.4vw,2rem)] font-black uppercase [font-stretch:80%]"
						>{profile.name}</span
					>
					<span class="bg-volt px-2 py-1 type-label text-[0.7rem]" style="line-height:1.2"
						>{profile.tag}</span
					>
				</span>
				<span class="mt-4 block text-[clamp(4rem,8.6vw,9.5rem)] type-display" aria-hidden="true">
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

		<!-- Kanan: visual -->
		<div class="relative mx-auto aspect-square w-full max-w-xl lg:col-span-5">
			<!-- Globe wireframe -->
			<svg
				aria-hidden="true"
				viewBox="0 0 100 100"
				class="absolute top-[2%] right-[2%] w-[30%] text-ink"
				fill="none"
				stroke="currentColor"
				stroke-width="0.6"
			>
				<circle cx="50" cy="50" r="46" />
				<ellipse cx="50" cy="50" rx="18" ry="46" />
				<ellipse cx="50" cy="50" rx="34" ry="46" />
				<path d="M4 50h92M9 30h82M9 70h82M20 14h60M20 86h60M50 4v92" />
			</svg>
			<span aria-hidden="true" class="absolute top-[18%] right-[-2%] text-2xl font-light">+</span>

			<!-- Blob 3D (three.js) -->
			<div data-blob class="absolute inset-[-6%_-4%_6%_-4%]">
				<HeroScene />
			</div>

			<!-- Terminal aktivitas GitHub -->
			{#if activity.length}
				<div
					data-terminal
					role="group"
					aria-label="Aktivitas terbaru di GitHub"
					class="absolute -bottom-[8%] -left-[4%] w-[min(78%,21rem)] -rotate-3 bg-ink p-4 font-mono text-[0.7rem] leading-relaxed text-paper shadow-[10px_10px_0_var(--color-volt)] sm:text-xs"
				>
					<span
						aria-hidden="true"
						class="absolute -top-3 left-1/2 h-6 w-24 -translate-x-1/2 rotate-2 bg-hot/80"
					></span>
					<p aria-hidden="true" class="mb-2 flex items-center gap-1.5 text-paper/50">
						<span class="size-2 rounded-full bg-hot"></span>
						<span class="size-2 rounded-full bg-tang"></span>
						<span class="size-2 rounded-full bg-volt"></span>
						<span class="ml-2">aktivitas terbaru di GitHub</span>
					</p>
					<p><span class="text-volt">$</span> git log --recent</p>
					<ol>
						{#each activity as item (item.repo)}
							<li class="flex gap-2 whitespace-nowrap">
								<span class="text-tang">{item.hash}</span>
								<span class="min-w-0 truncate">{item.repo}</span>
								<span class="ml-auto shrink-0 text-paper/50">{when(item.pushedAt, now)}</span>
							</li>
						{/each}
					</ol>
					<p><span class="text-volt">$</span> <span class="animate-blink">▍</span></p>
				</div>
			{/if}

			<!-- Badge berputar -->
			<div
				class="absolute top-[46%] right-[-2%] z-10 grid size-[28%] place-items-center overflow-hidden rounded-full bg-volt"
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
