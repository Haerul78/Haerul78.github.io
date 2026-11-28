<script lang="ts">
	import { onMount } from 'svelte';
	import { profile } from '#lib/data/profile.ts';

	let canvas = $state<HTMLCanvasElement>();
	let section: HTMLElement;
	let api = $state<{ shake(): void; tidy(): void } | null>(null);
	let unsupported = $state(false);

	onMount(() => {
		let dispose: (() => void) | undefined;
		let cancelled = false;

		const probe = document.createElement('canvas');
		if (!(probe.getContext('webgl2') || probe.getContext('webgl'))) {
			unsupported = true;
			return;
		}

		// three.js + fisika baru diunduh saat bagian ini mendekati layar.
		const io = new IntersectionObserver(
			async ([entry]) => {
				if (!entry.isIntersecting) return;
				io.disconnect();
				const [{ createKeycaps }] = await Promise.all([
					import('#lib/three/keycaps.ts'),
					document.fonts.load('900 100px Archivo').catch(() => null)
				]);
				if (cancelled) return;
				if (!canvas) return;
				const scene = createKeycaps(canvas, {
					labels: profile.fun.keycaps.slice(0, 24),
					reducedMotion: matchMedia('(prefers-reduced-motion: reduce)').matches
				});
				api = scene;
				dispose = scene.dispose;
			},
			{ rootMargin: '300px' }
		);
		io.observe(section);

		return () => {
			cancelled = true;
			io.disconnect();
			dispose?.();
		};
	});
</script>

<section bind:this={section} id="playground" class="grain overflow-hidden bg-volt">
	<div class="mx-auto max-w-[90rem] px-5 pt-16 sm:px-8 lg:px-12 lg:pt-20">
		<div class="flex flex-wrap items-end justify-between gap-6">
			<div>
				<h2 class="text-[clamp(3.5rem,9vw,8rem)] type-display">Main dulu.</h2>
				<p class="mt-3 max-w-sm">
					Seret keycap untuk melempar, atau klik meja buat bikin gempa kecil.
				</p>
			</div>
			<div class="flex gap-3">
				<button
					type="button"
					class="bg-ink px-5 py-3 text-xs font-bold text-paper uppercase hover:bg-ultra disabled:opacity-40"
					disabled={!api}
					onclick={() => api?.shake()}
				>
					Acak
				</button>
				<button
					type="button"
					class="border-2 border-ink px-5 py-3 text-xs font-bold uppercase hover:bg-paper disabled:opacity-40"
					disabled={!api}
					onclick={() => api?.tidy()}
				>
					Rapikan
				</button>
			</div>
		</div>
	</div>

	<div class="relative h-[26rem] sm:h-[32rem] lg:h-[36rem]">
		{#if unsupported}
			<p class="grid h-full place-items-center px-6 text-center font-marker text-2xl">
				Browser ini belum mendukung WebGL, jadi playground-nya libur dulu.
			</p>
		{:else}
			<canvas
				bind:this={canvas}
				class="absolute inset-0 size-full touch-pan-y"
				aria-label="Playground 3D: keycap bertuliskan {profile.fun.keycaps.join(
					', '
				)} yang bisa diseret dan dilempar."
			></canvas>
			<p
				aria-hidden="true"
				class="pointer-events-none absolute right-6 bottom-6 rotate-[-4deg] bg-paper px-3 py-1 font-marker text-lg sm:right-12"
			>
				coba lempar!
			</p>
		{/if}
	</div>
</section>
