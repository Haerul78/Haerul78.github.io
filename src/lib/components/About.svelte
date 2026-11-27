<script lang="ts">
	import { onMount } from 'svelte';
	import { gsap } from 'gsap';
	import { ScrollTrigger } from 'gsap/ScrollTrigger';
	import { profile } from '#lib/data/profile.ts';
	import ArrowCircle from './ArrowCircle.svelte';
	import Brush from './Brush.svelte';

	interface Props {
		avatar: string;
	}
	let { avatar }: Props = $props();

	let root: HTMLElement;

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

<section id="about" bind:this={root} class="grid items-center gap-10 py-16 lg:grid-cols-12 lg:py-24">
	<!-- Foto dengan sapuan kuas -->
	<div class="relative h-56 overflow-hidden sm:h-72 lg:col-span-3 lg:h-64">
		<Brush class="absolute -left-6 top-1/2 z-10 h-36 w-[120%] -translate-y-1/2 mix-blend-multiply" />
		<img
			src={avatar}
			alt="Foto {profile.name}"
			class="absolute inset-y-0 right-0 h-full w-4/5 object-cover grayscale contrast-125 [clip-path:polygon(18%_0,100%_0,100%_100%,0_100%)]"
			width="460"
			height="460"
			loading="lazy"
		/>
		<span aria-hidden="true" class="absolute top-6 right-3 z-20 text-3xl font-light text-paper mix-blend-difference">+</span>
	</div>

	<h2 class="type-display px-5 text-[clamp(4rem,9vw,8rem)] [font-stretch:70%] [font-weight:600] sm:px-8 lg:col-span-5 lg:px-0">
		{profile.about.title[0]}<br />
		<span class="relative inline-block">
			<Brush class="absolute -inset-x-4 top-[15%] -z-10 h-[85%] w-[calc(100%+2rem)]" />
			{profile.about.title[1]}
		</span>
	</h2>

	<div class="px-5 sm:px-8 lg:col-span-4 lg:pr-12 lg:pl-0">
		<p class="max-w-sm text-base leading-relaxed">{profile.about.text}</p>
		{#if profile.cvUrl}
			<a
				href={profile.cvUrl}
				download
				class="mt-6 inline-flex items-center gap-4 bg-ink px-5 py-3 text-xs font-bold text-paper uppercase hover:bg-ultra"
			>
				Unduh CV (PDF)
				<ArrowCircle size="xs" variant="volt" class="rotate-90" />
			</a>
		{:else}
			<a
				href="#stack"
				class="mt-6 inline-flex items-center gap-4 bg-ink px-5 py-3 text-xs font-bold text-paper uppercase hover:bg-ultra"
			>
				Lihat stack saya
				<ArrowCircle size="xs" variant="volt" />
			</a>
		{/if}
	</div>
</section>
