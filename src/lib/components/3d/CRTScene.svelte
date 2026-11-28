<!--
	@component
	Komposisi scene: kamera, cahaya, model, animasi otomatis, dan interaksi pointer.
	Animasi berjalan lewat useTask dan langsung mengubah objek three.js (bukan state
	Svelte) supaya tidak ada update reaktif di setiap frame.
-->
<script lang="ts">
	import * as THREE from 'three';
	import { T, useTask, useThrelte } from '@threlte/core';
	import type { Motion, ScreenContent, ScreenHandles } from '#lib/three/crt/screens.ts';
	import CRTModel from './CRTModel.svelte';
	import SceneLighting from './SceneLighting.svelte';

	interface Props {
		modelUrl: string | null;
		content: ScreenContent;
		/** Koordinat pointer ternormalisasi (-1..1); objek biasa, diubah oleh event DOM. */
		pointer: { x: number; y: number; active: boolean };
		motion: Motion;
		/** false saat hero tidak terlihat: animasi berhenti. */
		visible: () => boolean;
		onready: () => void;
	}
	let { modelUrl, content, pointer, motion, visible, onready }: Props = $props();

	const { size, invalidate } = useThrelte();

	const FOV = 30;
	/** Rotasi maksimal karena pointer: ~7° horizontal, ~4° vertikal. */
	const MAX_YAW = THREE.MathUtils.degToRad(7);
	const MAX_PITCH = THREE.MathUtils.degToRad(4);

	let camera = $state<THREE.PerspectiveCamera>();
	let rig = $state<THREE.Group>();
	let bounds: THREE.Box3 | null = null;
	let screens: ScreenHandles | null = null;

	/** Bingkai kamera supaya seluruh komposisi terlihat di rasio apa pun. */
	function frame() {
		if (!camera || !bounds) return;
		const { width, height } = size.current;
		if (!width || !height) return;
		const aspect = width / height;
		const box = bounds.getSize(new THREE.Vector3());
		const center = bounds.getCenter(new THREE.Vector3());
		const tan = Math.tan(THREE.MathUtils.degToRad(FOV / 2));
		const fitH = box.y / 2 / tan;
		const fitW = box.x / 2 / (tan * aspect);
		const distance = Math.max(fitH, fitW) * 0.98 + box.z * 0.2;
		camera.position.set(center.x + distance * 0.1, center.y + distance * 0.13, center.z + distance);
		camera.lookAt(center);
		camera.updateProjectionMatrix();
		invalidate();
	}

	$effect(() => {
		// Bingkai ulang saat ukuran canvas berubah.
		void $size;
		frame();
	});

	function handleReady(root: THREE.Object3D, handles: ScreenHandles) {
		screens = handles;
		root.updateWorldMatrix(true, true);
		bounds = new THREE.Box3().setFromObject(root);
		frame();
		invalidate();
		onready();
	}

	// ---------- Animasi ----------
	const damp = (from: number, to: number, lambda: number, dt: number) =>
		from + (to - from) * (1 - Math.exp(-lambda * dt));
	let time = 0;
	let blinkAt = 0;
	let yaw = 0;
	let pitch = 0;

	useTask(
		(dt) => {
			if (!rig) return;
			const delta = Math.min(dt, 0.05);
			time += delta;

			// A. Melayang pelan
			rig.position.y = Math.sin(time * 0.7) * 0.05;

			// B. Rotasi lembut + C. pointer (hanya di mode "full")
			const usePointer = motion === 'full' && pointer.active;
			yaw = damp(yaw, usePointer ? pointer.x * MAX_YAW : 0, 3.2, delta);
			pitch = damp(pitch, usePointer ? -pointer.y * MAX_PITCH : 0, 3.2, delta);
			const sway = motion === 'full' ? Math.sin(time * 0.23) * 0.035 : 0;
			rig.rotation.y = yaw + sway;
			rig.rotation.x = pitch;
			rig.position.x = damp(rig.position.x, usePointer ? pointer.x * 0.08 : 0, 3, delta);

			// D. Efek layar
			if (screens) {
				for (const m of screens.materials) m.uniforms.uTime.value = time;
				if (time - blinkAt > 0.55) {
					blinkAt = time;
					screens.blink();
				}
			}
		},
		{ running: () => motion !== 'none' && visible() }
	);
</script>

<T.PerspectiveCamera
	makeDefault
	bind:ref={camera}
	fov={FOV}
	near={0.1}
	far={60}
	position={[0.6, 1, 11]}
/>

<SceneLighting />

<T.Group bind:ref={rig}>
	<CRTModel {modelUrl} {content} onready={handleReady} {invalidate} />
</T.Group>
