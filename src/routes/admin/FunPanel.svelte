<script lang="ts">
	import { onMount } from 'svelte';
	import type { Profile } from '#lib/types.ts';
	import { uploadFile, workshopAssets, type UploadDest } from './api.ts';
	import Upload from './Upload.svelte';

	let { profile = $bindable() }: { profile: Profile } = $props();

	const input =
		'mt-1 w-full border-2 border-ink bg-paper px-3 py-2 text-sm font-normal focus:bg-volt/20 focus:outline-none';

	let assets = $state<{ model: number | null; fallback: number | null } | null>(null);
	let busy = $state<UploadDest | null>(null);
	let error = $state('');

	const mb = (bytes: number) => `${(bytes / 1024 / 1024).toFixed(2)} MB`;

	async function refresh() {
		try {
			assets = await workshopAssets();
		} catch (err) {
			error = err instanceof Error ? err.message : String(err);
		}
	}

	async function upload(event: Event, dest: UploadDest) {
		const el = event.currentTarget as HTMLInputElement;
		const file = el.files?.[0];
		if (!file) return;
		busy = dest;
		error = '';
		try {
			await uploadFile(file, dest);
			await refresh();
		} catch (err) {
			error = err instanceof Error ? err.message : String(err);
		} finally {
			busy = null;
			el.value = '';
		}
	}

	onMount(refresh);
</script>

<div class="grid max-w-3xl gap-10">
	<section class="space-y-3">
		<h2 class="text-2xl font-black uppercase [font-stretch:75%]">Model 3D di hero</h2>
		<p class="text-sm text-smoke">
			Kosong = blob 3D bawaan. Mau pakai model sendiri dari Blender? Export lewat
			<b>File → Export → glTF 2.0</b>, pilih format <b>glTF Binary (.glb)</b>, lalu unggah di sini.
		</p>
		<Upload
			bind:value={profile.fun.heroModel}
			label="File .glb"
			accept=".glb,model/gltf-binary"
			preview="none"
		/>
	</section>

	<section class="space-y-4">
		<h2 class="text-2xl font-black uppercase [font-stretch:75%]">Section Retro CRT Workshop</h2>
		<p class="text-sm text-smoke">
			Model Blender untuk section Workshop (di bawah Skill). Selama file belum ada, website memakai <b
				>placeholder sementara</b
			>
			dari bentuk sederhana. Export dari Blender: <b>File → Export → glTF 2.0</b>, format
			<b>glTF Binary (.glb)</b>. Beri nama mesh layar <code>Screen_Main</code>,
			<code>Screen_Secondary</code>, dan
			<code>Screen_…</code> supaya konten layar terpasang otomatis. Panduan lengkap ada di README.
		</p>

		<div class="grid gap-4 sm:grid-cols-2">
			{#each [{ dest: 'model' as const, label: 'Model 3D (.glb)', file: 'static/models/retro-workshop.glb', accept: '.glb,model/gltf-binary', size: assets?.model }, { dest: 'model-fallback' as const, label: 'Gambar fallback (.webp)', file: 'static/models/retro-workshop-fallback.webp', accept: 'image/webp', size: assets?.fallback }] as item (item.dest)}
				<div class="border-2 border-ink p-4">
					<p class="font-bold">{item.label}</p>
					<p class="mt-1 text-xs break-all text-smoke">{item.file}</p>
					<p class="mt-3 text-sm">
						{#if assets === null}
							Memeriksa…
						{:else if item.size}
							<span class="bg-volt px-1.5 font-semibold">Ada</span>
							{mb(item.size)}
							{#if item.dest === 'model' && item.size > 6 * 1024 * 1024}
								<span class="mt-1 block text-xs text-hot"
									>Lebih dari 6 MB: sebaiknya dikompres (Draco/Meshopt) dulu.</span
								>
							{/if}
						{:else}
							<span class="bg-fog px-1.5 font-semibold">Belum ada</span>
						{/if}
					</p>
					<label
						class="mt-3 inline-block cursor-pointer border-2 border-ink px-3 py-1.5 text-xs font-bold uppercase focus-within:outline-3 focus-within:outline-hot hover:bg-volt"
					>
						{busy === item.dest ? 'Mengunggah…' : item.size ? 'Ganti file' : 'Unggah file'}
						<input
							type="file"
							class="sr-only"
							accept={item.accept}
							disabled={busy !== null}
							onchange={(e) => upload(e, item.dest)}
						/>
					</label>
				</div>
			{/each}
		</div>
		{#if error}<p class="text-sm font-semibold text-hot" role="alert">{error}</p>{/if}
		<p class="text-xs text-smoke">
			File langsung tersimpan (tidak perlu klik Simpan). Klik <b>Publish</b> untuk mengirimnya ke website
			online.
		</p>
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
