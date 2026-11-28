<script lang="ts">
	import { onMount } from 'svelte';
	import { resolve } from '$app/paths';
	import type { ProjectEntry, ProjectsContent } from '#lib/types.ts';
	import { loadContent, publishContent, saveContent, type Content } from './api.ts';
	import ProjectsPanel from './ProjectsPanel.svelte';
	import ProfilePanel from './ProfilePanel.svelte';
	import SkillsPanel from './SkillsPanel.svelte';
	import ResumePanel from './ResumePanel.svelte';
	import FunPanel from './FunPanel.svelte';

	const dev = import.meta.env.DEV;

	type Tab = 'projects' | 'profile' | 'skills' | 'experience' | 'education' | 'journey' | 'fun';
	const tabs: { id: Tab; label: string }[] = [
		{ id: 'projects', label: 'Project' },
		{ id: 'profile', label: 'Profil & CV' },
		{ id: 'skills', label: 'Skill' },
		{ id: 'experience', label: 'Pengalaman' },
		{ id: 'education', label: 'Pendidikan & Sertifikat' },
		{ id: 'journey', label: 'Perjalanan' },
		{ id: 'fun', label: '3D' }
	];

	let content = $state<Content | null>(null);
	let saved = $state('');
	let tab = $state<Tab>('projects');
	let loadError = $state('');
	let status = $state<{
		kind: 'idle' | 'saving' | 'publishing' | 'ok' | 'error';
		message?: string;
		link?: string | null;
	}>({ kind: 'idle' });
	const busy = $derived(status.kind === 'saving' || status.kind === 'publishing');

	const current = $derived(content ? JSON.stringify(content) : '');
	const dirty = $derived(current !== '' && current !== saved);

	/** Buang kolom string kosong supaya nilai otomatis dari GitHub tetap dipakai. */
	function cleanProjects(p: ProjectsContent): ProjectsContent {
		return {
			...p,
			items: p.items.map(
				(item) =>
					Object.fromEntries(
						Object.entries(item)
							.map(([k, v]) => [k, typeof v === 'string' ? v.trim() : v])
							.filter(
								([, v]) => v !== '' && v !== undefined && !(Array.isArray(v) && v.length === 0)
							)
					) as unknown as ProjectEntry
			)
		};
	}

	async function save() {
		if (!content || busy) return;
		status = { kind: 'saving' };
		try {
			const snap = $state.snapshot(content) as Content;
			const next: Content = { ...snap, projects: cleanProjects(snap.projects) };
			await saveContent(next);
			content = next;
			saved = JSON.stringify(next);
			status = { kind: 'ok', message: 'Tersimpan. Website lokal sudah ikut berubah.' };
		} catch (err) {
			status = { kind: 'error', message: err instanceof Error ? err.message : String(err) };
		}
	}

	/** Commit & push konten -> GitHub Actions membangun & men-deploy website. */
	async function publish() {
		if (busy) return;
		if (dirty) await save();
		if (dirty || status.kind === 'error') return;
		status = { kind: 'publishing' };
		try {
			const result = await publishContent();
			status = { kind: 'ok', message: result.message, link: result.actionsUrl };
		} catch (err) {
			status = { kind: 'error', message: err instanceof Error ? err.message : String(err) };
		}
	}

	onMount(() => {
		if (!dev) return;
		loadContent()
			.then((c) => {
				content = c;
				saved = JSON.stringify(c);
			})
			.catch((err) => (loadError = err instanceof Error ? err.message : String(err)));
	});

	$effect(() => {
		if (!dirty) return;
		const warn = (e: BeforeUnloadEvent) => e.preventDefault();
		window.addEventListener('beforeunload', warn);
		return () => window.removeEventListener('beforeunload', warn);
	});

	function onkeydown(e: KeyboardEvent) {
		if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
			e.preventDefault();
			save();
		}
	}
</script>

<svelte:head>
	<title>Admin CV</title>
	<meta name="robots" content="noindex" />
