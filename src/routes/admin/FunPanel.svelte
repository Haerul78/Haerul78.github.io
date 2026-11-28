<script lang="ts">
	import type { Profile } from '#lib/types.ts';
	import Upload from './Upload.svelte';

	let { profile = $bindable() }: { profile: Profile } = $props();

	const input =
		'mt-1 w-full border-2 border-ink bg-paper px-3 py-2 text-sm font-normal focus:bg-volt/20 focus:outline-none';
</script>

<div class="grid max-w-3xl gap-10">
	<section class="space-y-3">
		<h2 class="text-2xl font-black uppercase [font-stretch:75%]">Model 3D di hero</h2>
		<p class="text-sm text-smoke">
			Kosong = blob 3D bawaan. Mau pakai model sendiri dari Blender? Export lewat
			<b>File → Export → glTF 2.0</b>, pilih format <b>glTF Binary (.glb)</b>, lalu unggah di sini.
			Model otomatis ditaruh di tengah, diskalakan, dan bisa diputar pengunjung.
		</p>
		<Upload
			bind:value={profile.fun.heroModel}
			label="File .glb"
			accept=".glb,model/gltf-binary"
			preview="none"
		/>
	</section>

	<section class="space-y-3">
		<h2 class="text-2xl font-black uppercase [font-stretch:75%]">Playground keycap</h2>
		<label class="flex items-center gap-2 text-sm font-semibold">
			<input type="checkbox" class="size-4 accent-ink" bind:checked={profile.fun.playground} />
			Tampilkan bagian playground di halaman utama
		</label>
		<label class="block text-sm font-semibold">
			Tulisan di keycap (pisahkan dengan koma, maks 24)
			<input
				class={input}
				value={profile.fun.keycaps.join(', ')}
				onchange={(e) =>
					(profile.fun.keycaps = e.currentTarget.value
						.split(',')
						.map((s) => s.trim())
						.filter(Boolean)
						.slice(0, 24))}
			/>
		</label>
		<p class="text-xs text-smoke">
			Tulisan pendek paling bagus: 1–3 karakter, mis. inisial atau singkatan bahasa.
		</p>
	</section>
</div>
