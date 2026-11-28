<!--
	@component
	Threlte Canvas + konfigurasi renderer. Dimuat dinamis (lazy) oleh RetroWorkshop
	hanya di browser, jadi three.js/Threlte tidak ikut SSR maupun bundle awal.
-->
<script lang="ts">
	import { ACESFilmicToneMapping, WebGLRenderer } from 'three';
	import { Canvas } from '@threlte/core';
	import type { Motion, ScreenContent } from '#lib/three/crt/screens.ts';
	import CRTScene from './CRTScene.svelte';

	interface Props {
		modelUrl: string | null;
		content: ScreenContent;
		pointer: { x: number; y: number; active: boolean };
		motion: Motion;
		/** Batas device pixel ratio (lebih rendah di tablet/ponsel). */
		dpr: [number, number];
		visible: () => boolean;
		onready: () => void;
		onerror: () => void;
	}
	let { modelUrl, content, pointer, motion, dpr, visible, onready, onerror }: Props = $props();

	function createRenderer(canvas: HTMLCanvasElement) {
		try {
			return new WebGLRenderer({
				canvas,
				alpha: true,
				antialias: dpr[1] <= 1.5,
				powerPreference: 'high-performance'
			});
		} catch (err) {
			onerror();
			throw err;
		}
	}
</script>

<Canvas
	{dpr}
	renderMode="on-demand"
	toneMapping={ACESFilmicToneMapping}
	shadows={false}
	{createRenderer}
>
	<CRTScene {modelUrl} {content} {pointer} {motion} {visible} {onready} />
</Canvas>
