/**
 * Scene 3D di hero.
 * - Default: blob cair (shader noise) yang bereaksi ke kursor, bisa diputar & "dicolek".
 * - Kalau `modelUrl` diisi (file .glb dari Blender), model itu yang ditampilkan.
 */
import * as THREE from 'three';

export interface HeroSceneOptions {
	modelUrl?: string;
	reducedMotion?: boolean;
	onReady?: () => void;
}

const NOISE = /* glsl */ `
// Simplex noise 3D — Ashima Arts / Stefan Gustavson (MIT)
vec3 mod289(vec3 x){return x-floor(x*(1./289.))*289.;}
vec4 mod289(vec4 x){return x-floor(x*(1./289.))*289.;}
vec4 permute(vec4 x){return mod289(((x*34.)+1.)*x);}
vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-.85373472095314*r;}
float snoise(vec3 v){
	const vec2 C=vec2(1./6.,1./3.);const vec4 D=vec4(0.,.5,1.,2.);
	vec3 i=floor(v+dot(v,C.yyy));vec3 x0=v-i+dot(i,C.xxx);
	vec3 g=step(x0.yzx,x0.xyz);vec3 l=1.-g;vec3 i1=min(g.xyz,l.zxy);vec3 i2=max(g.xyz,l.zxy);
	vec3 x1=x0-i1+C.xxx;vec3 x2=x0-i2+C.yyy;vec3 x3=x0-D.yyy;
	i=mod289(i);
	vec4 p=permute(permute(permute(i.z+vec4(0.,i1.z,i2.z,1.))+i.y+vec4(0.,i1.y,i2.y,1.))+i.x+vec4(0.,i1.x,i2.x,1.));
	float n_=.142857142857;vec3 ns=n_*D.wyz-D.xzx;
	vec4 j=p-49.*floor(p*ns.z*ns.z);vec4 x_=floor(j*ns.z);vec4 y_=floor(j-7.*x_);
	vec4 x=x_*ns.x+ns.yyyy;vec4 y=y_*ns.x+ns.yyyy;vec4 h=1.-abs(x)-abs(y);
	vec4 b0=vec4(x.xy,y.xy);vec4 b1=vec4(x.zw,y.zw);
	vec4 s0=floor(b0)*2.+1.;vec4 s1=floor(b1)*2.+1.;vec4 sh=-step(h,vec4(0.));
	vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy;vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
	vec3 p0=vec3(a0.xy,h.x);vec3 p1=vec3(a0.zw,h.y);vec3 p2=vec3(a1.xy,h.z);vec3 p3=vec3(a1.zw,h.w);
	vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
	p0*=norm.x;p1*=norm.y;p2*=norm.z;p3*=norm.w;
	vec4 m=max(.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.);m=m*m;
	return 42.*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
}`;

const VERTEX = /* glsl */ `
uniform float uTime;
uniform float uAmp;
uniform float uPoke;
uniform vec3 uPull;
uniform float uPullStrength;
varying vec3 vNormal;
varying vec3 vView;
varying float vNoise;
${NOISE}

float field(vec3 p){
	float n = snoise(p * 0.7 + vec3(0.0, uTime * 0.2, uTime * 0.1));
	n += snoise(p * 1.5 - vec3(uTime * 0.3)) * 0.22;
	return n;
}

vec3 displace(vec3 p){
	vec3 dir = normalize(p);
	float n = field(p);
	float pull = pow(max(dot(dir, uPull), 0.0), 5.0) * uPullStrength;
	float ripple = sin(length(p.xy) * 9.0 - uTime * 10.0) * uPoke * 0.12;
	return p + dir * (n * uAmp + pull + ripple);
}

void main(){
	vec3 p = displace(position);
	// Normal dihitung ulang dari dua titik tetangga supaya cahaya ikut lekukan.
	vec3 t = normalize(cross(normal, abs(normal.y) > 0.99 ? vec3(1.,0.,0.) : vec3(0.,1.,0.)));
	vec3 b = normalize(cross(normal, t));
	float e = 0.01;
	vec3 pt = displace(position + t * e);
	vec3 pb = displace(position + b * e);
	vec3 n = normalize(cross(pt - p, pb - p));
	if (dot(n, normal) < 0.0) n = -n;

	vNoise = field(position);
	vec4 mv = modelViewMatrix * vec4(p, 1.0);
	vView = normalize(-mv.xyz);
	vNormal = normalize(normalMatrix * n);
	gl_Position = projectionMatrix * mv;
}`;

