<script lang="ts">
	import { onMount } from 'svelte';
	import type { CoverTheme, ProjectsContent, RepoStatus } from '#lib/types.ts';
	import { fetchRepos, type GhRepoLite } from './api.ts';
	import Upload from './Upload.svelte';

	let { content = $bindable() }: { content: ProjectsContent } = $props();

	let repos = $state<GhRepoLite[]>([]);
	let loading = $state(true);
	let repoError = $state('');
	let query = $state('');
	let openRepo = $state<string | null>(null);

	const themes: { id: CoverTheme; label: string; cls: string }[] = [
		{ id: 'volt', label: 'Kuning', cls: 'bg-volt' },
		{ id: 'ink', label: 'Hitam', cls: 'bg-ink' },
		{ id: 'hot', label: 'Pink', cls: 'bg-hot' },
		{ id: 'tang', label: 'Oranye', cls: 'bg-tang' },
		{ id: 'fog', label: 'Abu', cls: 'bg-fog' }
	];
	const statuses: { id: RepoStatus; label: string }[] = [
		{ id: 'featured', label: 'Pilihan' },
		{ id: 'archive', label: 'Arsip' },
		{ id: 'hidden', label: 'Sembunyi' }
	];

	const lc = (s: string) => s.toLowerCase();
	const repoMap = $derived(new Map(repos.map((r) => [lc(r.name), r])));
	const filtered = $derived(repos.filter((r) => lc(r.name).includes(lc(query.trim()))));

	function statusOf(name: string): RepoStatus | 'new' {
		const n = lc(name);
		if (content.featured.some((f) => lc(f.repo) === n)) return 'featured';
		if (content.archive.some((a) => lc(a) === n)) return 'archive';
		if (content.hidden.some((h) => lc(h) === n)) return 'hidden';
		return 'new';
	}

	function setStatus(name: string, status: RepoStatus) {
		if (statusOf(name) === status) return;
		const n = lc(name);
		content.featured = content.featured.filter((f) => lc(f.repo) !== n);
		content.archive = content.archive.filter((a) => lc(a) !== n);
		content.hidden = content.hidden.filter((h) => lc(h) !== n);
		if (status === 'featured') {
			content.featured.push({ repo: name, theme: themes[content.featured.length % themes.length].id });
			openRepo = name;
		} else if (status === 'archive') content.archive.push(name);
		else content.hidden.push(name);
	}

	function move(index: number, delta: number) {
		const target = index + delta;
		if (target < 0 || target >= content.featured.length) return;
		const list = content.featured;
		[list[index], list[target]] = [list[target], list[index]];
	}

	function prettify(name: string) {
		return name.replace(/[-_]+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
	}

	const dateFmt = new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });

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
		'mt-1 w-full border-2 border-ink bg-paper px-3 py-2 text-sm placeholder:text-smoke/60 focus:bg-volt/20 focus:outline-none';
</script>

