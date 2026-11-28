/**
 * Playground keycap: keycap 3D jatuh ke "meja" dan bisa diseret, dilempar,
 * dan ditabrakkan. Fisika memakai cannon-es.
 */
import * as THREE from 'three';
import * as CANNON from 'cannon-es';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

export interface KeycapOptions {
	labels: string[];
	reducedMotion?: boolean;
}

const PALETTE = [
	{ cap: '#000000', text: '#e3ff1c' },
	{ cap: '#ffffff', text: '#000000' },
	{ cap: '#ff3ea5', text: '#000000' },
	{ cap: '#000000', text: '#ffffff' },
	{ cap: '#ff6a13', text: '#000000' },
	{ cap: '#4b1fff', text: '#ffffff' }
];

const SIZE = { w: 1.1, h: 0.62, d: 1.1 };

function labelTexture(label: string, cap: string, ink: string) {
	const c = document.createElement('canvas');
	c.width = c.height = 256;
	const ctx = c.getContext('2d')!;
	ctx.fillStyle = cap;
	ctx.fillRect(0, 0, 256, 256);
	// Cekungan tipis di permukaan keycap.
	const g = ctx.createRadialGradient(128, 118, 20, 128, 128, 150);
	g.addColorStop(0, 'rgba(255,255,255,0.10)');
	g.addColorStop(1, 'rgba(0,0,0,0.18)');
	ctx.fillStyle = g;
	ctx.fillRect(0, 0, 256, 256);

	const size = label.length <= 1 ? 150 : label.length === 2 ? 120 : label.length === 3 ? 92 : 70;
	ctx.fillStyle = ink;
	ctx.textAlign = 'center';
	ctx.textBaseline = 'middle';
	ctx.font = `900 ${size}px Archivo, sans-serif`;
	(ctx as CanvasRenderingContext2D & { fontStretch?: string }).fontStretch = 'condensed';
	ctx.fillText(label, 128, 136, 220);

	const tex = new THREE.CanvasTexture(c);
	tex.colorSpace = THREE.SRGBColorSpace;
	tex.anisotropy = 4;
	return tex;
}

interface Key {
	mesh: THREE.Mesh;
	body: CANNON.Body;
}

