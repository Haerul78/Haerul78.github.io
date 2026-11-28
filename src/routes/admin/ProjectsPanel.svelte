<script lang="ts">
	import { onMount } from 'svelte';
	import { CATEGORIES } from '#lib/data/labels.ts';
	import type { CoverTheme, ProjectEntry, ProjectsContent, Visibility } from '#lib/types.ts';
	import {
		fetchRepos,
		fromCommas,
		fromLines,
		toLines,
		uploadFile,
		type GhRepoLite
	} from './api.ts';
	import Upload from './Upload.svelte';

	let { content = $bindable() }: { content: ProjectsContent } = $props();

	let repos = $state<GhRepoLite[]>([]);
	let loading = $state(true);
	let repoError = $state('');
	let query = $state('');
	let openRepo = $state<string | null>(null);
	let galleryError = $state('');

	const themes: { id: CoverTheme; label: string; cls: string }[] = [
		{ id: 'volt', label: 'Kuning', cls: 'bg-volt' },
		{ id: 'ink', label: 'Hitam', cls: 'bg-ink' },
		{ id: 'hot', label: 'Pink', cls: 'bg-hot' },
		{ id: 'tang', label: 'Oranye', cls: 'bg-tang' },
		{ id: 'fog', label: 'Abu', cls: 'bg-fog' }
	];
	const statuses: { id: Visibility; label: string }[] = [
		{ id: 'featured', label: 'Pilihan' },
		{ id: 'archive', label: 'Semua project' },
		{ id: 'hidden', label: 'Sembunyi' }
	];

	const lc = (s: string) => s.toLowerCase();
	const repoMap = $derived(new Map(repos.map((r) => [lc(r.name), r])));
	const filtered = $derived(repos.filter((r) => lc(r.name).includes(lc(query.trim()))));
	/** Index (di content.items) dari project yang tampil, sesuai urutan. */
	const visible = $derived(
		content.items.map((it, i) => ({ it, i })).filter(({ it }) => it.visibility !== 'hidden')
	);
	const featuredCount = $derived(content.items.filter((i) => i.visibility === 'featured').length);

	const find = (name: string) => content.items.find((i) => lc(i.repo) === lc(name));

	function statusOf(name: string): Visibility | 'new' {
		return find(name)?.visibility ?? 'new';
	}

	function setStatus(name: string, status: Visibility) {
		const entry = find(name);
		if (entry) entry.visibility = status;
		else content.items.push({ repo: name, visibility: status });
		if (status !== 'hidden') openRepo = name;
	}

	function move(position: number, delta: number) {
		const a = visible[position]?.i;
		const b = visible[position + delta]?.i;
		if (a === undefined || b === undefined) return;
		[content.items[a], content.items[b]] = [content.items[b], content.items[a]];
	}

	function prettify(name: string) {
		return name.replace(/[-_]+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
	}

	async function addGallery(item: ProjectEntry, event: Event) {
		const input = event.currentTarget as HTMLInputElement;
		galleryError = '';
		try {
			for (const file of Array.from(input.files ?? [])) {
				const src = await uploadFile(file);
				item.gallery = [...(item.gallery ?? []), { src, alt: '' }];
			}
		} catch (err) {
			galleryError = err instanceof Error ? err.message : String(err);
		} finally {
			input.value = '';
		}
	}

	const dateFmt = new Intl.DateTimeFormat('id-ID', {
		day: 'numeric',
		month: 'short',
		year: 'numeric'
	});

	onMount(async () => {
		try {
			repos = await fetchRepos();
		} catch (err) {
			repoError = err instanceof Error ? err.message : String(err);
		} finally {
			loading = false;
		}
	});

	const input =
		'mt-1 w-full border-2 border-ink bg-paper px-3 py-2 text-sm font-normal placeholder:text-smoke/60 focus:bg-volt/20 focus:outline-none';
</script>

<div class="grid gap-12 xl:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
	<!-- ============ Project yang tampil ============ -->
	<section class="min-w-0">
		<h2 class="text-2xl font-black uppercase [font-stretch:75%]">Project yang tampil</h2>
		<p class="mt-1 text-sm text-smoke">
			Urutan di sini = urutan di website. <b>Pilihan</b> tampil besar di atas (disarankan 3–4); semua
			project masuk ke "Semua project" dengan filter kategori. Kolom kosong diisi dari GitHub; kolom studi
			kasus yang kosong tidak tampil di website online.
		</p>
		{#if featuredCount > 4}
			<p class="mt-3 border-2 border-tang p-3 text-sm" role="status">
				Ada {featuredCount} project pilihan. 3–4 biasanya lebih kuat.
			</p>
		{/if}

		<ol class="mt-6 space-y-3">
			{#each visible as { it: item }, pos (item.repo)}
				{@const gh = repoMap.get(lc(item.repo))}
				{@const open = openRepo === item.repo}
				<li class="border-2 border-ink bg-paper">
					<div class="flex items-center gap-3 p-3">
						<span
							class="grid size-8 shrink-0 place-items-center text-sm font-bold {item.visibility ===
							'featured'
								? 'bg-volt'
								: 'bg-ink text-paper'}"
						>
							{pos + 1}
						</span>
						<button
							type="button"
							class="min-w-0 flex-1 text-left"
							aria-expanded={open}
							onclick={() => (openRepo = open ? null : item.repo)}
						>
							<span class="block truncate font-extrabold uppercase [font-stretch:85%]"
								>{item.title || prettify(item.repo)}</span
							>
							<span class="block truncate text-xs text-smoke">
								{item.visibility === 'featured' ? 'Pilihan' : 'Semua project'} / {CATEGORIES.find(
									(c) => c.id === item.category
								)?.label ?? 'kategori otomatis'} / {item.repo}
							</span>
						</button>
						<div class="flex gap-1">
							<button
								type="button"
								class="size-8 border border-ink disabled:opacity-30"
								disabled={pos === 0}
								onclick={() => move(pos, -1)}
								aria-label="Naikkan {item.repo}">↑</button
							>
							<button
								type="button"
								class="size-8 border border-ink disabled:opacity-30"
								disabled={pos === visible.length - 1}
								onclick={() => move(pos, 1)}
								aria-label="Turunkan {item.repo}">↓</button
							>
							<button
								type="button"
								class="h-8 border border-ink px-2 text-xs font-semibold hover:bg-volt"
								onclick={() => (openRepo = open ? null : item.repo)}
							>
								{open ? 'Tutup' : 'Edit'}
							</button>
						</div>
					</div>

					{#if open}
						<div class="space-y-6 border-t-2 border-ink bg-fog/60 p-4">
							<div class="grid gap-4 sm:grid-cols-2">
								<label class="block text-sm font-semibold"
									>Judul<input
										class={input}
										bind:value={item.title}
										placeholder={prettify(item.repo)}
									/></label
								>
								<label class="block text-sm font-semibold"
									>Kategori
									<select class={input} bind:value={item.category}>
										<option value={undefined}>Otomatis dari bahasa</option>
										{#each CATEGORIES as cat (cat.id)}<option value={cat.id}>{cat.label}</option
											>{/each}
									</select>
								</label>
								<label class="block text-sm font-semibold sm:col-span-2"
									>Tagline (kalimat besar di cover)<input
										class={input}
										bind:value={item.tagline}
										placeholder={item.title || prettify(item.repo)}
									/></label
								>
								<label class="block text-sm font-semibold sm:col-span-2"
									>Ringkasan
									<textarea
										class="{input} min-h-20"
										bind:value={item.description}
										placeholder={gh?.description ?? 'Kosong = pakai deskripsi GitHub'}></textarea>
								</label>
								<label class="block text-sm font-semibold sm:col-span-2"
									>Teknologi (pisahkan koma)
									<input
										class={input}
										value={(item.tech ?? []).join(', ')}
										onchange={(e) => (item.tech = fromCommas(e.currentTarget.value))}
										placeholder="Kosong = bahasa dari GitHub"
									/>
								</label>
								<label class="block text-sm font-semibold sm:col-span-2"
									>Link demo<input
										class={input}
										type="url"
										bind:value={item.demo}
										placeholder="Kosong = homepage repo / GitHub Pages"
									/></label
								>
							</div>

							<fieldset>
								<legend class="text-sm font-semibold">Warna cover (kalau tanpa gambar)</legend>
								<div class="mt-2 flex flex-wrap gap-2">
									{#each themes as theme (theme.id)}
										<label
											class="flex cursor-pointer items-center gap-2 border-2 px-2 py-1 text-xs font-semibold {item.theme ===
											theme.id
												? 'border-ink'
												: 'border-transparent'}"
										>
											<input
												type="radio"
												class="sr-only"
												name="theme-{item.repo}"
												value={theme.id}
												bind:group={item.theme}
											/>
											<span class="size-5 border border-ink {theme.cls}"></span>
											{theme.label}
										</label>
									{/each}
								</div>
							</fieldset>

							<Upload
								bind:value={item.cover}
								label="Gambar cover / thumbnail"
								hint="Screenshot terbaik project ini (rasio 4:3 atau 16:10)."
								accept="image/*"
							/>

							<div>
								<p class="text-sm font-semibold">Galeri screenshot</p>
								{#if item.gallery?.length}
									<ul class="mt-2 space-y-2">
										{#each item.gallery as image, g (image.src)}
											<li class="flex items-center gap-2">
												<img
													src={image.src}
													alt=""
													class="h-12 w-16 shrink-0 border border-ink object-cover"
												/>
												<input
													class="{input} mt-0 min-w-0 flex-1"
													bind:value={image.alt}
													placeholder="Deskripsi gambar (alt text)"
													aria-label="Alt text gambar {g + 1}"
												/>
												<button
													type="button"
													class="border border-ink px-2 py-1 text-xs font-semibold hover:bg-volt"
													onclick={() => item.gallery?.splice(g, 1)}>Hapus</button
												>
											</li>
										{/each}
									</ul>
								{/if}
								<label
									class="mt-2 inline-block cursor-pointer border-2 border-ink px-3 py-1.5 text-xs font-bold uppercase focus-within:outline-3 focus-within:outline-hot hover:bg-volt"
								>
									+ Tambah gambar
									<input
										type="file"
										accept="image/*"
										multiple
										class="sr-only"
										onchange={(e) => addGallery(item, e)}
									/>
								</label>
								{#if galleryError}<p class="mt-1 text-xs font-semibold text-hot" role="alert">
										{galleryError}
									</p>{/if}
							</div>

							<div class="grid gap-4 border-t border-ink/20 pt-4">
								<p class="text-sm font-black uppercase">Studi kasus (halaman detail)</p>
								<p class="-mt-3 text-xs text-smoke">
									Isi hanya yang benar-benar terjadi. Yang kosong tidak tampil di website online.
								</p>
								<label class="block text-sm font-semibold"
									>Masalah<textarea class="{input} min-h-16" bind:value={item.problem}
									></textarea></label
								>
								<label class="block text-sm font-semibold"
									>Solusi<textarea class="{input} min-h-16" bind:value={item.solution}
									></textarea></label
								>
								<label class="block text-sm font-semibold"
									>Fitur utama <span class="font-normal text-smoke">(satu baris = satu fitur)</span>
									<textarea
										class="{input} min-h-24"
										value={toLines(item.features)}
										onchange={(e) => (item.features = fromLines(e.currentTarget.value))}></textarea>
								</label>
								<label class="block text-sm font-semibold"
									>Peran & kontribusi saya<textarea class="{input} min-h-16" bind:value={item.role}
									></textarea></label
								>
								<label class="block text-sm font-semibold"
									>Proses pengembangan (opsional)<textarea
										class="{input} min-h-16"
										bind:value={item.process}></textarea></label
								>
								<label class="block text-sm font-semibold"
									>Hasil / pencapaian<textarea class="{input} min-h-16" bind:value={item.results}
									></textarea></label
								>
							</div>
						</div>
					{/if}
				</li>
			{/each}
		</ol>
	</section>

	<!-- ============ Semua repo ============ -->
	<section class="min-w-0">
		<h2 class="text-2xl font-black uppercase [font-stretch:75%]">Semua repo GitHub</h2>
		<p class="mt-1 text-sm text-smoke">
			Pilih status tiap repo. <b>Sembunyi</b> = tidak tampil sama sekali.
		</p>

		<fieldset class="mt-4 flex flex-wrap items-center gap-3 text-sm">
			<legend class="sr-only">Aturan repo baru</legend>
			<span class="font-semibold">Repo baru yang belum diatur:</span>
			<label class="flex items-center gap-1.5"
				><input type="radio" value="hidden" bind:group={content.newRepos} /> disembunyikan</label
			>
			<label class="flex items-center gap-1.5"
				><input type="radio" value="archive" bind:group={content.newRepos} /> masuk "Semua project"</label
			>
		</fieldset>

		<input
			class="{input} mt-4"
			type="search"
			placeholder="Cari repo…"
			bind:value={query}
			aria-label="Cari repo"
		/>

		{#if loading}
			<p class="mt-6 text-sm">Mengambil daftar repo dari GitHub…</p>
		{:else if repoError}
			<p class="mt-6 border-2 border-hot p-4 text-sm" role="alert">{repoError}</p>
		{:else}
			<ul class="mt-4 divide-y divide-ink/15 border-y-2 border-ink">
				{#each filtered as repo (repo.name)}
					{@const status = statusOf(repo.name)}
					<li class="flex flex-wrap items-center gap-3 py-3">
						<div class="min-w-0 flex-1">
							<p class="flex items-center gap-2 font-bold">
								<span class="truncate">{repo.name}</span>
								{#if status === 'new'}<span
										class="bg-hot px-1.5 text-[0.6rem] font-bold text-paper uppercase">Baru</span
									>{/if}
							</p>
							<p class="truncate text-xs text-smoke">
								{repo.language ?? 'Tanpa bahasa'}, update {dateFmt.format(
									new Date(repo.pushed_at)
								)}{#if repo.description}. {repo.description}{/if}
							</p>
						</div>
						<div
							class="flex border-2 border-ink text-xs font-bold"
							role="radiogroup"
							aria-label="Status {repo.name}"
						>
							{#each statuses as s (s.id)}
								{@const active =
									status === s.id ||
									(status === 'new' &&
										s.id === (content.newRepos === 'archive' ? 'archive' : 'hidden'))}
								<button
									type="button"
									role="radio"
									aria-checked={active}
									class="px-2.5 py-1.5 {active
										? s.id === 'featured'
											? 'bg-volt'
											: s.id === 'archive'
												? 'bg-ink text-paper'
												: 'bg-fog text-smoke'
										: 'hover:bg-fog'} {status === 'new' && active ? 'opacity-60' : ''}"
									onclick={() => setStatus(repo.name, s.id)}
								>
									{s.label}
								</button>
							{/each}
						</div>
					</li>
				{/each}
			</ul>
		{/if}
	</section>
</div>
