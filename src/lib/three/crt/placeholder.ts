/**
 * PLACEHOLDER SEMENTARA — dipakai selama static/models/retro-workshop.glb belum ada.
 *
 * Komposisi CRT sederhana dari primitif three.js. Nama mesh layar memakai konvensi
 * yang sama dengan model Blender (`Screen_Main`, `Screen_Secondary`, `Screen_*`),
 * jadi pemasangan material layar berlaku untuk keduanya.
 */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

interface MonitorSpec {
	name: string;
	width: number;
	height: number;
	depth: number;
	body: THREE.Material;
	/** Panel kontrol di sisi kanan (gaya TV) */
	sidePanel?: boolean;
	antenna?: boolean;
	position: [number, number, number];
	rotationY: number;
}

/** Tekstur noise kecil untuk kesan plastik tua yang tidak sempurna (dipakai bersama). */
function grimeTexture() {
	const size = 128;
	const c = document.createElement('canvas');
	c.width = c.height = size;
	const ctx = c.getContext('2d')!;
	const img = ctx.createImageData(size, size);
	for (let i = 0; i < img.data.length; i += 4) {
		const v = 200 + Math.random() * 55;
		img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
		img.data[i + 3] = 255;
	}
	ctx.putImageData(img, 0, 0);
	const tex = new THREE.CanvasTexture(c);
	tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
	tex.repeat.set(3, 3);
	return tex;
}

/** Bayangan kontak palsu (tanpa shadow map real-time). */
function shadowTexture() {
	const c = document.createElement('canvas');
	c.width = c.height = 128;
	const ctx = c.getContext('2d')!;
	const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 64);
	g.addColorStop(0, 'rgba(0,0,0,0.55)');
	g.addColorStop(1, 'rgba(0,0,0,0)');
	ctx.fillStyle = g;
	ctx.fillRect(0, 0, 128, 128);
	return new THREE.CanvasTexture(c);
}

/** Layar sedikit cembung seperti tabung CRT. */
function screenGeometry(w: number, h: number) {
	const geo = new THREE.PlaneGeometry(w, h, 16, 12);
	const pos = geo.attributes.position;
	for (let i = 0; i < pos.count; i++) {
		const x = pos.getX(i) / (w / 2);
		const y = pos.getY(i) / (h / 2);
		pos.setZ(i, (1 - (x * x + y * y) * 0.5) * 0.06);
	}
	geo.computeVertexNormals();
	return geo;
}

