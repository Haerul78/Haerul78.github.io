<script lang="ts">
	import type { Snippet } from 'svelte';

	interface Props {
		title: string;
		intro?: string;
		id?: string;
		tone?: 'light' | 'dark';
		aside?: Snippet;
	}
	let { title, intro = '', id, tone = 'light', aside }: Props = $props();
</script>

<header class="flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
	<div class="max-w-2xl">
		<h2 {id} class="text-[clamp(2.75rem,6vw,5rem)] type-display">{title}</h2>
		{#if intro}
			<p class="mt-4 max-w-xl leading-relaxed {tone === 'dark' ? 'text-paper/70' : 'text-smoke'}">
				{intro}
			</p>
		{/if}
	</div>
	{#if aside}{@render aside()}{/if}
</header>
