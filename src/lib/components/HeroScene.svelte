<!--
	@component
	Canvas three.js untuk hero. Selama three.js belum siap (atau WebGL tidak ada),
	blob CSS di bawahnya tetap tampil sebagai cadangan.
-->
<script lang="ts">
	import { onMount } from 'svelte';
	import { profile } from '#lib/data/profile.ts';

	let canvas: HTMLCanvasElement;
	let ready = $state(false);

	function hasWebGL() {
		try {
			const c = document.createElement('canvas');
			return !!(c.getContext('webgl2') || c.getContext('webgl'));
		} catch {
			return false;
		}
	}

	onMount(() => {
		if (!hasWebGL()) return;
		let dispose: (() => void) | undefined;
		let cancelled = false;
		const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

		import('#lib/three/hero.ts').then(({ createHeroScene }) => {
			if (cancelled) return;
			dispose = createHeroScene(canvas, {
				modelUrl: profile.fun.heroModel || undefined,
				reducedMotion,
				onReady: () => (ready = true)
			}).dispose;
		});

		return () => {
			cancelled = true;
			dispose?.();
		};
	});
</script>

<!-- Cadangan CSS -->
<div
	aria-hidden="true"
	class="grain absolute inset-[10%_12%_14%_8%] overflow-hidden transition-opacity duration-700 {ready
		? 'opacity-0'
		: ''}"
	style="border-radius: 58% 42% 55% 45% / 47% 58% 42% 53%; background:
		radial-gradient(circle at 72% 78%, #e3ff1c 0 6%, rgba(227,255,28,.55) 14%, transparent 30%),
		radial-gradient(circle at 28% 26%, #ffd1f1 0 3%, #ff3ea5 12%, rgba(255,62,165,0) 38%),
		radial-gradient(circle at 60% 40%, #8a4dff 0%, #4b1fff 38%, #16006b 68%, #050018 92%);
		box-shadow: inset -40px -50px 90px rgba(0,0,0,.6), inset 24px 24px 70px rgba(255,120,230,.35);"
></div>

<canvas
	bind:this={canvas}
	class="absolute inset-0 size-full touch-pan-y transition-opacity duration-700 {ready
		? 'opacity-100'
		: 'opacity-0'}"
	aria-label="Blob 3D interaktif. Seret untuk memutar, klik untuk mencolek."
></canvas>
