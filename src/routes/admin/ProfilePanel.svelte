<script lang="ts">
	import type { Profile } from '#lib/types.ts';
	import { fromLines, toLines } from './api.ts';
	import Upload from './Upload.svelte';

	let { profile = $bindable() }: { profile: Profile } = $props();

	const input =
		'mt-1 w-full border-2 border-ink bg-paper px-3 py-2 text-sm font-normal placeholder:text-smoke/60 focus:bg-volt/20 focus:outline-none';
	const smallBtn =
		'border border-ink px-2 py-1 text-xs font-semibold hover:bg-volt disabled:opacity-30';

	/** Paragraf dipisah baris kosong. */
	const paragraphsText = $derived(profile.about.paragraphs.join('\n\n'));
	const setParagraphs = (text: string) =>
		(profile.about.paragraphs = text
			.split(/\n\s*\n/)
			.map((p) => p.trim())
			.filter(Boolean));
</script>

<div class="grid gap-12 xl:grid-cols-2">
	<!-- ============ Identitas & hero ============ -->
	<section class="min-w-0 space-y-4">
		<h2 class="text-2xl font-black uppercase [font-stretch:75%]">Identitas & hero</h2>
		<div class="grid gap-4 sm:grid-cols-2">
			<label class="block text-sm font-semibold"
				>Sapaan<input class={input} bind:value={profile.greeting} placeholder="Halo, saya" /></label
			>
			<label class="block text-sm font-semibold"
				>Nama lengkap<input class={input} bind:value={profile.name} /></label
			>
			<label class="block text-sm font-semibold"
				>Inisial (logo)<input class={input} bind:value={profile.initials} /></label
			>
			<label class="block text-sm font-semibold"
				>Peran<input class={input} bind:value={profile.role} /></label
			>
			<label class="block text-sm font-semibold"
				>Lokasi<input class={input} bind:value={profile.location} /></label
			>
		</div>

		<fieldset>
			<legend class="text-sm font-semibold">Tagline besar (per baris)</legend>
			<p class="text-xs text-smoke">
				Tulis <code>{'{o}'}</code> untuk huruf O yang jadi tombol panah, mis.
				<code>w{'{o}'}rk.</code>
			</p>
			<div class="mt-2 space-y-2">
				{#each profile.headline, i (i)}
					<div class="flex gap-2">
						<input
							class="{input} mt-0 min-w-0 flex-1"
							bind:value={profile.headline[i]}
							aria-label="Baris {i + 1}"
						/>
						<button
							type="button"
							class={smallBtn}
							onclick={() => profile.headline.splice(i, 1)}
							disabled={profile.headline.length <= 1}>Hapus</button
						>
					</div>
				{/each}
				<button type="button" class={smallBtn} onclick={() => profile.headline.push('')}
					>+ Tambah baris</button
				>
			</div>
		</fieldset>

		<label class="block text-sm font-semibold"
			>Label kuning di samping nama<input class={input} bind:value={profile.tag} /></label
		>
		<label class="block text-sm font-semibold"
			>Intro singkat (hero)
			<span class="block text-xs font-normal text-smoke"
				>Ceritakan apa yang kamu bangun, bukan "saya programmer yang passionate".</span
			>
			<textarea class="{input} min-h-24" bind:value={profile.intro}></textarea>
		</label>
		<label class="block text-sm font-semibold"
			>Fokus teknis
			<span class="block text-xs font-normal text-smoke">Satu baris = satu fokus.</span>
			<textarea
				class="{input} min-h-24"
				value={toLines(profile.focus)}
				onchange={(e) => (profile.focus = fromLines(e.currentTarget.value))}></textarea>
		</label>
		<label class="block text-sm font-semibold"
			>Teks badge berputar<input
				class={input}
				bind:value={profile.availability}
				placeholder="Open to work"
			/></label
		>

		<h3 class="pt-4 text-lg font-black uppercase [font-stretch:75%]">Tentang saya</h3>
		<div class="grid gap-4 sm:grid-cols-2">
			<label class="block text-sm font-semibold"
				>Judul baris 1<input class={input} bind:value={profile.about.title[0]} /></label
			>
			<label class="block text-sm font-semibold"
				>Judul baris 2 (sapuan kuas)<input
					class={input}
					bind:value={profile.about.title[1]}
				/></label
			>
		</div>
		<label class="block text-sm font-semibold"
			>Bio
			<span class="block text-xs font-normal text-smoke"
				>Pisahkan paragraf dengan satu baris kosong.</span
			>
			<textarea
				class="{input} min-h-48"
				value={paragraphsText}
				onchange={(e) => setParagraphs(e.currentTarget.value)}></textarea>
		</label>
		<label class="block text-sm font-semibold"
			>Arah karier
			<span class="block text-xs font-normal text-smoke"
				>Mis. "Mencari posisi magang/junior web developer (Laravel atau React)".</span
			>
			<input class={input} bind:value={profile.about.careerGoal} />
		</label>
	</section>

	<!-- ============ Kontak & CV ============ -->
	<section class="min-w-0 space-y-4">
		<h2 class="text-2xl font-black uppercase [font-stretch:75%]">Kontak & CV</h2>
		<p class="text-xs text-smoke">Kolom kosong tidak ditampilkan di website.</p>
		<div class="grid gap-4 sm:grid-cols-2">
			<label class="block text-sm font-semibold"
				>Email profesional<input class={input} type="email" bind:value={profile.email} /></label
			>
			<label class="block text-sm font-semibold"
				>WhatsApp (opsional)<input
					class={input}
					bind:value={profile.whatsapp}
					placeholder="6281234567890"
				/></label
			>
		</div>

		<Upload
			bind:value={profile.cvUrl}
			label="File CV (PDF)"
			hint="Disimpan sebagai static/cv/cv.pdf. Unggah ulang untuk mengganti. Tombol Download CV muncul otomatis."
			accept="application/pdf"
			preview="none"
			dest="cv"
		/>

		<fieldset>
			<legend class="text-sm font-semibold">Sosial media</legend>
			<p class="text-xs text-smoke">Nama GitHub/LinkedIn/Instagram otomatis dapat ikon.</p>
			<div class="mt-2 space-y-2">
				{#each profile.socials as social, i (i)}
					<div class="flex gap-2">
						<input
							class="{input} mt-0 max-w-36"
							bind:value={social.label}
							placeholder="LinkedIn"
							aria-label="Nama sosmed"
						/>
						<input
							class="{input} mt-0 min-w-0 flex-1"
							type="url"
							bind:value={social.url}
							placeholder="https://…"
							aria-label="Link {social.label}"
						/>
						<button type="button" class={smallBtn} onclick={() => profile.socials.splice(i, 1)}
							>Hapus</button
						>
					</div>
				{/each}
				<button
					type="button"
					class={smallBtn}
					onclick={() => profile.socials.push({ label: '', url: '' })}>+ Tambah sosmed</button
				>
			</div>
		</fieldset>

		<label class="block text-sm font-semibold"
			>URL website<input class={input} type="url" bind:value={profile.siteUrl} />
			<span class="block text-xs font-normal text-smoke"
				>Dipakai untuk SEO (canonical & Open Graph).</span
			>
		</label>
	</section>
</div>
