<!--
	@component
	Dua pita yang bersilangan, berisi stack yang dipakai.
-->
<script lang="ts">
	import { skills } from '#lib/data/skills.ts';

	const items = [...new Set([...skills.primary, ...skills.groups.flatMap((g) => g.items)])].slice(
		0,
		18
	);
	const loop = [...items, ...items];
</script>

<div class="relative overflow-hidden py-10" aria-hidden="true">
	<div
		aria-hidden="true"
		class="absolute inset-x-[-5%] top-1/2 -translate-y-1/2 rotate-[4deg] bg-hot py-2"
	>
		<div
			class="flex w-max animate-marquee gap-8 [--marquee-duration:48s] [animation-direction:reverse]"
		>
			{#each loop as item, i (i)}
				<span class="font-marker text-xl whitespace-nowrap">{item}</span>
			{/each}
		</div>
	</div>
	<div class="relative -rotate-[1.5deg] bg-ink py-3">
		<ul class="flex w-max animate-marquee items-center gap-8">
			{#each loop as item, i (i)}
				<li
					class="flex items-center gap-8 text-4xl type-display whitespace-nowrap text-volt sm:text-5xl"
					aria-hidden={i >= items.length}
				>
					{item}<span class="text-xl text-paper" aria-hidden="true">✦</span>
				</li>
			{/each}
		</ul>
	</div>
</div>
