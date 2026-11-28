<script lang="ts">
	import { resolve } from '$app/paths';
	import { profile } from '#lib/data/profile.ts';
	import { categoryLabel } from '#lib/data/labels.ts';
	import ArrowCircle from '#lib/components/ArrowCircle.svelte';
	import Icon from '#lib/components/Icon.svelte';
	import ProjectCover from '#lib/components/ProjectCover.svelte';
	import Todo from '#lib/components/Todo.svelte';
	import type { GalleryImage } from '#lib/types.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const project = $derived(data.project);
	const team = $derived(project.team);
	const isTeam = $derived(!!team && team.contributors > 1);
	const share = $derived(
		team && team.totalCommits ? Math.round((team.myCommits / team.totalCommits) * 100) : 0
	);

	const barColors = ['bg-ink', 'bg-volt', 'bg-hot', 'bg-tang', 'bg-ultra', 'bg-fog'];
	const dateFmt = new Intl.DateTimeFormat('id-ID', { month: 'long', year: 'numeric' });
	const fmt = (iso: string | null) => (iso ? dateFmt.format(new Date(iso)) : '-');

	const where = 'Project → Edit';

	// ---- Galeri (lightbox sederhana dengan <dialog>) ----
	let dialog: HTMLDialogElement | undefined = $state();
	let current = $state<GalleryImage | null>(null);
	function openImage(image: GalleryImage) {
		current = image;
		dialog?.showModal();
	}
</script>

