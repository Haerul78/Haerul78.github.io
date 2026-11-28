<script lang="ts">
	import type { SkillsContent } from '#lib/types.ts';
	import { fromCommas } from './api.ts';

	let { skills = $bindable() }: { skills: SkillsContent } = $props();

	const input =
		'mt-1 w-full border-2 border-ink bg-paper px-3 py-2 text-sm font-normal placeholder:text-smoke/60 focus:bg-volt/20 focus:outline-none';
	const smallBtn =
		'border border-ink px-2 py-1 text-xs font-semibold hover:bg-volt disabled:opacity-30';

	function move(index: number, delta: number) {
		const target = index + delta;
		if (target < 0 || target >= skills.groups.length) return;
		[skills.groups[index], skills.groups[target]] = [skills.groups[target], skills.groups[index]];
	}
</script>

<div class="max-w-4xl space-y-8">
	<section class="space-y-3">
		<h2 class="text-2xl font-black uppercase [font-stretch:75%]">Skill</h2>
		<p class="text-sm text-smoke">
			Pisahkan dengan koma. Angka "dipakai di N project" dihitung otomatis dengan mencocokkan nama
			skill dengan kolom
			<b>Teknologi</b> di tiap project, jadi tulis namanya sama persis (mis.
			<code>Tailwind CSS</code>).
		</p>
		<label class="block text-sm font-semibold">
			Skill utama (ditonjolkan paling atas)
			<input
				class={input}
				value={skills.primary.join(', ')}
				onchange={(e) => (skills.primary = fromCommas(e.currentTarget.value))}
			/>
		</label>
	</section>

	<section class="space-y-3">
		<h3 class="text-lg font-black uppercase [font-stretch:75%]">Kategori</h3>
		{#each skills.groups as group, i (i)}
			<div
				class="grid grid-cols-[minmax(0,12rem)_minmax(0,1fr)_auto] items-end gap-2 border-l-4 border-volt pl-3"
			>
				<label class="block min-w-0 text-sm font-semibold"
					>Kategori<input class={input} bind:value={group.label} /></label
				>
				<label class="block min-w-0 text-sm font-semibold"
					>Skill<input
						class={input}
						value={group.items.join(', ')}
						onchange={(e) => (group.items = fromCommas(e.currentTarget.value))}
					/></label
				>
				<div class="flex gap-1 pb-1">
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
						disabled={i === skills.groups.length - 1}
						onclick={() => move(i, 1)}
						aria-label="Turunkan">↓</button
					>
					<button type="button" class={smallBtn} onclick={() => skills.groups.splice(i, 1)}
						>Hapus</button
					>
				</div>
			</div>
		{/each}
		<button
			type="button"
			class="border-2 border-ink px-4 py-2 text-xs font-bold uppercase hover:bg-volt"
			onclick={() =>
				skills.groups.push({ id: `group-${Date.now().toString(36)}`, label: '', items: [] })}
		>
			+ Tambah kategori
		</button>
	</section>
</div>
