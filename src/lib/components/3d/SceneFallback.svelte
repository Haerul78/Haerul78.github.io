<!--
	@component
	Visual statis: tampil saat SSR, saat scene 3D belum siap, tanpa WebGL, atau di
	perangkat hemat daya. Pakai gambar WebP kalau tersedia, kalau tidak ilustrasi SVG.
-->
<script lang="ts">
	interface Props {
		image: string | null;
		alt: string;
		hidden?: boolean;
	}
	let { image, alt, hidden = false }: Props = $props();
</script>

<div
	class="absolute inset-0 grid place-items-center transition-opacity duration-700 {hidden
		? 'opacity-0'
		: 'opacity-100'}"
	aria-hidden={hidden}
>
	{#if image}
		<img
			src={image}
			{alt}
			class="size-full object-contain"
			width="1200"
			height="1000"
			decoding="async"
		/>
	{:else}
		<svg viewBox="0 0 400 330" class="w-[88%]" role="img" aria-label={alt}>
			<defs>
				<radialGradient id="crt-glow" cx="50%" cy="45%" r="60%">
					<stop offset="0" stop-color="#ffb15c" stop-opacity="0.35" />
					<stop offset="1" stop-color="#ffb15c" stop-opacity="0" />
				</radialGradient>
			</defs>
			<ellipse cx="205" cy="300" rx="185" ry="16" fill="#000" opacity="0.35" />
			<!-- monitor kedua (teal) -->
			<g transform="rotate(4 80 220)">
				<rect x="18" y="168" width="118" height="96" rx="12" fill="#3f7a76" />
				<rect x="30" y="180" width="94" height="70" rx="10" fill="#10181b" />
				<rect x="30" y="180" width="94" height="70" rx="10" fill="#7fd1c0" opacity="0.18" />
			</g>
			<!-- monitor utama (beige) -->
			<rect x="120" y="122" width="190" height="150" rx="14" fill="#d8cbb0" />
			<rect x="134" y="136" width="128" height="104" rx="12" fill="#0b0f0c" />
			<rect x="134" y="136" width="128" height="104" rx="12" fill="url(#crt-glow)" />
			<g fill="#ffb15c" opacity="0.85">
				<rect x="146" y="152" width="70" height="5" rx="2" />
				<rect x="146" y="166" width="96" height="5" rx="2" opacity="0.6" />
				<rect x="146" y="180" width="84" height="5" rx="2" opacity="0.6" />
				<rect x="146" y="194" width="60" height="5" rx="2" opacity="0.6" />
				<rect x="146" y="214" width="10" height="12" />
			</g>
			<circle cx="285" cy="150" r="8" fill="#1c1d21" />
			<circle cx="285" cy="174" r="8" fill="#1c1d21" />
			<g fill="#15171b">
				{#each [196, 204, 212, 220, 228] as y (y)}<rect x="272" {y} width="26" height="3" />{/each}
			</g>
			<circle cx="285" cy="252" r="3" fill="#ff8a3d" />
			<!-- monitor kecil + antena -->
			<g transform="rotate(-5 250 90)">
				<line
					x1="250"
					y1="44"
					x2="222"
					y2="6"
					stroke="#a7a29a"
					stroke-width="3"
					stroke-linecap="round"
				/>
				<line
					x1="250"
					y1="44"
					x2="282"
					y2="8"
					stroke="#a7a29a"
					stroke-width="3"
					stroke-linecap="round"
				/>
				<rect x="204" y="44" width="96" height="76" rx="10" fill="#2b2e35" />
				<rect x="214" y="54" width="72" height="54" rx="8" fill="#c9c2b0" opacity="0.8" />
			</g>
			<!-- kabel -->
			<path
				d="M300 250 C 340 270, 350 300, 392 300"
				stroke="#121316"
				stroke-width="4"
				fill="none"
			/>
		</svg>
	{/if}
</div>