<div class="grid gap-12 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
	<!-- ============ Project pilihan ============ -->
	<section class="min-w-0">
		<h2 class="text-2xl font-black uppercase [font-stretch:75%]">Project pilihan</h2>
		<p class="mt-1 text-sm text-smoke">
			Tampil besar di bagian "Selected work" dan punya halaman detail sendiri. Urutan di sini =
			urutan di website. Kolom yang kosong otomatis diisi dari GitHub.
		</p>

		{#if content.featured.length === 0}
			<p class="mt-6 border-2 border-dashed border-ink/30 p-6 text-sm">
				Belum ada project pilihan. Pilih repo di daftar sebelah dengan tombol <b>Pilihan</b>.
			</p>
		{/if}

		<ol class="mt-6 space-y-3">
			{#each content.featured as item, i (item.repo)}
				{@const gh = repoMap.get(lc(item.repo))}
				{@const open = openRepo === item.repo}
				<li class="border-2 border-ink bg-paper">
					<div class="flex items-center gap-3 p-3">
						<span class="grid size-8 shrink-0 place-items-center bg-ink text-sm font-bold text-volt">
							{i + 1}
						</span>
						<button
							type="button"
							class="min-w-0 flex-1 text-left"
							aria-expanded={open}
							onclick={() => (openRepo = open ? null : item.repo)}
						>
							<span class="block truncate font-extrabold uppercase [font-stretch:85%]">
								{item.title || prettify(item.repo)}
							</span>
							<span class="block truncate text-xs text-smoke">{item.repo}</span>
						</button>
						<div class="flex gap-1">
							<button type="button" class="size-8 border border-ink disabled:opacity-30" disabled={i === 0} onclick={() => move(i, -1)} aria-label="Naikkan {item.repo}">↑</button>
							<button type="button" class="size-8 border border-ink disabled:opacity-30" disabled={i === content.featured.length - 1} onclick={() => move(i, 1)} aria-label="Turunkan {item.repo}">↓</button>
							<button type="button" class="h-8 border border-ink px-2 text-xs font-semibold hover:bg-volt" onclick={() => (openRepo = open ? null : item.repo)}>
								{open ? 'Tutup' : 'Edit'}
							</button>
						</div>
					</div>

					{#if open}
						<div class="grid gap-4 border-t-2 border-ink bg-fog/60 p-4 sm:grid-cols-2">
							<label class="block text-sm font-semibold">
								Judul
								<input class={input} bind:value={item.title} placeholder={prettify(item.repo)} />
							</label>
							<label class="block text-sm font-semibold">
								Kategori
								<input class={input} bind:value={item.category} placeholder={gh?.language ?? 'Web app / Laravel'} />
							</label>
							<label class="block text-sm font-semibold sm:col-span-2">
								Tagline (kalimat besar di cover)
								<input class={input} bind:value={item.tagline} placeholder={item.title || prettify(item.repo)} />
							</label>
							<label class="block text-sm font-semibold sm:col-span-2">
								Deskripsi
								<textarea
									class="{input} min-h-20"
									bind:value={item.description}
									placeholder={gh?.description ?? 'Kosong = pakai deskripsi dari GitHub'}
								></textarea>
							</label>
							<label class="block text-sm font-semibold sm:col-span-2">
								Link demo
								<input class={input} type="url" bind:value={item.demo} placeholder="Kosong = homepage repo / GitHub Pages" />
							</label>

							<fieldset class="sm:col-span-2">
								<legend class="text-sm font-semibold">Warna cover</legend>
								<div class="mt-2 flex flex-wrap gap-2">
									{#each themes as theme (theme.id)}
										<label class="flex cursor-pointer items-center gap-2 border-2 px-2 py-1 text-xs font-semibold {item.theme === theme.id ? 'border-ink' : 'border-transparent'}">
											<input type="radio" class="sr-only" name="theme-{item.repo}" value={theme.id} bind:group={item.theme} />
											<span class="size-5 border border-ink {theme.cls}"></span>
											{theme.label}
										</label>
									{/each}
								</div>
							</fieldset>

							<div class="sm:col-span-2">
								<Upload
									bind:value={item.cover}
									label="Gambar cover (opsional)"
									hint="Screenshot atau mockup project. Kalau kosong, pakai cover tipografi warna di atas."
									accept="image/*"
								/>
							</div>

							<button
								type="button"
								class="justify-self-start text-xs font-semibold text-hot underline sm:col-span-2"
								onclick={() => setStatus(item.repo, 'archive')}
							>
								Keluarkan dari pilihan (pindah ke arsip)
							</button>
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
			<b>Pilihan</b> tampil besar, <b>Arsip</b> tampil di daftar kecil, <b>Sembunyi</b> tidak tampil
			sama sekali.
		</p>

		<fieldset class="mt-4 flex flex-wrap items-center gap-3 text-sm">
			<legend class="sr-only">Aturan repo baru</legend>
			<span class="font-semibold">Repo baru yang belum diatur:</span>
			<label class="flex items-center gap-1.5">
				<input type="radio" value="hidden" bind:group={content.newRepos} /> disembunyikan
			</label>
			<label class="flex items-center gap-1.5">
				<input type="radio" value="archive" bind:group={content.newRepos} /> masuk arsip
			</label>
		</fieldset>

		<input class="{input} mt-4" type="search" placeholder="Cari repo…" bind:value={query} aria-label="Cari repo" />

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
								{#if status === 'new'}
									<span class="bg-hot px-1.5 text-[0.6rem] font-bold text-paper uppercase">Baru</span>
								{/if}
							</p>
							<p class="truncate text-xs text-smoke">
								{repo.language ?? 'Tanpa bahasa'} · update {dateFmt.format(new Date(repo.pushed_at))}
								{#if repo.description} · {repo.description}{/if}
							</p>
						</div>
						<div class="flex border-2 border-ink text-xs font-bold" role="radiogroup" aria-label="Status {repo.name}">
							{#each statuses as s (s.id)}
								{@const active =
									status === s.id || (status === 'new' && s.id === content.newRepos)}
								<button
									type="button"
									role="radio"
									aria-checked={active}
									class="px-2.5 py-1.5 {active ? (s.id === 'featured' ? 'bg-volt' : s.id === 'archive' ? 'bg-ink text-paper' : 'bg-fog text-smoke') : 'hover:bg-fog'} {status === 'new' && active ? 'opacity-60' : ''}"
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
