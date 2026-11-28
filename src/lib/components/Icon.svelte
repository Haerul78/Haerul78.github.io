<!--
	@component
	Ikon sosial/kontak sederhana. Nama dicocokkan dari label (GitHub, LinkedIn, dll).
-->
<script lang="ts">
	interface Props {
		name: string;
		class?: string;
	}
	let { name, class: className = 'size-5' }: Props = $props();
	const key = $derived(name.toLowerCase());
</script>

<svg aria-hidden="true" viewBox="0 0 24 24" class={className}>
	{#if key.includes('github')}
		<path
			fill="currentColor"
			d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.1.79-.25.79-.56v-2c-3.2.7-3.87-1.37-3.87-1.37-.52-1.33-1.28-1.69-1.28-1.69-1.04-.71.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.76 2.7 1.25 3.36.96.1-.75.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.84 1.19 3.1 0 4.42-2.69 5.39-5.26 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z"
		/>
	{:else if key.includes('linkedin')}
		<path
			fill="currentColor"
			d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.34V9h3.42v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13ZM7.12 20.45H3.56V9h3.56v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0Z"
		/>
	{:else}
		<g
			fill="none"
			stroke="currentColor"
			stroke-width="2"
			stroke-linecap="round"
			stroke-linejoin="round"
		>
			{#if key.includes('instagram')}
				<rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><path
					d="M17.5 6.5h.01"
				/>
			{:else if key.includes('mail') || key.includes('email')}
				<rect x="3" y="5" width="18" height="14" rx="1" /><path d="m3 7 9 6 9-6" />
			{:else if key.includes('whatsapp') || key.includes('wa')}
				<path d="M3 21l1.65-4.5A8.5 8.5 0 1 1 7.5 19.4Z" /><path
					d="M9 9.5c0 3 2.5 5.5 5.5 5.5l1-1.5-2-1-1 1c-1-.5-2-1.5-2.5-2.5l1-1-1-2Z"
				/>
			{:else if key.includes('download') || key.includes('cv')}
				<path d="M12 3v12m0 0-5-5m5 5 5-5M4 21h16" />
			{:else}
				<path
					d="M10 14 21 3m0 0h-7m7 0v7M19 14v6a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h6"
				/>
			{/if}
		</g>
	{/if}
</svg>
