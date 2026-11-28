<!--
	@component
	Memuat model Blender (GLB) kalau tersedia, kalau tidak memakai placeholder sementara.
	Mesh layar (nama diawali "Screen") mendapat material CRT dengan konten masing-masing.
-->
<script lang="ts">
	import { onDestroy, untrack } from 'svelte';
	import * as THREE from 'three';
	import { T } from '@threlte/core';
	import { useDraco, useGltf, useMeshopt } from '@threlte/extras';
	import { createPlaceholderWorkshop } from '#lib/three/crt/placeholder.ts';
	import {
		patternTexture,
		previewTexture,
		screenMaterial,
		terminalTexture,
		type ScreenContent,
		type ScreenHandles
	} from '#lib/three/crt/screens.ts';

	interface Props {
		/** URL GLB, atau null untuk placeholder. */
		modelUrl: string | null;
		content: ScreenContent;
		/** Dipanggil saat model siap, dengan objek root & material layar. */
		onready: (root: THREE.Object3D, screens: ScreenHandles) => void;
		/** Minta render ulang (renderMode on-demand). */
		invalidate: () => void;
	}
	let { modelUrl, content, onready, invalidate }: Props = $props();

	/** Ukuran target (unit three.js) supaya model apa pun proporsional di frame. */
	const TARGET_SIZE = 4.6;
	const disposables: { dispose(): void }[] = [];

	function assignScreens(root: THREE.Object3D): ScreenHandles {
		const screens: THREE.Mesh[] = [];
		root.traverse((obj) => {
			if (!(obj instanceof THREE.Mesh)) return;
			const matName = Array.isArray(obj.material) ? '' : (obj.material?.name ?? '');
			if (/^screen/i.test(obj.name) || /^screen/i.test(matName)) screens.push(obj);
		});
		// Urutan: Screen_Main dulu, lalu Screen_Secondary, sisanya pola.
		const rank = (m: THREE.Mesh) => (/main/i.test(m.name) ? 0 : /secondary/i.test(m.name) ? 1 : 2);
		screens.sort((a, b) => rank(a) - rank(b));

		const terminal = terminalTexture(content);
		const preview = previewTexture(content, invalidate);
		const pattern = patternTexture();
		disposables.push(terminal.texture, preview, pattern);

		const materials = screens.map((mesh, i) => {
			const m =
				i === 0
					? screenMaterial(terminal.texture, '#ffb15c', 1.2)
					: i === 1
						? screenMaterial(preview, '#7fd1c0', 1.05)
						: screenMaterial(pattern, '#e9dcc3', 0.9);
			mesh.material = m;
			disposables.push(m);
			return m;
		});
		return { materials, blink: terminal.blink };
	}

	/** Pusatkan & skalakan model, lalu taruh dasarnya di "lantai". */
	function normalize(root: THREE.Object3D) {
		const box = new THREE.Box3().setFromObject(root);
		const size = box.getSize(new THREE.Vector3());
		const center = box.getCenter(new THREE.Vector3());
		const scale = TARGET_SIZE / Math.max(size.x, size.y, 0.001);
		const wrap = new THREE.Group();
		root.position.sub(new THREE.Vector3(center.x, box.min.y, center.z));
		wrap.add(root);
		wrap.scale.setScalar(scale);
		wrap.position.y = -0.92;
		return wrap;
	}

	let object = $state<THREE.Object3D | null>(null);

	// URL model tidak berubah selama halaman hidup, jadi cukup dibaca sekali.
	const url = untrack(() => modelUrl);
	if (url) {
		const gltf = useGltf(url, { dracoLoader: useDraco(), meshoptDecoder: useMeshopt() });
		const unsubscribe = gltf.subscribe((value) => {
			if (!value || object) return;
			const handles = assignScreens(value.scene);
			const wrapped = normalize(value.scene);
			object = wrapped;
			onready(wrapped, handles);
		});
		onDestroy(unsubscribe);
	} else {
		const placeholder = createPlaceholderWorkshop();
		disposables.push(placeholder);
		const handles = assignScreens(placeholder.group);
		object = placeholder.group;
		queueMicrotask(() => onready(placeholder.group, handles));
	}

	onDestroy(() => disposables.forEach((d) => d.dispose()));
</script>

{#if object}
	<T is={object} />
{/if}
