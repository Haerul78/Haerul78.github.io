<script lang="ts">
	import { uploadFile, type UploadDest } from './api.ts';

	interface Props {
		value: string | undefined;
		label: string;
		accept: string;
		hint?: string;
		preview?: 'image' | 'none';
		dest?: UploadDest;
	}
	let { value = $bindable(), label, accept, hint = '', preview = 'image', dest }: Props = $props();

	let busy = $state(false);
	let error = $state('');

	async function onchange(event: Event) {
		const input = event.currentTarget as HTMLInputElement;
		const file = input.files?.[0];
		if (!file) return;
		busy = true;
		error = '';
		try {
			value = await uploadFile(file, dest);
		} catch (err) {
			error = err instanceof Error ? err.message : String(err);
		} finally {
			busy = false;
			input.value = '';
		}
	}
</script>

<div>
	<p class="text-sm font-semibold">{label}</p>
	{#if hint}<p class="text-xs text-smoke">{hint}</p>{/if}
	<div class="mt-2 flex flex-wrap items-center gap-3">
		{#if value && preview === 'image'}
			<img src={value} alt="" class="h-16 w-24 border border-ink object-cover" />
		{/if}
		{#if value}
			<code class="max-w-56 truncate bg-fog px-2 py-1 text-xs">{value}</code>
			<button type="button" class="text-xs font-semibold underline" onclick={() => (value = '')}>
				Hapus
			</button>
		{/if}
		<label
			class="cursor-pointer border-2 border-ink px-3 py-1.5 text-xs font-bold uppercase focus-within:outline-3 focus-within:outline-hot hover:bg-volt"
		>
			{busy ? 'Mengunggah…' : value ? 'Ganti file' : 'Pilih file'}
			<input type="file" class="sr-only" {accept} {onchange} disabled={busy} />
		</label>
	</div>
	{#if error}<p class="mt-1 text-xs font-semibold text-hot" role="alert">{error}</p>{/if}
</div>
