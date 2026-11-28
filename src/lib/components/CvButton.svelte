<!--
	@component
	Tombol unduh CV. Hanya tampil kalau file PDF-nya ada (dicek saat build).
	Kalau belum ada, di mode dev muncul penanda TODO.
-->
<script lang="ts">
	import { profile } from '#lib/data/profile.ts';
	import Icon from './Icon.svelte';
	import Todo from './Todo.svelte';

	interface Props {
		cv: string | null;
		variant?: 'ink' | 'volt';
	}
	let { cv, variant = 'ink' }: Props = $props();
	const fileName = `CV-${profile.name.replace(/\s+/g, '-')}.pdf`;
</script>

{#if cv}
	<a
		href={cv}
		download={fileName}
		class="inline-flex items-center gap-3 px-5 py-3 text-xs font-bold uppercase transition-colors {variant ===
		'ink'
			? 'bg-ink text-paper hover:bg-ultra'
			: 'bg-volt text-ink hover:bg-paper'}"
	>
		<Icon name="download" class="size-4" />
		Download CV
	</a>
{:else}
	<Todo label="File CV (PDF) belum ada, tombol Download CV disembunyikan." where="Profil & CV" />
{/if}
