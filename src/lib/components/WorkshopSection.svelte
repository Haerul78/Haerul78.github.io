<!--
	@component
	Section "Retro CRT Workshop": scene 3D monitor CRT (Threlte) di section tersendiri.
	Layar menampilkan data asli: aktivitas GitHub & screenshot project pilihan.
-->
<script lang="ts">
	import type { Activity } from '#lib/types.ts';
	import { profile } from '#lib/data/profile.ts';
	import ArrowCircle from './ArrowCircle.svelte';
	import RetroWorkshop from './3d/RetroWorkshop.svelte';

	interface Props {
		activity: Activity[];
		workshop: {
			model: string | null;
			fallback: string | null;
			preview: { src: string; title: string } | null;
		};
	}
	let { activity, workshop }: Props = $props();

	const tagline = profile.headline.join(' ').replaceAll('{o}', 'o');
	const content = $derived({
		activity: activity.map((a) => ({ hash: a.hash, repo: a.repo })),
		preview: workshop.preview,
		tagline
	});
</script>

<section
	id="workshop"
	aria-labelledby="workshop-title"
	class="grain overflow-hidden bg-[radial-gradient(120%_100%_at_70%_40%,#1d2b45_0%,#121a2b_50%,#0b0f17_100%)] text-[#e9dcc3]"
>
	<div
		class="mx-auto grid max-w-[90rem] items-center gap-10 px-5 py-20 sm:px-8 lg:grid-cols-12 lg:px-12 lg:py-24"
	>
		<div class="lg:col-span-4">
			<h2 id="workshop-title" class="text-[clamp(3.25rem,7vw,6rem)] type-display text-paper">
				Retro<br /><span class="text-[#ff8a3d]">workshop.</span>
			</h2>
			<p class="mt-5 max-w-sm leading-relaxed text-[#e9dcc3]/80">
				Bengkel kecil tempat project saya dikerjakan. Layar utama menampilkan aktivitas GitHub
				terbaru, layar teal menampilkan salah satu project pilihan.
			</p>
			<p
				class="mt-5 hidden w-fit -rotate-2 bg-[#ff8a3d] px-3 py-1 font-marker text-lg text-ink [@media(hover:hover)]:block"
				aria-hidden="true"
			>
				gerakkan kursor di atas monitor
			</p>
			<a
				href="#projects"
				class="group mt-8 inline-flex items-center gap-3 border-2 border-[#e9dcc3] px-5 py-2.5 text-xs font-bold text-paper uppercase transition-colors hover:bg-[#e9dcc3] hover:text-ink"
			>
				Lihat project
				<ArrowCircle size="xs" variant="volt" class="transition-transform group-hover:rotate-45" />
			</a>
		</div>

		<div class="relative aspect-[16/11] w-full lg:col-span-8">
			<RetroWorkshop modelUrl={workshop.model} fallbackImage={workshop.fallback} {content} />
		</div>
	</div>
</section>
