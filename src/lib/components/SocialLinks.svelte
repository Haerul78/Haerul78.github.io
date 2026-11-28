<!--
	@component
	Daftar link kontak & sosial media dari profile.json. Yang kosong otomatis disembunyikan.
-->
<script lang="ts">
	import { profile } from '#lib/data/profile.ts';
	import Icon from './Icon.svelte';

	interface Props {
		/** Sertakan email & WhatsApp. */
		contact?: boolean;
		variant?: 'icons' | 'list';
		class?: string;
	}
	let { contact = false, variant = 'icons', class: className = '' }: Props = $props();

	const links = $derived([
		...(contact && profile.email
			? [{ label: 'Email', url: `mailto:${profile.email}`, text: profile.email }]
			: []),
		...profile.socials.filter((s) => s.url).map((s) => ({ ...s, text: s.label })),
		...(contact && profile.whatsapp
			? [
					{
						label: 'WhatsApp',
						url: `https://wa.me/${profile.whatsapp.replace(/\D/g, '')}`,
						text: 'WhatsApp'
					}
				]
			: [])
	]);
	const external = (url: string) => url.startsWith('http');
</script>

{#if variant === 'icons'}
	<ul class="flex flex-wrap items-center gap-2 {className}">
		{#each links as link (link.label)}
			<li>
				<a
					href={link.url}
					target={external(link.url) ? '_blank' : undefined}
					rel={external(link.url) ? 'noopener noreferrer' : undefined}
					aria-label={link.label}
					title={link.label}
					class="grid size-10 place-items-center rounded-full border-2 border-current transition-colors hover:bg-volt hover:text-ink"
				>
					<Icon name={link.label} class="size-4" />
				</a>
			</li>
		{/each}
	</ul>
{:else}
	<ul class="space-y-3 {className}">
		{#each links as link (link.label)}
			<li>
				<a
					href={link.url}
					target={external(link.url) ? '_blank' : undefined}
					rel={external(link.url) ? 'noopener noreferrer' : undefined}
					class="group flex items-center gap-3"
				>
					<span class="grid size-9 shrink-0 place-items-center rounded-full bg-ink text-volt">
						<Icon name={link.label} class="size-4" />
					</span>
					<span class="min-w-0">
						<span class="block type-label text-[0.6rem] text-smoke">{link.label}</span>
						<span
							class="block truncate font-semibold decoration-volt decoration-[0.3em] underline-offset-[-0.05em] group-hover:underline"
							>{link.text}</span
						>
					</span>
				</a>
			</li>
		{/each}
	</ul>
{/if}
