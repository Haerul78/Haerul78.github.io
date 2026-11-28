/**
 * Layar CRT: tekstur konten (terminal, preview project, pola) + material shader
 * dengan scanline, vignette, dan glow halus. Hanya dipakai di browser.
 */
import * as THREE from 'three';

export interface TerminalLine {
	hash: string;
	repo: string;
}

export interface ScreenContent {
	/** Aktivitas GitHub terbaru (data asli dari build). */
	activity: TerminalLine[];
	/** Screenshot project untuk layar kedua (opsional). */
	preview: { src: string; title: string } | null;
	tagline: string;
}

/** full = desktop (pointer + sway), simple = tablet/mobile (melayang saja), none = reduced motion. */
export type Motion = 'full' | 'simple' | 'none';

export interface ScreenHandles {
	materials: THREE.ShaderMaterial[];
	/** Kedipkan kursor terminal. */
	blink: () => void;
}

const PHOSPHOR = '#ffb15c'; // amber, senada dengan aksen oranye
const TEAL = '#7fd1c0';

function canvas(w: number, h: number) {
	const c = document.createElement('canvas');
	c.width = w;
	c.height = h;
	return { c, ctx: c.getContext('2d')! };
}

function toTexture(c: HTMLCanvasElement) {
	const tex = new THREE.CanvasTexture(c);
	tex.colorSpace = THREE.SRGBColorSpace;
	tex.anisotropy = 4;
	return tex;
}

/** Layar utama: terminal dengan `git log` aktivitas GitHub asli. */
export function terminalTexture(content: ScreenContent) {
	const { c, ctx } = canvas(640, 480);
	let cursorOn = true;

	const draw = () => {
		ctx.fillStyle = '#0b0f0c';
		ctx.fillRect(0, 0, 640, 480);
		ctx.font = '600 26px "Cascadia Code", Consolas, monospace';
		ctx.textBaseline = 'top';
		let y = 44;
		const line = (text: string, color: string, x = 44) => {
			ctx.fillStyle = color;
			ctx.fillText(text, x, y);
			y += 38;
		};
		line('haerul@workshop:~$ git log --recent', PHOSPHOR);
		for (const item of content.activity.slice(0, 5)) {
			ctx.fillStyle = TEAL;
			ctx.fillText(item.hash.slice(0, 7), 44, y);
			ctx.fillStyle = '#e9dcc3';
			ctx.fillText(item.repo.slice(0, 24), 170, y);
			y += 38;
		}
		y += 10;
		line(`> ${content.tagline}`, '#e9dcc3');
		ctx.fillStyle = PHOSPHOR;
		ctx.fillText('haerul@workshop:~$', 44, y);
		if (cursorOn) ctx.fillRect(330, y + 2, 16, 26);
	};
	draw();
	const texture = toTexture(c);
	return {
		texture,
		/** Kedipkan kursor; dipanggil dari loop animasi (murah: kanvas 640x480). */
		blink() {
			cursorOn = !cursorOn;
			draw();
			texture.needsUpdate = true;
		}
	};
}

/** Layar kedua: screenshot project pilihan, atau kartu judul kalau tidak ada gambar. */
export function previewTexture(content: ScreenContent, onLoad: () => void) {
	const { c, ctx } = canvas(640, 480);
	ctx.fillStyle = '#10181b';
	ctx.fillRect(0, 0, 640, 480);
	ctx.fillStyle = TEAL;
	ctx.font = '700 34px Archivo, sans-serif';
	ctx.fillText(content.preview?.title ?? 'Selected work', 44, 220);
	const texture = toTexture(c);

	if (content.preview) {
		const img = new Image();
		img.decoding = 'async';
		img.onload = () => {
			// Isi penuh (cover) dari bagian atas screenshot.
			const scale = Math.max(640 / img.width, 480 / img.height);
			ctx.drawImage(img, 0, 0, img.width * scale, img.height * scale);
			ctx.fillStyle = 'rgba(8,12,14,0.65)';
			ctx.fillRect(0, 404, 640, 76);
			ctx.fillStyle = '#e9dcc3';
			ctx.font = '700 28px Archivo, sans-serif';
			ctx.fillText(content.preview!.title, 28, 432);
			texture.needsUpdate = true;
			onLoad();
		};
		img.src = content.preview.src;
	}
	return texture;
}

/** Layar lain: pola uji warna yang kalem (tanpa konten). */
export function patternTexture() {
	const { c, ctx } = canvas(320, 240);
	const bars = ['#c9c2b0', '#c9b86a', '#6fb3a6', '#6f9a63', '#a5678a', '#a6584f', '#4f5f99'];
	bars.forEach((color, i) => {
		ctx.fillStyle = color;
		ctx.fillRect((i * 320) / bars.length, 0, 320 / bars.length + 1, 170);
	});
	ctx.fillStyle = '#15171c';
	ctx.fillRect(0, 170, 320, 70);
	ctx.fillStyle = '#e9dcc3';
	ctx.font = '700 22px Archivo, sans-serif';
	ctx.fillText('NO SIGNAL', 104, 196);
	return toTexture(c);
}

const VERTEX = /* glsl */ `
varying vec2 vUv;
void main() {
	vUv = uv;
	gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

const FRAGMENT = /* glsl */ `
uniform sampler2D uMap;
uniform float uTime;
uniform float uGlow;
uniform vec3 uTint;
varying vec2 vUv;

void main() {
	// Lengkung tabung CRT (barrel) yang halus.
	vec2 uv = vUv * 2.0 - 1.0;
	uv *= 1.0 + dot(uv, uv) * 0.045;
	uv = uv * 0.5 + 0.5;
	if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) {
		gl_FragColor = vec4(0.02, 0.025, 0.03, 1.0);
		return;
	}

	vec3 col = texture2D(uMap, uv).rgb;
	// Scanline tipis yang bergerak pelan.
	float scan = 0.88 + 0.12 * sin((uv.y + uTime * 0.02) * 900.0);
	// Vignette tabung.
	float vig = smoothstep(1.1, 0.35, length(vUv - 0.5) * 1.6);
	// Glow & "nafas" kecerahan yang sangat halus (tanpa kedip agresif).
	float breathe = 0.97 + 0.03 * sin(uTime * 1.7);
	col = col * scan * vig * breathe * uGlow + uTint * 0.04;
	gl_FragColor = vec4(col, 1.0);
}`;

/** Material layar CRT. Satu material per layar (tekstur berbeda), shader-nya sama. */
export function screenMaterial(map: THREE.Texture, tint = '#ffb15c', glow = 1.15) {
	const t = new THREE.Color(tint);
	return new THREE.ShaderMaterial({
		vertexShader: VERTEX,
		fragmentShader: FRAGMENT,
		uniforms: {
			uMap: { value: map },
			uTime: { value: 0 },
			uGlow: { value: glow },
			uTint: { value: new THREE.Vector3(t.r, t.g, t.b) }
		},
		toneMapped: false
	});
}