const FRAGMENT = /* glsl */ `
uniform vec3 uDeep;
uniform vec3 uMid;
uniform vec3 uPink;
uniform vec3 uVolt;
varying vec3 vNormal;
varying vec3 vView;
varying float vNoise;

void main(){
	vec3 n = normalize(vNormal);
	vec3 L = normalize(vec3(-0.5, 0.9, 0.8));
	float diff = max(dot(n, L), 0.0);
	float fres = pow(1.0 - max(dot(n, vView), 0.0), 2.0);
	float spec = pow(max(dot(reflect(-L, n), vView), 0.0), 36.0);

	vec3 col = mix(uDeep, uMid, smoothstep(0.0, 1.0, diff));
	col = mix(col, uPink, smoothstep(0.25, 0.95, fres + vNoise * 0.35));
	col = mix(col, uVolt, smoothstep(0.38, 0.68, vNoise) * 0.9);
	col += spec * 0.55;

	// Grain halus seperti cat semprot.
	float g = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453);
	col += (g - 0.5) * 0.07;
	gl_FragColor = vec4(col, 1.0);
}`;

/** Hex sRGB -> vec3 apa adanya (shader ini tidak pakai color management). */
function rgb(hex: string) {
	const n = parseInt(hex.slice(1), 16);
	return new THREE.Vector3(((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255);
}

function blobMaterial(amp: number) {
	return new THREE.ShaderMaterial({
		vertexShader: VERTEX,
		fragmentShader: FRAGMENT,
		uniforms: {
			uTime: { value: 0 },
			uAmp: { value: amp },
			uPoke: { value: 0 },
			uPull: { value: new THREE.Vector3(0, 0, 1) },
			uPullStrength: { value: 0 },
			uDeep: { value: rgb('#0a0030') },
			uMid: { value: rgb('#4b1fff') },
			uPink: { value: rgb('#ff3ea5') },
			uVolt: { value: rgb('#e3ff1c') }
		}
	});
}

export function createHeroScene(canvas: HTMLCanvasElement, options: HeroSceneOptions = {}) {
	const { modelUrl, reducedMotion = false, onReady } = options;
	const host = canvas.parentElement ?? canvas;
	let raf = 0;
	let disposed = false;

	const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
	renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
	renderer.setClearColor(0x000000, 0);

	const scene = new THREE.Scene();
	const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 50);
	camera.position.set(0, 0.25, 6.4);

	// Grup yang diputar user.
	const spin = new THREE.Group();
	scene.add(spin);

	const materials: THREE.ShaderMaterial[] = [];
	const disposables: { dispose(): void }[] = [];
	let orb: THREE.Mesh | null = null;

	if (modelUrl) {
		scene.add(new THREE.HemisphereLight(0xffffff, 0x4b1fff, 1.6));
		const key = new THREE.DirectionalLight(0xffffff, 2.2);
		key.position.set(-3, 4, 5);
		scene.add(key);
		const rim = new THREE.DirectionalLight(0xff3ea5, 2);
		rim.position.set(4, -1, -3);
		scene.add(rim);

		import('three/examples/jsm/loaders/GLTFLoader.js').then(({ GLTFLoader }) => {
			new GLTFLoader().load(
				modelUrl,
				(gltf) => {
					if (disposed) return;
					const model = gltf.scene;
					const box = new THREE.Box3().setFromObject(model);
					const size = box.getSize(new THREE.Vector3()).length();
					const center = box.getCenter(new THREE.Vector3());
					model.position.sub(center);
					const wrap = new THREE.Group();
					wrap.add(model);
					wrap.scale.setScalar(3.6 / (size || 1));
					spin.add(wrap);
					onReady?.();
				},
				undefined,
				(err) => console.warn('[hero] model gagal dimuat:', err)
			);
		});
	} else {
		const geo = new THREE.IcosahedronGeometry(1.5, 72);
		const mat = blobMaterial(0.34);
		materials.push(mat);
		const blob = new THREE.Mesh(geo, mat);
		spin.add(blob);

		const orbGeo = new THREE.IcosahedronGeometry(0.3, 24);
		const orbMat = blobMaterial(0.12);
		materials.push(orbMat);
		orb = new THREE.Mesh(orbGeo, orbMat);
		orb.position.set(-1.75, -0.95, 0.6);
		scene.add(orb);

		disposables.push(geo, mat, orbGeo, orbMat);
		queueMicrotask(() => onReady?.());
	}

	// ---------- Interaksi ----------
	const pointer = new THREE.Vector2(0, 0);
	let hover = 0;
	let hoverTarget = 0;
	let poke = 0;
	let dragging = false;
	let lastX = 0;
	let lastY = 0;
	const vel = { x: 0, y: 0 };

	function toLocal(e: PointerEvent) {
		const r = canvas.getBoundingClientRect();
		pointer.set(
			((e.clientX - r.left) / r.width) * 2 - 1,
			-((e.clientY - r.top) / r.height) * 2 + 1
		);
	}

	const onMove = (e: PointerEvent) => {
		toLocal(e);
		hoverTarget = Math.hypot(pointer.x, pointer.y) < 1.1 ? 1 : 0;
		if (dragging) {
			vel.y = (e.clientX - lastX) * 0.008;
			vel.x = (e.clientY - lastY) * 0.008;
			lastX = e.clientX;
			lastY = e.clientY;
		}
	};
	const onDown = (e: PointerEvent) => {
		dragging = true;
		lastX = e.clientX;
		lastY = e.clientY;
		poke = 1;
		canvas.setPointerCapture(e.pointerId);
		canvas.style.cursor = 'grabbing';
	};
	const onUp = (e: PointerEvent) => {
		dragging = false;
		if (canvas.hasPointerCapture(e.pointerId)) canvas.releasePointerCapture(e.pointerId);
		canvas.style.cursor = 'grab';
	};
	const onLeave = () => (hoverTarget = 0);

	canvas.style.cursor = 'grab';
	canvas.addEventListener('pointermove', onMove);
	canvas.addEventListener('pointerdown', onDown);
	canvas.addEventListener('pointerup', onUp);
	canvas.addEventListener('pointercancel', onUp);
	canvas.addEventListener('pointerleave', onLeave);

	// ---------- Ukuran & visibilitas ----------
	function resize() {
		const { clientWidth: w, clientHeight: h } = host;
		if (!w || !h) return;
		renderer.setSize(w, h, false);
		camera.aspect = w / h;
		camera.updateProjectionMatrix();
	}
	const ro = new ResizeObserver(resize);
	ro.observe(host);
	resize();

	let visible = true;
	const io = new IntersectionObserver(([entry]) => {
		visible = entry.isIntersecting;
		if (visible) start();
	});
	io.observe(canvas);

	// ---------- Loop ----------
	let last = performance.now();
	let time = 0;
	const pull = new THREE.Vector3();
	const inverse = new THREE.Quaternion();

	function frame() {
		raf = 0;
		if (disposed || !visible || document.hidden) return;
		const now = performance.now();
		const dt = Math.min((now - last) / 1000, 0.05);
		last = now;
		if (!reducedMotion) time += dt;

		hover += (hoverTarget - hover) * 0.06;
		poke *= 0.94;

		// Putaran: otomatis pelan + lemparan dari drag.
		if (!dragging) {
			vel.x *= 0.95;
			vel.y *= 0.95;
		}
		spin.rotation.y += vel.y + (reducedMotion ? 0 : dt * 0.15);
		spin.rotation.x = THREE.MathUtils.clamp(spin.rotation.x + vel.x, -1.2, 1.2);

		// Condong sedikit ke arah kursor.
		spin.position.x += (pointer.x * 0.12 * hover - spin.position.x) * 0.08;
		spin.position.y += (pointer.y * 0.12 * hover - spin.position.y) * 0.08;

		// Arah kursor diubah ke ruang lokal blob supaya tonjolannya selalu menghadap kursor.
		pull
			.set(pointer.x, pointer.y, 0.9)
			.normalize()
			.applyQuaternion(inverse.copy(spin.quaternion).invert());

		for (const m of materials) {
			m.uniforms.uTime.value = time;
			m.uniforms.uPoke.value = poke;
			m.uniforms.uPullStrength.value = hover * 0.35;
			(m.uniforms.uPull.value as THREE.Vector3).copy(pull);
		}
		if (orb) {
			orb.position.y = -0.95 + Math.sin(time * 1.4) * 0.15;
			orb.rotation.y += dt * 0.6;
		}

		renderer.render(scene, camera);
		raf = requestAnimationFrame(frame);
	}

	function start() {
		if (!raf && !disposed) {
			last = performance.now();
			raf = requestAnimationFrame(frame);
		}
	}
	const onVisibility = () => !document.hidden && start();
	document.addEventListener('visibilitychange', onVisibility);
	start();

	return {
		dispose() {
			disposed = true;
			cancelAnimationFrame(raf);
			ro.disconnect();
			io.disconnect();
			document.removeEventListener('visibilitychange', onVisibility);
			canvas.removeEventListener('pointermove', onMove);
			canvas.removeEventListener('pointerdown', onDown);
			canvas.removeEventListener('pointerup', onUp);
			canvas.removeEventListener('pointercancel', onUp);
			canvas.removeEventListener('pointerleave', onLeave);
			disposables.forEach((d) => d.dispose());
			scene.traverse((obj) => {
				if (obj instanceof THREE.Mesh) {
					obj.geometry.dispose();
					const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
					mats.forEach((mat) => mat.dispose());
				}
			});
			renderer.dispose();
		}
	};
}
