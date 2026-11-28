<!--
	@component
	Wadah scene "Retro CRT Workshop" di hero.

	- SSR & sebelum siap: SceneFallback (gambar statis / ilustrasi SVG), jadi tidak ada
	  hydration mismatch dan konten hero tetap ter-render di server.
	- Di browser (onMount): pilih tingkat kualitas, lalu muat WorkshopCanvas secara dinamis.
	- Tanpa WebGL, mode hemat data, atau memori rendah: tetap pakai fallback statis.
-->
<script lang="ts">
	import { onMount, type Component } from 'svelte';
	import type { Motion, ScreenContent } from '#lib/three/crt/screens.ts';
	import SceneFallback from './SceneFallback.svelte';

	interface Props {
		/** /models/retro-workshop.glb kalau file ada, null = placeholder. */
		modelUrl: string | null;
		/** Gambar statis (WebP) untuk fallback, null = ilustrasi SVG. */
		fallbackImage: string | null;
		content: ScreenContent;
	}
	let { modelUrl, fallbackImage, content }: Props = $props();

	type CanvasProps = {
		modelUrl: string | null;
		content: ScreenContent;
		pointer: { x: number; y: number; active: boolean };
		motion: Motion;
		dpr: [number, number];
		visible: () => boolean;
		onready: () => void;
		onerror: () => void;
	};

	let container: HTMLDivElement;
	let Scene = $state<Component<CanvasProps> | null>(null);
	let phase = $state<'idle' | 'loading' | 'ready' | 'static'>('idle');
	let motion = $state<Motion>('simple');
	let dpr = $state<[number, number]>([1, 1.5]);

	// Nilai yang berubah tiap frame/event: objek biasa, bukan $state.
	const pointer = { x: 0, y: 0, active: false };
	let inView = false;

	const alt =
		'Ilustrasi beberapa monitor CRT retro: monitor utama menampilkan terminal, monitor teal menampilkan preview project.';

	function hasWebGL() {
		try {
			const c = document.createElement('canvas');
			return !!(c.getContext('webgl2') || c.getContext('webgl'));
		} catch {
			return false;
		}
	}

	onMount(() => {
		const nav = navigator as Navigator & {
			connection?: { saveData?: boolean };
			deviceMemory?: number;
		};
		const lowEnd =
			nav.connection?.saveData === true ||
			(nav.deviceMemory !== undefined && nav.deviceMemory <= 2);
		if (!hasWebGL() || lowEnd) {
			phase = 'static';
			return;
		}

		const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
		const coarse = matchMedia('(hover: none), (pointer: coarse)').matches;
		const width = window.innerWidth;
		if (width >= 1024 && !coarse) {
			motion = 'full';
			dpr = [1, 1.75];
		} else if (width >= 768) {
			motion = 'simple';
			dpr = [1, 1.25];
		} else {
			motion = 'simple';
			dpr = [1, 1];
		}
		if (reduced) motion = 'none';

		// Interaksi pointer hanya di desktop (pointer halus).
		const onMove = (e: PointerEvent) => {
			const r = container.getBoundingClientRect();
			pointer.x = ((e.clientX - r.left) / r.width) * 2 - 1;
			pointer.y = -(((e.clientY - r.top) / r.height) * 2 - 1);
			pointer.active = true;
		};
		const onLeave = () => (pointer.active = false);
		if (motion === 'full') {
			container.addEventListener('pointermove', onMove);
			container.addEventListener('pointerleave', onLeave);
		}

		// Lazy load: muat three.js + Threlte saat hero dekat layar; jeda animasi saat tidak terlihat.
		let cancelled = false;
		const io = new IntersectionObserver(
			([entry]) => {
				inView = entry.isIntersecting;
				if (inView && phase === 'idle') {
					phase = 'loading';
					import('./WorkshopCanvas.svelte')
						.then((mod) => {
							if (!cancelled) Scene = mod.default as Component<CanvasProps>;
						})
						.catch(() => (phase = 'static'));
				}
			},
			{ rootMargin: '200px' }
		);
		io.observe(container);

		return () => {
			cancelled = true;
			io.disconnect();
			container.removeEventListener('pointermove', onMove);
			container.removeEventListener('pointerleave', onLeave);
		};
	});
</script>

<div bind:this={container} class="relative size-full">
	<SceneFallback image={fallbackImage} {alt} hidden={phase === 'ready'} />

	{#if Scene && phase !== 'static'}
		<div
			class="absolute inset-0 transition-opacity duration-700 {phase === 'ready'
				? 'opacity-100'
				: 'opacity-0'}"
			aria-hidden="true"
		>
			<Scene
				{modelUrl}
				{content}
				{pointer}
				{motion}
				{dpr}
				visible={() => inView}
				onready={() => (phase = 'ready')}
				onerror={() => (phase = 'static')}
			/>
		</div>
	{/if}

	{#if phase === 'loading'}
		<p
			class="absolute right-4 bottom-4 flex items-center gap-2 text-xs font-semibold text-[#e9dcc3]"
			role="status"
		>
			<span class="size-2 animate-pulse rounded-full bg-[#ff8a3d]" aria-hidden="true"></span>
			Memuat workshop 3D…
		</p>
	{/if}

	<!-- Isi layar untuk pembaca layar -->
	<div class="sr-only">
		<p>{alt}</p>
		{#if content.activity.length}
			<p>Aktivitas GitHub terbaru:</p>
			<ul>
				{#each content.activity as item (item.repo)}<li>{item.repo}</li>{/each}
			</ul>
		{/if}
	</div>
</div>