<svelte:head>
	<title>{project.title} | {profile.name}</title>
	<meta
		name="description"
		content={project.description ||
			`${project.title}, project ${categoryLabel(project.category).toLowerCase()} oleh ${profile.name}.`}
	/>
	<meta property="og:type" content="article" />
	<meta property="og:title" content="{project.title} | {profile.name}" />
	<meta property="og:description" content={project.description} />
	{#if project.cover}
		<meta property="og:image" content={profile.siteUrl + project.cover} />
	{/if}
</svelte:head>

<article class="mx-auto max-w-[90rem] px-5 pt-8 pb-20 sm:px-8 lg:px-12">
	<nav aria-label="Breadcrumb">
		<a
			href="{resolve('/(site)')}#all-projects"
			class="inline-flex items-center gap-2 text-xs font-bold uppercase hover:text-ultra"
		>
			<ArrowCircle size="xs" class="-rotate-[135deg]" /> Semua project
		</a>
	</nav>

	<header class="mt-8 grid gap-8 lg:grid-cols-12 lg:items-end">
		<div class="lg:col-span-8">
			<p class="type-label text-xs text-smoke">
				{categoryLabel(project.category)}{#if isTeam}<span>&nbsp;/ Proyek tim</span>{/if}
			</p>
			<h1 class="mt-3 text-[clamp(3.5rem,11vw,9rem)] type-display">{project.title}</h1>
			{#if project.tagline !== project.title}
				<p class="mt-4 text-xl font-semibold">{project.tagline}</p>
			{/if}
		</div>
		<div class="flex flex-wrap gap-3 lg:col-span-4 lg:justify-end">
			{#if project.demo}
				<a
					href={project.demo}
					target="_blank"
					rel="noopener noreferrer"
					class="inline-flex items-center gap-3 border-2 border-ink bg-volt px-5 py-2.5 text-xs font-bold uppercase hover:bg-ink hover:text-volt"
				>
					<Icon name="link" class="size-4" /> Live demo
				</a>
			{/if}
			<a
				href={project.url}
				target="_blank"
				rel="noopener noreferrer"
				class="inline-flex items-center gap-3 bg-ink px-5 py-3 text-xs font-bold text-paper uppercase hover:bg-ultra"
			>
				<Icon name="github" class="size-4" /> Kode di GitHub
			</a>
		</div>
	</header>

	<div class="mt-10">
		<ProjectCover {project} large eager />
	</div>

	<div class="mt-14 grid gap-14 lg:grid-cols-12">
		<!-- ============ Info samping ============ -->
		<aside
			class="space-y-8 lg:sticky lg:top-24 lg:col-span-4 lg:self-start"
			aria-label="Info project"
		>
			<dl class="grid grid-cols-2 gap-6 border-y-2 border-ink py-6 text-sm">
				<div>
					<dt class="type-label text-[0.65rem] text-smoke">Dibuat</dt>
					<dd class="mt-1 font-semibold">{fmt(project.createdAt)}</dd>
				</div>
				<div>
					<dt class="type-label text-[0.65rem] text-smoke">Update terakhir</dt>
					<dd class="mt-1 font-semibold">{fmt(project.pushedAt)}</dd>
				</div>
				{#if team}
					<div>
						<dt class="type-label text-[0.65rem] text-smoke">Tim</dt>
						<dd class="mt-1 font-semibold">
							{isTeam ? `${team.contributors} kontributor` : 'Dikerjakan sendiri'}
						</dd>
					</div>
					<div>
						<dt class="type-label text-[0.65rem] text-smoke">Commit saya</dt>
						<dd class="mt-1 font-semibold">
							{team.myCommits} dari {team.totalCommits}{#if isTeam}&nbsp;({share}%){/if}
						</dd>
					</div>
				{/if}
			</dl>

			{#if data.languages.length}
				<div>
					<h2 class="type-label text-xs">Bahasa (menurut GitHub)</h2>
					<div class="mt-3 flex h-3 overflow-hidden border border-ink" aria-hidden="true">
						{#each data.languages as lang, i (lang.name)}
							<span class={barColors[i % barColors.length]} style="width:{lang.percent}%"></span>
						{/each}
					</div>
					<ul class="mt-3 space-y-1 text-sm">
						{#each data.languages as lang, i (lang.name)}
							<li class="flex items-center gap-2">
								<span
									class="size-2.5 border border-ink {barColors[i % barColors.length]}"
									aria-hidden="true"
								></span>
								{lang.name}
								<span class="ml-auto text-smoke tabular-nums">{lang.percent.toFixed(1)}%</span>
							</li>
						{/each}
					</ul>
				</div>
			{/if}
		</aside>

		<!-- ============ Studi kasus ============ -->
		<div class="space-y-14 lg:col-span-8">
			<section aria-labelledby="overview">
				<h2 id="overview" class="text-2xl font-black uppercase [font-stretch:75%]">Ringkasan</h2>
				{#if project.description}
					<p class="mt-3 max-w-2xl text-lg leading-relaxed">{project.description}</p>
				{:else}
					<Todo
						class="mt-3"
						label="Ringkasan project belum ditulis (repo GitHub juga belum punya deskripsi)."
						{where}
					/>
				{/if}
			</section>

			{#if project.problem}
				<section aria-labelledby="problem">
					<h2 id="problem" class="text-2xl font-black uppercase [font-stretch:75%]">Masalah</h2>
					<p class="mt-3 max-w-2xl leading-relaxed whitespace-pre-line">{project.problem}</p>
				</section>
			{:else}
				<Todo label="Masalah apa yang diselesaikan project ini?" {where} />
			{/if}

			{#if project.solution}
				<section aria-labelledby="solution">
					<h2 id="solution" class="text-2xl font-black uppercase [font-stretch:75%]">Solusi</h2>
					<p class="mt-3 max-w-2xl leading-relaxed whitespace-pre-line">{project.solution}</p>
				</section>
			{:else}
				<Todo label="Bagaimana project ini menyelesaikan masalahnya?" {where} />
			{/if}

			{#if project.features.length}
				<section aria-labelledby="features">
					<h2 id="features" class="text-2xl font-black uppercase [font-stretch:75%]">
						Fitur utama
					</h2>
					<ul class="mt-4 grid gap-3 sm:grid-cols-2">
						{#each project.features as feature, i (i)}
							<li class="flex gap-3 border-l-4 border-volt bg-fog/60 p-4 text-sm leading-relaxed">
								{feature}
							</li>
						{/each}
					</ul>
				</section>
			{:else}
				<Todo label="Daftar fitur utama belum diisi." {where} />
			{/if}

			{#if project.tech.length}
				<section aria-labelledby="tech">
					<h2 id="tech" class="text-2xl font-black uppercase [font-stretch:75%]">Teknologi</h2>
					<ul class="mt-4 flex flex-wrap gap-2">
						{#each project.tech as tech (tech)}
							<li class="border-2 border-ink px-3 py-1 text-sm font-semibold">{tech}</li>
						{/each}
					</ul>
				</section>
			{/if}

			<section aria-labelledby="role">
				<h2 id="role" class="text-2xl font-black uppercase [font-stretch:75%]">
					Peran & kontribusi saya
				</h2>
				{#if team}
					<p class="mt-3 text-sm text-smoke">
						{#if isTeam}
							Proyek tim dengan {team.contributors} kontributor. {team.myCommits} dari {team.totalCommits}
							commit ({share}%) berasal dari saya, menurut data GitHub.
						{:else}
							Dikerjakan sendiri: semua {team.totalCommits} commit berasal dari saya, menurut data GitHub.
						{/if}
					</p>
				{/if}
				{#if project.role}
					<p class="mt-3 max-w-2xl leading-relaxed whitespace-pre-line">{project.role}</p>
				{:else}
					<Todo
						class="mt-3"
						label="Jelaskan bagian yang kamu kerjakan{isTeam ? ' di tim ini' : ''}."
						{where}
					/>
				{/if}
			</section>

			{#if project.process}
				<section aria-labelledby="process">
					<h2 id="process" class="text-2xl font-black uppercase [font-stretch:75%]">
						Proses pengembangan
					</h2>
					<p class="mt-3 max-w-2xl leading-relaxed whitespace-pre-line">{project.process}</p>
				</section>
			{/if}

			{#if project.results}
				<section aria-labelledby="results">
					<h2 id="results" class="text-2xl font-black uppercase [font-stretch:75%]">Hasil</h2>
					<p class="mt-3 max-w-2xl leading-relaxed whitespace-pre-line">{project.results}</p>
				</section>
			{:else}
				<Todo
					label="Hasil/pencapaian (mis. dipakai siapa, nilai tugas, demo ke klien). Jangan isi kalau belum ada."
					{where}
				/>
			{/if}

			{#if project.gallery.length}
				<section aria-labelledby="gallery">
					<h2 id="gallery" class="text-2xl font-black uppercase [font-stretch:75%]">Galeri</h2>
					<ul class="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
						{#each project.gallery as image (image.src)}
							<li>
								<button
									type="button"
									class="group block aspect-[4/3] w-full overflow-hidden border-2 border-ink bg-fog"
									onclick={() => openImage(image)}
									aria-label="Perbesar gambar: {image.alt}"
								>
									<img
										src={image.src}
										alt={image.alt}
										loading="lazy"
										decoding="async"
										class="size-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
									/>
								</button>
							</li>
						{/each}
					</ul>
				</section>
			{:else}
				<Todo label="Belum ada screenshot. Unggah beberapa tangkapan layar ke galeri." {where} />
			{/if}

			{#if data.readme}
				<details class="group border-t-2 border-ink pt-6">
					<summary
						class="flex cursor-pointer list-none items-center justify-between gap-4 text-2xl font-black uppercase [font-stretch:75%]"
					>
						Dokumentasi (README)
						<span class="text-sm font-bold text-smoke group-open:hidden">Buka</span>
						<span class="hidden text-sm font-bold text-smoke group-open:inline">Tutup</span>
					</summary>
					<div
						class="readme prose mt-6 max-w-none prose-headings:font-extrabold prose-headings:[font-stretch:85%] prose-code:before:content-none prose-code:after:content-none"
					>
						<!-- README dirender & disanitasi oleh GitHub API -->
						<!-- eslint-disable-next-line svelte/no-at-html-tags -->
						{@html data.readme}
					</div>
				</details>
			{/if}
		</div>
	</div>
</article>

<!-- Project sebelumnya / berikutnya -->
{#if data.next.repo !== project.repo}
	<nav aria-label="Project lain" class="grid border-t-2 border-ink sm:grid-cols-2">
		<a
			href={resolve('/(site)/projects/[repo]', { repo: data.prev.repo })}
			class="group flex items-center gap-5 px-5 py-10 hover:bg-fog sm:px-8 lg:px-12"
		>
			<ArrowCircle
				size="md"
				class="-rotate-[135deg] transition-transform group-hover:-translate-x-1"
			/>
			<span>
				<span class="block type-label text-[0.65rem] text-smoke">Sebelumnya</span>
				<span class="block text-[clamp(1.75rem,4vw,3rem)] type-display">{data.prev.title}</span>
			</span>
		</a>
		<a
			href={resolve('/(site)/projects/[repo]', { repo: data.next.repo })}
			class="group grain flex items-center justify-end gap-5 bg-volt px-5 py-10 text-right sm:px-8 lg:px-12"
		>
			<span>
				<span class="block type-label text-[0.65rem]">Berikutnya</span>
				<span class="block text-[clamp(1.75rem,4vw,3rem)] type-display">{data.next.title}</span>
			</span>
			<ArrowCircle size="md" class="transition-transform group-hover:rotate-45" />
		</a>
	</nav>
{/if}

<dialog
	bind:this={dialog}
	class="m-auto max-h-[92vh] max-w-[min(92vw,1200px)] bg-transparent p-0 backdrop:bg-ink/85"
	onclick={(e) => e.target === dialog && dialog?.close()}
	onclose={() => (current = null)}
	aria-label={current?.alt ?? 'Gambar'}
>
	{#if current}
		<figure>
			<img
				src={current.src}
				alt={current.alt}
				class="max-h-[82vh] w-auto border-2 border-paper object-contain"
			/>
			<figcaption class="mt-3 flex items-center justify-between gap-4 text-sm text-paper">
				{current.alt}
				<button
					type="button"
					class="border-2 border-paper px-3 py-1 text-xs font-bold uppercase hover:bg-volt hover:text-ink"
					onclick={() => dialog?.close()}
				>
					Tutup
				</button>
			</figcaption>
		</figure>
	{/if}
</dialog>
