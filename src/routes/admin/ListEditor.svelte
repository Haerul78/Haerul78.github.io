<!--
	@component
	Editor daftar generik (pengalaman, pendidikan, sertifikat, perjalanan).
	Kolom ditentukan lewat `fields`, jadi satu komponen dipakai untuk semua.
-->
<script lang="ts" generics="T extends object">
	import { fromLines, toLines, type Field } from './api.ts';

	interface Props {
		items: T[];
		fields: Field[];
		blank: () => T;
		title: (item: T) => string;
		addLabel: string;
		emptyText: string;
	}
	let { items = $bindable(), fields, blank, title, addLabel, emptyText }: Props = $props();

	const input =
		'mt-1 w-full border-2 border-ink bg-paper px-3 py-2 text-sm font-normal placeholder:text-smoke/60 focus:bg-volt/20 focus:outline-none';
	const smallBtn =
		'border border-ink px-2 py-1 text-xs font-semibold hover:bg-volt disabled:opacity-30';

	function move(index: number, delta: number) {
		const target = index + delta;
		if (target < 0 || target >= items.length) return;
		[items[index], items[target]] = [items[target], items[index]];
	}

	const get = (item: T, key: string) => (item as Record<string, unknown>)[key];
	const set = (item: T, key: string, value: unknown) =>
		((item as Record<string, unknown>)[key] = value);
</script>

<div class="space-y-4">
	{#if items.length === 0}
		<p class="border-2 border-dashed border-ink/30 p-6 text-sm">{emptyText}</p>
	{/if}

	{#each items as item, i (i)}
		<div class="border-2 border-ink bg-paper">
			<div
				class="flex flex-wrap items-center justify-between gap-2 border-b-2 border-ink bg-fog/60 px-4 py-2"
			>
				<p class="min-w-0 truncate font-bold">{title(item) || 'Item baru'}</p>
				<div class="flex gap-1">
					<button
						type="button"
						class={smallBtn}
						disabled={i === 0}
						onclick={() => move(i, -1)}
						aria-label="Naikkan">↑</button
					>
					<button
						type="button"
						class={smallBtn}
						disabled={i === items.length - 1}
						onclick={() => move(i, 1)}
						aria-label="Turunkan">↓</button
					>
					<button type="button" class={smallBtn} onclick={() => items.splice(i, 1)}>Hapus</button>
				</div>
			</div>
			<div class="grid gap-4 p-4 sm:grid-cols-2">
				{#each fields as field (field.key)}
					<label
						class="block text-sm font-semibold {field.wide ||
						field.type === 'textarea' ||
						field.type === 'lines'
							? 'sm:col-span-2'
							: ''}"
					>
						{field.label}
						{#if field.hint}<span class="block text-xs font-normal text-smoke">{field.hint}</span
							>{/if}
						{#if field.type === 'select'}
							<select
								class={input}
								value={get(item, field.key)}
								onchange={(e) => set(item, field.key, e.currentTarget.value)}
							>
								{#each field.options ?? [] as opt (opt.id)}
									<option value={opt.id}>{opt.label}</option>
								{/each}
							</select>
						{:else if field.type === 'textarea'}
							<textarea
								class="{input} min-h-20"
								placeholder={field.placeholder}
								value={String(get(item, field.key) ?? '')}
								oninput={(e) => set(item, field.key, e.currentTarget.value)}></textarea>
						{:else if field.type === 'lines'}
							<textarea
								class="{input} min-h-24"
								placeholder={field.placeholder ?? 'Satu baris = satu poin'}
								value={toLines(get(item, field.key) as string[])}
								onchange={(e) => set(item, field.key, fromLines(e.currentTarget.value))}></textarea>
						{:else}
							<input
								class={input}
								type={field.type}
								placeholder={field.placeholder}
								value={String(get(item, field.key) ?? '')}
								oninput={(e) => set(item, field.key, e.currentTarget.value)}
							/>
						{/if}
					</label>
				{/each}
			</div>
		</div>
	{/each}

	<button
		type="button"
		class="border-2 border-ink px-4 py-2 text-xs font-bold uppercase hover:bg-volt"
		onclick={() => items.push(blank())}
	>
		+ {addLabel}
	</button>
</div>