</svelte:head>

<svelte:window {onkeydown} />

{#if !dev}
	<div class="grid min-h-screen place-items-center p-8 text-center">
		<div>
			<h1 class="text-6xl type-display">Admin offline</h1>
			<p class="mt-4 max-w-sm">
				Panel admin hanya jalan di komputermu. Jalankan <code>bun run dev</code>, lalu buka
				<code>localhost:5173/admin</code>.
			</p>
		</div>
	</div>
{:else}
	<header class="sticky top-0 z-40 bg-ink text-paper">
		<div
			class="mx-auto flex max-w-[90rem] flex-wrap items-center gap-x-6 gap-y-3 px-5 py-3 sm:px-8"
		>
			<p class="text-xl font-black uppercase [font-stretch:70%]">
				Admin CV <span class="text-volt">●</span>
			</p>
			<nav class="flex flex-wrap gap-1" aria-label="Bagian admin">
				{#each tabs as t (t.id)}
					<button
						type="button"
						class="px-3 py-1.5 text-xs font-bold uppercase {tab === t.id
							? 'bg-volt text-ink'
							: 'hover:bg-paper/10'}"
						aria-current={tab === t.id ? 'page' : undefined}
						onclick={() => (tab = t.id)}
					>
						{t.label}
					</button>
				{/each}
			</nav>
			<div class="ml-auto flex flex-wrap items-center gap-4">
				<p class="text-xs" role="status" aria-live="polite">
					{#if status.kind === 'saving'}
						Menyimpan…
					{:else if status.kind === 'publishing'}
						Mengirim ke GitHub…
					{:else if status.kind === 'error'}
						<span class="text-hot">Gagal: {status.message}</span>
					{:else if dirty}
						<span class="text-volt">Ada perubahan yang belum disimpan</span>
					{:else if status.kind === 'ok'}
						{status.message}
						{#if status.link}
							<a href={status.link} target="_blank" rel="noopener noreferrer" class="underline"
								>Lihat progres</a
							>
						{/if}
					{/if}
				</p>
				<a href={resolve('/(site)')} target="_blank" class="text-xs font-semibold underline"
					>Lihat website</a
				>
				<button
					type="button"
					class="bg-volt px-4 py-2 text-sm font-black text-ink uppercase disabled:opacity-40"
					disabled={!dirty || busy}
					onclick={save}
				>
					Simpan
				</button>
				<button
					type="button"
					class="border-2 border-volt px-4 py-1.5 text-sm font-black text-volt uppercase hover:bg-volt hover:text-ink disabled:opacity-40"
					disabled={busy}
					onclick={publish}
					title="Simpan, lalu kirim ke GitHub supaya website online ikut berubah"
				>
					Publish
				</button>
			</div>
		</div>
	</header>

	<main class="mx-auto max-w-[90rem] px-5 py-10 sm:px-8">
		{#if loadError}
			<p class="border-2 border-hot p-4" role="alert">Gagal membaca data: {loadError}</p>
		{:else if !content}
			<p>Memuat…</p>
		{:else if tab === 'projects'}
			<ProjectsPanel bind:content={content.projects} />
		{:else if tab === 'profile'}
			<ProfilePanel bind:profile={content.profile} />
		{:else if tab === 'skills'}
			<SkillsPanel bind:skills={content.skills} />
		{:else if tab === 'experience' || tab === 'education' || tab === 'journey'}
			<ResumePanel bind:content section={tab} />
		{:else}
			<FunPanel bind:profile={content.profile} />
		{/if}

		<p class="mt-16 border-t border-ink/15 pt-4 text-xs text-smoke">
			Perubahan disimpan ke <code>src/lib/content/*.json</code>, gambar ke
			<code>static/uploads/</code>, dan CV ke
			<code>static/cv/cv.pdf</code>. Klik <b>Publish</b> supaya website online (GitHub Pages) ikut berubah.
			Shortcut: Ctrl+S untuk simpan.
		</p>
	</main>
{/if}
