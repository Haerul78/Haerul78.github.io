<!--
	@component
	Penanda konten yang belum diisi. HANYA tampil saat `bun run dev`,
	tidak pernah muncul di website online.
-->
<script lang="ts">
	interface Props {
		/** Apa yang perlu diisi. */
		label: string;
		/** Di tab admin mana mengisinya. */
		where?: string;
		tone?: 'light' | 'dark';
		class?: string;
	}
	let { label, where = '', tone = 'light', class: className = '' }: Props = $props();
	const dev = import.meta.env.DEV;
</script>

{#if dev}
	<p
		class="border-2 border-dashed px-4 py-3 text-sm {tone === 'dark'
			? 'border-paper/40 text-paper/80'
			: 'border-ink/40 text-ink/70'} {className}"
	>
		<span class="mr-2 bg-hot px-1.5 py-0.5 text-[0.65rem] font-bold text-paper uppercase">TODO</span
		>
		{label}{#if where}<span class="opacity-70"> (isi di /admin → {where})</span>{/if}
	</p>
{/if}