export function createPlaceholderWorkshop() {
	const disposables: { dispose(): void }[] = [];
	const track = <T extends { dispose(): void }>(x: T) => (disposables.push(x), x);

	const grime = track(grimeTexture());
	const mat = {
		beige: track(
			new THREE.MeshStandardMaterial({
				color: '#d8cbb0',
				roughness: 0.72,
				roughnessMap: grime,
				bumpMap: grime,
				bumpScale: 0.6
			})
		),
		teal: track(
			new THREE.MeshStandardMaterial({
				color: '#3f7a76',
				roughness: 0.6,
				roughnessMap: grime,
				bumpMap: grime,
				bumpScale: 0.5
			})
		),
		charcoal: track(
			new THREE.MeshStandardMaterial({ color: '#2b2e35', roughness: 0.55, roughnessMap: grime })
		),
		bezel: track(new THREE.MeshStandardMaterial({ color: '#15171b', roughness: 0.4 })),
		metal: track(
			new THREE.MeshStandardMaterial({ color: '#a7a29a', roughness: 0.35, metalness: 0.7 })
		),
		knob: track(new THREE.MeshStandardMaterial({ color: '#1c1d21', roughness: 0.5 })),
		cable: track(new THREE.MeshStandardMaterial({ color: '#121316', roughness: 0.65 })),
		led: track(new THREE.MeshBasicMaterial({ color: '#ff8a3d', toneMapped: false })),
		shadow: track(
			new THREE.MeshBasicMaterial({
				map: track(shadowTexture()),
				transparent: true,
				depthWrite: false
			})
		)
	};

	// Geometri yang dipakai berulang.
	const knobGeo = track(new THREE.CylinderGeometry(0.075, 0.085, 0.07, 20));
	const grilleGeo = track(new THREE.BoxGeometry(0.22, 0.018, 0.012));
	const footGeo = track(new THREE.BoxGeometry(0.16, 0.06, 0.16));
	const rodGeo = track(new THREE.CylinderGeometry(0.008, 0.012, 1.05, 6));
	const ledGeo = track(new THREE.SphereGeometry(0.022, 8, 8));
	const shadowGeo = track(new THREE.PlaneGeometry(1, 1));

	const root = new THREE.Group();
	root.name = 'RetroWorkshop_Placeholder';

	const FLOOR = -0.92;

	function monitor(spec: MonitorSpec) {
		const g = new THREE.Group();
		g.name = spec.name;
		const { width: w, height: h, depth: d } = spec;
		const panel = spec.sidePanel ? w * 0.24 : 0;

		// Rumah depan
		const shell = new THREE.Mesh(track(new RoundedBoxGeometry(w, h, d * 0.42, 4, 0.09)), spec.body);
		shell.position.z = -d * 0.21;
		g.add(shell);

		// Tabung belakang meruncing (frustum persegi)
		// Putar geometrinya dulu (bukan objeknya) supaya skala lebar/tinggi tidak membuatnya miring.
		const tubeGeo = track(new THREE.CylinderGeometry(0.42, 0.7, d * 0.62, 4, 1));
		tubeGeo.rotateY(Math.PI / 4); // sisi sejajar sumbu
		tubeGeo.rotateX(-Math.PI / 2); // sumbu ke belakang, ujung sempit di belakang
		const tube = new THREE.Mesh(tubeGeo, spec.body);
		tube.scale.set(w * 0.9, h * 0.9, 1);
		tube.position.z = -d * 0.42 - d * 0.31;
		g.add(tube);

		// Bezel + layar
		const sw = (w - panel) * 0.78;
		const sh = h * 0.72;
		const cx = -panel / 2;
		const bezel = new THREE.Mesh(
			track(new RoundedBoxGeometry(sw + 0.12, sh + 0.12, 0.06, 3, 0.05)),
			mat.bezel
		);
		bezel.position.set(cx, 0.02, 0.0);
		g.add(bezel);

		const screen = new THREE.Mesh(track(screenGeometry(sw, sh)));
		screen.name = spec.name.replace('Monitor', 'Screen');
		screen.position.set(cx, 0.02, 0.02);
		g.add(screen);

		// Panel kontrol: knob, kisi speaker, LED
		if (spec.sidePanel) {
			const px = w / 2 - panel / 2 - 0.04;
			[0.32, 0.08].forEach((y) => {
				const knob = new THREE.Mesh(knobGeo, mat.knob);
				knob.rotation.x = Math.PI / 2;
				knob.position.set(px, y * h, 0.03);
				g.add(knob);
			});
			for (let i = 0; i < 6; i++) {
				const bar = new THREE.Mesh(grilleGeo, mat.bezel);
				bar.position.set(px, -h * 0.12 - i * 0.05, 0.005);
				g.add(bar);
			}
			const led = new THREE.Mesh(ledGeo, mat.led);
			led.position.set(px, -h * 0.4, 0.01);
			g.add(led);
		} else {
			const btn = new THREE.Mesh(knobGeo, mat.knob);
			btn.scale.setScalar(0.6);
			btn.rotation.x = Math.PI / 2;
			btn.position.set(w / 2 - 0.16, -h / 2 + 0.11, 0.01);
			g.add(btn);
			const led = new THREE.Mesh(ledGeo, mat.led);
			led.position.set(w / 2 - 0.3, -h / 2 + 0.11, 0.01);
			g.add(led);
		}

		// Kaki
		[-1, 1].forEach((s) => {
			const foot = new THREE.Mesh(footGeo, mat.knob);
			foot.position.set(s * (w / 2 - 0.2), -h / 2 - 0.03, -d * 0.3);
			g.add(foot);
		});

		// Antena "kuping kelinci"
		if (spec.antenna) {
			const base = new THREE.Mesh(
				track(new THREE.SphereGeometry(0.09, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2)),
				mat.metal
			);
			base.position.set(0, h / 2, -d * 0.35);
			g.add(base);
			[-0.5, 0.55].forEach((tilt) => {
				const rod = new THREE.Mesh(rodGeo, mat.metal);
				rod.position.set(Math.sin(tilt) * 0.5, h / 2 + Math.cos(tilt) * 0.5, -d * 0.35);
				rod.rotation.z = -tilt;
				g.add(rod);
			});
		}

		g.position.set(...spec.position);
		g.rotation.y = spec.rotationY;
		root.add(g);

		// Bayangan kontak
		const shadow = new THREE.Mesh(shadowGeo, mat.shadow);
		shadow.rotation.x = -Math.PI / 2;
		shadow.scale.set(w * 1.5, d * 1.6, 1);
		shadow.position.set(spec.position[0], FLOOR + 0.002, spec.position[2] - d * 0.35);
		if (spec.position[1] - h / 2 < FLOOR + 0.2) root.add(shadow);
		return g;
	}

	// Monitor utama (fokus): beige, panel kontrol samping.
	monitor({
		name: 'Monitor_Main',
		width: 2.15,
		height: 1.66,
		depth: 1.5,
		body: mat.beige,
		sidePanel: true,
		position: [0.2, -0.06, 0.45],
		rotationY: -0.14
	});
	// Monitor kedua: teal, menampilkan preview project.
	monitor({
		name: 'Monitor_Secondary',
		width: 1.45,
		height: 1.12,
		depth: 1.15,
		body: mat.teal,
		position: [-1.95, -0.3, -0.05],
		rotationY: 0.42
	});
	// Monitor kecil di atas monitor utama, dengan antena.
	monitor({
		name: 'Monitor_Extra',
		width: 1.02,
		height: 0.8,
		depth: 0.85,
		body: mat.charcoal,
		antenna: true,
		position: [0.62, 1.2, 0.05],
		rotationY: -0.32
	});

	// Kabel dari belakang monitor ke lantai.
	const cables: [number, number, number][][] = [
		[
			[0.6, -0.3, -1.0],
			[0.9, -0.85, -0.6],
			[1.7, -0.9, 0.2],
			[2.2, -0.9, 1.1]
		],
		[
			[-2.1, -0.4, -0.9],
			[-1.6, -0.88, -0.4],
			[-0.7, -0.9, 0.9],
			[-0.1, -0.9, 1.6]
		],
		[
			[0.7, 1.0, -0.6],
			[1.35, 0.6, -0.9],
			[1.55, -0.6, -0.8],
			[1.9, -0.9, -0.3]
		]
	];
	cables.forEach((points) => {
		const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)));
		root.add(new THREE.Mesh(track(new THREE.TubeGeometry(curve, 40, 0.022, 6)), mat.cable));
	});

	return {
		group: root,
		dispose() {
			disposables.forEach((d) => d.dispose());
		}
	};
}