export function createKeycaps(canvas: HTMLCanvasElement, options: KeycapOptions) {
	const { labels, reducedMotion = false } = options;
	const host = canvas.parentElement ?? canvas;
	let raf = 0;
	let disposed = false;
	let last = performance.now();

	// ---------- Render ----------
	const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
	renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
	renderer.setClearColor(0x000000, 0);
	renderer.shadowMap.enabled = true;
	renderer.shadowMap.type = THREE.PCFSoftShadowMap;

	const scene = new THREE.Scene();
	const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
	camera.position.set(0, 17, 11);
	camera.lookAt(0, 0, 0.6);

	scene.add(new THREE.HemisphereLight(0xffffff, 0x998800, 1.5));
	const sun = new THREE.DirectionalLight(0xffffff, 2.4);
	sun.position.set(-5, 14, 6);
	sun.castShadow = true;
	sun.shadow.mapSize.set(2048, 2048);
	Object.assign(sun.shadow.camera, {
		left: -14,
		right: 14,
		top: 14,
		bottom: -14,
		near: 1,
		far: 40
	});
	sun.shadow.radius = 4;
	scene.add(sun);

	const floorMesh = new THREE.Mesh(
		new THREE.PlaneGeometry(80, 80),
		new THREE.ShadowMaterial({ opacity: 0.22 })
	);
	floorMesh.rotation.x = -Math.PI / 2;
	floorMesh.receiveShadow = true;
	scene.add(floorMesh);

	// ---------- Fisika ----------
	const world = new CANNON.World({ gravity: new CANNON.Vec3(0, -30, 0) });
	world.allowSleep = true;
	const capMat = new CANNON.Material('cap');
	world.addContactMaterial(
		new CANNON.ContactMaterial(capMat, capMat, { friction: 0.3, restitution: 0.35 })
	);
	world.defaultContactMaterial.friction = 0.35;
	world.defaultContactMaterial.restitution = 0.3;

	const floor = new CANNON.Body({ type: CANNON.Body.STATIC, shape: new CANNON.Plane() });
	floor.quaternion.setFromEuler(-Math.PI / 2, 0, 0);
	world.addBody(floor);

	// Dinding tak terlihat; posisinya diatur ulang saat ukuran canvas berubah.
	const walls = [0, 1, 2, 3].map(() => {
		const b = new CANNON.Body({ type: CANNON.Body.STATIC, shape: new CANNON.Plane() });
		world.addBody(b);
		return b;
	});
	const bounds = { x: 6, zMin: -4, zMax: 4 };

	// ---------- Keycap ----------
	const geometry = new RoundedBoxGeometry(SIZE.w, SIZE.h, SIZE.d, 4, 0.14);
	const keys: Key[] = labels.map((label, i) => {
		const color = PALETTE[i % PALETTE.length];
		const side = new THREE.MeshStandardMaterial({ color: color.cap, roughness: 0.55 });
		const top = new THREE.MeshStandardMaterial({
			map: labelTexture(label, color.cap, color.text),
			roughness: 0.5
		});
		// Urutan material BoxGeometry: +x, -x, +y (atas), -y, +z, -z
		const mesh = new THREE.Mesh(geometry, [side, side, top, side, side, side]);
		mesh.castShadow = true;
		mesh.receiveShadow = true;
		scene.add(mesh);

		const body = new CANNON.Body({
			mass: 1,
			material: capMat,
			shape: new CANNON.Box(new CANNON.Vec3(SIZE.w / 2, SIZE.h / 2, SIZE.d / 2)),
			linearDamping: 0.05,
			angularDamping: 0.1,
			sleepSpeedLimit: 0.15
		});
		world.addBody(body);
		return { mesh, body };
	});

	function layoutGrid(y: number) {
		const cols = Math.max(3, Math.floor((bounds.x * 2) / (SIZE.w * 1.35)));
		const rows = Math.ceil(keys.length / cols);
		keys.forEach(({ body }, i) => {
			const row = Math.floor(i / cols);
			const inRow = Math.min(cols, keys.length - row * cols);
			const col = i % cols;
			body.position.set(
				(col - (inRow - 1) / 2) * SIZE.w * 1.3,
				y + (y > 1 ? i * 0.35 : 0),
				(row - (rows - 1) / 2) * SIZE.d * 1.3 + (bounds.zMin + bounds.zMax) / 2
			);
			body.velocity.setZero();
			body.angularVelocity.setZero();
			body.quaternion.set(0, 0, 0, 1);
			body.wakeUp();
		});
	}

	function dropRandom() {
		keys.forEach(({ body }, i) => {
			body.position.set(
				(Math.random() * 2 - 1) * bounds.x * 0.7,
				5 + i * 0.55,
				bounds.zMin + 1 + Math.random() * (bounds.zMax - bounds.zMin - 2)
			);
			body.quaternion.setFromEuler(Math.random() * 3, Math.random() * 3, Math.random() * 3);
			body.velocity.set(0, -4, 0);
			body.angularVelocity.set(Math.random() * 6 - 3, Math.random() * 6 - 3, Math.random() * 6 - 3);
			body.wakeUp();
		});
	}

	function shake() {
		keys.forEach(({ body }) => {
			body.wakeUp();
			body.applyImpulse(
				new CANNON.Vec3(
					(Math.random() - 0.5) * 6,
					10 + Math.random() * 6,
					(Math.random() - 0.5) * 6
				),
				new CANNON.Vec3((Math.random() - 0.5) * 0.4, 0, (Math.random() - 0.5) * 0.4)
			);
		});
		start();
	}

	// ---------- Ukuran ----------
	const raycaster = new THREE.Raycaster();
	const groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);

	function floorPoint(nx: number, ny: number) {
		raycaster.setFromCamera(new THREE.Vector2(nx, ny), camera);
		return raycaster.ray.intersectPlane(groundPlane, new THREE.Vector3());
	}

	function resize() {
		const { clientWidth: w, clientHeight: h } = host;
		if (!w || !h) return;
		renderer.setSize(w, h, false);
		camera.aspect = w / h;
		camera.updateProjectionMatrix();

		// Batas meja = area lantai yang terlihat kamera.
		const bl = floorPoint(-1, -1);
		const tl = floorPoint(-1, 1);
		if (bl && tl) {
			bounds.x = Math.max(2.5, Math.min(Math.abs(bl.x), Math.abs(tl.x)) - SIZE.w * 0.6);
			bounds.zMax = bl.z - SIZE.d * 0.6;
			bounds.zMin = tl.z + SIZE.d * 0.6;
		}
		const [left, right, back, front] = walls;
		left.position.set(-bounds.x, 0, 0);
		left.quaternion.setFromEuler(0, Math.PI / 2, 0);
		right.position.set(bounds.x, 0, 0);
		right.quaternion.setFromEuler(0, -Math.PI / 2, 0);
		back.position.set(0, 0, bounds.zMin);
		back.quaternion.setFromEuler(0, 0, 0);
		front.position.set(0, 0, bounds.zMax);
		front.quaternion.setFromEuler(0, Math.PI, 0);
		start();
	}
	const ro = new ResizeObserver(resize);
	ro.observe(host);
	resize();

	// ---------- Seret & lempar ----------
	const jointBody = new CANNON.Body({ mass: 0, type: CANNON.Body.KINEMATIC });
	jointBody.collisionFilterGroup = 0;
	jointBody.collisionFilterMask = 0;
	world.addBody(jointBody);
	let constraint: CANNON.PointToPointConstraint | null = null;
	const dragPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -2.2);
	const ndc = new THREE.Vector2();

	function setNdc(e: PointerEvent) {
		const r = canvas.getBoundingClientRect();
		ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
	}

	const onDown = (e: PointerEvent) => {
		setNdc(e);
		raycaster.setFromCamera(ndc, camera);
		const hit = raycaster.intersectObjects(keys.map((k) => k.mesh))[0];

		if (!hit) {
			// Klik di meja: gelombang kejut ke keycap di sekitarnya.
			const p = floorPoint(ndc.x, ndc.y);
			if (!p) return;
			keys.forEach(({ body }) => {
				const dx = body.position.x - p.x;
				const dz = body.position.z - p.z;
				const dist = Math.hypot(dx, dz);
				if (dist > 3.2) return;
				const force = (3.2 - dist) * 3.2;
				body.wakeUp();
				body.applyImpulse(
					new CANNON.Vec3((dx / (dist || 1)) * force * 0.6, force, (dz / (dist || 1)) * force * 0.6)
				);
			});
			start();
			return;
		}

		const key = keys.find((k) => k.mesh === hit.object)!;
		const local = key.body.pointToLocalFrame(
			new CANNON.Vec3(hit.point.x, hit.point.y, hit.point.z)
		);
		jointBody.position.set(hit.point.x, Math.max(hit.point.y, 2.2), hit.point.z);
		constraint = new CANNON.PointToPointConstraint(
			key.body,
			local,
			jointBody,
			new CANNON.Vec3(0, 0, 0),
			60
		);
		world.addConstraint(constraint);
		key.body.wakeUp();
		canvas.setPointerCapture(e.pointerId);
		canvas.style.cursor = 'grabbing';
		start();
	};

	const onMove = (e: PointerEvent) => {
		setNdc(e);
		if (constraint) {
			raycaster.setFromCamera(ndc, camera);
			const p = raycaster.ray.intersectPlane(dragPlane, new THREE.Vector3());
			if (p) {
				p.x = THREE.MathUtils.clamp(p.x, -bounds.x, bounds.x);
				p.z = THREE.MathUtils.clamp(p.z, bounds.zMin, bounds.zMax);
				jointBody.position.set(p.x, p.y, p.z);
			}
			return;
		}
		raycaster.setFromCamera(ndc, camera);
		const over = raycaster.intersectObjects(keys.map((k) => k.mesh)).length > 0;
		canvas.style.cursor = over ? 'grab' : 'pointer';
	};

	const onUp = (e: PointerEvent) => {
		if (constraint) {
			world.removeConstraint(constraint);
			constraint = null;
		}
		if (canvas.hasPointerCapture(e.pointerId)) canvas.releasePointerCapture(e.pointerId);
		canvas.style.cursor = 'grab';
	};

	canvas.addEventListener('pointerdown', onDown);
	canvas.addEventListener('pointermove', onMove);
	canvas.addEventListener('pointerup', onUp);
	canvas.addEventListener('pointercancel', onUp);

	// ---------- Loop ----------
	let visible = false;
	let dropped = false;
	const io = new IntersectionObserver(
		([entry]) => {
			visible = entry.isIntersecting;
			if (visible && !dropped) {
				dropped = true;
				if (reducedMotion) layoutGrid(SIZE.h / 2);
				else dropRandom();
			}
			if (visible) start();
		},
		{ threshold: 0.25 }
	);
	io.observe(canvas);
	layoutGrid(-20); // sembunyikan di bawah lantai sampai bagian ini terlihat

	function frame(now: number) {
		raf = 0;
		if (disposed || !visible || document.hidden) return;
		const dt = Math.min((now - last) / 1000, 0.05);
		last = now;
		world.step(1 / 60, dt, 4);

		let awake = !!constraint;
		for (const { mesh, body } of keys) {
			// Keycap yang lolos dari meja dikembalikan.
			if (body.position.y < -5 && dropped) {
				body.position.set(0, 6, 0);
				body.velocity.setZero();
			}
			mesh.position.copy(body.position as unknown as THREE.Vector3);
			mesh.quaternion.copy(body.quaternion as unknown as THREE.Quaternion);
			if (body.sleepState !== CANNON.Body.SLEEPING) awake = true;
		}
		renderer.render(scene, camera);
		// Berhenti menggambar kalau semua keycap sudah diam (hemat baterai).
		if (awake) raf = requestAnimationFrame(frame);
	}

	function start() {
		if (!raf && !disposed) {
			last = performance.now();
			raf = requestAnimationFrame(frame);
		}
	}
	const onVisibility = () => !document.hidden && start();
	document.addEventListener('visibilitychange', onVisibility);

	return {
		shake,
		tidy() {
			layoutGrid(reducedMotion ? SIZE.h / 2 : 3);
			start();
		},
		dispose() {
			disposed = true;
			cancelAnimationFrame(raf);
			ro.disconnect();
			io.disconnect();
			document.removeEventListener('visibilitychange', onVisibility);
			canvas.removeEventListener('pointerdown', onDown);
			canvas.removeEventListener('pointermove', onMove);
			canvas.removeEventListener('pointerup', onUp);
			canvas.removeEventListener('pointercancel', onUp);
			geometry.dispose();
			scene.traverse((obj) => {
				if (obj instanceof THREE.Mesh) {
					const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
					mats.forEach((m) => {
						(m as THREE.MeshStandardMaterial).map?.dispose();
						m.dispose();
					});
				}
			});
			floorMesh.geometry.dispose();
			renderer.dispose();
		}
	};
}
