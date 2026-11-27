<script lang="ts">
	import type { Profile } from '#lib/types.ts';
	import Upload from './Upload.svelte';

	let { profile = $bindable() }: { profile: Profile } = $props();

	const input =
		'mt-1 w-full border-2 border-ink bg-paper px-3 py-2 text-sm font-normal placeholder:text-smoke/60 focus:bg-volt/20 focus:outline-none';
	const smallBtn = 'border border-ink px-2 py-1 text-xs font-semibold hover:bg-volt disabled:opacity-30';

	function move<T>(list: T[], index: number, delta: number) {
		const target = index + delta;
		if (target < 0 || target >= list.length) return;
		[list[index], list[target]] = [list[target], list[index]];
	}

	const splitList = (value: string) =>
		value
			.split(',')
			.map((s) => s.trim())
			.filter(Boolean);
</script>

<div class="grid gap-12 xl:grid-cols-2">
	<!-- ============ Identitas ============ -->
	<section class="min-w-0 space-y-4">
		<h2 class="text-2xl font-black uppercase [font-stretch:75%]">Identitas & hero</h2>
		<div class="grid gap-4 sm:grid-cols-2">
			<label class="block text-sm font-semibold">Nama lengkap<input class={input} bind:value={profile.name} /></label>
			<label class="block text-sm font-semibold">Inisial (logo)<input class={input} bind:value={profile.initials} /></label>
			<label class="block text-sm font-semibold">Peran<input class={input} bind:value={profile.role} /></label>
			<label class="block text-sm font-semibold">Lokasi<input class={input} bind:value={profile.location} /></label>
		</div>

		<fieldset>
			<legend class="text-sm font-semibold">Judul besar (per baris)</legend>
			<p class="text-xs text-smoke">Tulis <code>{'{o}'}</code> untuk huruf O yang jadi tombol panah, mis. <code>w{'{o}'}rk.</code></p>
			<div class="mt-2 space-y-2">
				{#each profile.headline as _, i (i)}
					<div class="flex gap-2">
						<input class="{input} mt-0 min-w-0 flex-1" bind:value={profile.headline[i]} aria-label="Baris {i + 1}" />
						<button type="button" class={smallBtn} onclick={() => profile.headline.splice(i, 1)} disabled={profile.headline.length <= 1}>Hapus</button>
					</div>
				{/each}
				<button type="button" class={smallBtn} onclick={() => profile.headline.push('')}>+ Tambah baris</button>
			</div>
		</fieldset>

		<label class="block text-sm font-semibold">Label kuning di samping judul<input class={input} bind:value={profile.tag} /></label>
		<label class="block text-sm font-semibold">Intro singkat<textarea class="{input} min-h-20" bind:value={profile.intro}></textarea></label>
		<label class="block text-sm font-semibold">Teks badge berputar<input class={input} bind:value={profile.availability} placeholder="Open to work" /></label>

		<h3 class="pt-4 text-lg font-black uppercase [font-stretch:75%]">Tentang saya</h3>
		<div class="grid gap-4 sm:grid-cols-2">
			<label class="block text-sm font-semibold">Judul baris 1<input class={input} bind:value={profile.about.title[0]} /></label>
			<label class="block text-sm font-semibold">Judul baris 2 (pakai sapuan kuas)<input class={input} bind:value={profile.about.title[1]} /></label>
		</div>
		<label class="block text-sm font-semibold">Paragraf<textarea class="{input} min-h-28" bind:value={profile.about.text}></textarea></label>

		<h3 class="pt-4 text-lg font-black uppercase [font-stretch:75%]">Kontak</h3>
		<p class="text-xs text-smoke">Kolom kosong tidak ditampilkan di website.</p>
		<div class="grid gap-4 sm:grid-cols-2">
			<label class="block text-sm font-semibold">Email<input class={input} type="email" bind:value={profile.email} /></label>
			<label class="block text-sm font-semibold">Telepon / WhatsApp<input class={input} bind:value={profile.phone} /></label>
		</div>
		<Upload bind:value={profile.cvUrl} label="File CV (PDF)" hint="Muncul sebagai tombol 'Unduh CV'." accept="application/pdf" preview="none" />

		<fieldset>
			<legend class="text-sm font-semibold">Sosial media</legend>
			<div class="mt-2 space-y-2">
				{#each profile.socials as social, i (i)}
					<div class="flex gap-2">
						<input class="{input} mt-0 max-w-36" bind:value={social.label} placeholder="LinkedIn" aria-label="Nama sosmed" />
						<input class="{input} mt-0 min-w-0 flex-1" type="url" bind:value={social.url} placeholder="https://…" aria-label="Link {social.label}" />
						<button type="button" class={smallBtn} onclick={() => profile.socials.splice(i, 1)}>Hapus</button>
					</div>
				{/each}
				<button type="button" class={smallBtn} onclick={() => profile.socials.push({ label: '', url: '' })}>+ Tambah sosmed</button>
			</div>
		</fieldset>
	</section>

	<!-- ============ Skill & perjalanan ============ -->
	<section class="min-w-0 space-y-4">
		<h2 class="text-2xl font-black uppercase [font-stretch:75%]">Skill</h2>
		<p class="text-xs text-smoke">Pisahkan tiap skill dengan koma. Skill juga tampil di pita berjalan.</p>
		{#each profile.skills as group, i (i)}
			<div class="grid grid-cols-[minmax(0,9rem)_minmax(0,1fr)_auto] items-end gap-2 border-l-4 border-volt pl-3">
				<label class="block min-w-0 text-sm font-semibold">Grup<input class={input} bind:value={group.group} /></label>
				<label class="block min-w-0 text-sm font-semibold"
					>Skill<input
						class={input}
						value={group.items.join(', ')}
						onchange={(e) => (group.items = splitList(e.currentTarget.value))}
					/></label
				>
				<button type="button" class={smallBtn} onclick={() => profile.skills.splice(i, 1)}>Hapus</button>
			</div>
		{/each}
		<button type="button" class={smallBtn} onclick={() => profile.skills.push({ group: '', items: [] })}>+ Tambah grup skill</button>

		<h2 class="pt-6 text-2xl font-black uppercase [font-stretch:75%]">Perjalanan / pengalaman</h2>
		<p class="text-xs text-smoke">Pendidikan, kerja, magang, organisasi. Urut dari yang terbaru.</p>
		{#each profile.journey as step, i (i)}
			<div class="space-y-3 border-2 border-ink p-4">
				<div class="flex flex-wrap items-center justify-between gap-2">
					<span class="font-marker text-xl text-hot">{step.period || 'Periode'}</span>
					<div class="flex gap-1">
						<button type="button" class={smallBtn} disabled={i === 0} onclick={() => move(profile.journey, i, -1)} aria-label="Naikkan">↑</button>
						<button type="button" class={smallBtn} disabled={i === profile.journey.length - 1} onclick={() => move(profile.journey, i, 1)} aria-label="Turunkan">↓</button>
						<button type="button" class={smallBtn} onclick={() => profile.journey.splice(i, 1)}>Hapus</button>
					</div>
				</div>
				<div class="grid gap-3 sm:grid-cols-3">
					<label class="block text-sm font-semibold">Periode<input class={input} bind:value={step.period} placeholder="2024 — sekarang" /></label>
					<label class="block text-sm font-semibold sm:col-span-2">Judul<input class={input} bind:value={step.title} placeholder="S1 Teknik Informatika" /></label>
				</div>
				<label class="block text-sm font-semibold">Tempat / keterangan singkat<input class={input} bind:value={step.place} placeholder="Nama kampus / perusahaan" /></label>
				<label class="block text-sm font-semibold">Deskripsi<textarea class="{input} min-h-16" bind:value={step.text}></textarea></label>
			</div>
		{/each}
		<button
			type="button"
			class={smallBtn}
			onclick={() => profile.journey.unshift({ period: '', title: '', place: '', text: '' })}
		>
			+ Tambah di paling atas
		</button>
	</section>
</div>
