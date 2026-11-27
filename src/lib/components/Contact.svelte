<script lang="ts">
	import { profile } from '#lib/data/profile.ts';
	import ArrowCircle from './ArrowCircle.svelte';

	const socials = profile.socials.filter((s) => s.url);
	const github = socials.find((s) => s.label === 'GitHub')?.url ?? '';
	const primaryHref = profile.email ? `mailto:${profile.email}` : github;
	const year = new Date().getFullYear();
</script>

<footer id="contact" class="border-t-2 border-ink">
	<div class="grid lg:grid-cols-12">
		<!-- Blok ajakan -->
		<a
			href={primaryHref}
			target={profile.email ? undefined : '_blank'}
			rel={profile.email ? undefined : 'noopener noreferrer'}
			class="group grain flex flex-col justify-between gap-10 bg-volt p-6 sm:p-10 lg:col-span-4"
		>
			<h2 class="type-display text-[clamp(3rem,6vw,5.5rem)]">
				Ayo bikin<br />sesuatu<br />bareng.
			</h2>
			<span class="flex items-center gap-3 text-sm font-semibold">
				<ArrowCircle size="lg" class="transition-transform group-hover:rotate-45" />
				{profile.email ? 'Kirim email' : 'Sapa di GitHub'}
			</span>
		</a>

		<!-- Visual chrome cair -->
		<div class="relative min-h-56 overflow-hidden bg-ink lg:col-span-3" aria-hidden="true">
			<svg class="absolute inset-0 size-full" preserveAspectRatio="xMidYMid slice" viewBox="0 0 300 300">
				<defs>
					<filter id="liquid">
						<feTurbulence type="fractalNoise" baseFrequency="0.008 0.014" numOctaves="2" seed="7" />
						<feDisplacementMap in="SourceGraphic" scale="120" />
					</filter>
					<pattern id="stripes" width="22" height="300" patternUnits="userSpaceOnUse">
						<rect width="22" height="300" fill="#000" />
						<rect width="9" height="300" fill="#f4f4f4" />
						<rect x="9" width="3" height="300" fill="#8a8a8a" />
					</pattern>
				</defs>
				<rect x="-60" y="-60" width="420" height="420" fill="url(#stripes)" filter="url(#liquid)" transform="rotate(-24 150 150)" />
			</svg>
		</div>

		<!-- Kontak -->
		<div class="grid gap-10 p-6 sm:grid-cols-2 sm:p-10 lg:col-span-5">
			<ul class="space-y-2 text-sm">
				{#if profile.email}
					<li>
						<a href="mailto:{profile.email}" class="font-semibold underline underline-offset-4"
							>{profile.email}</a
						>
					</li>
				{/if}
				{#if profile.phone}
					<li>{profile.phone}</li>
				{/if}
				<li>{profile.location}</li>
				<li class="pt-4 text-smoke">{profile.role}</li>
			</ul>
			<ul class="space-y-2">
				{#each socials as social (social.label)}
					<li>
						<a
							href={social.url}
							target="_blank"
							rel="noopener noreferrer"
							class="type-label text-xs decoration-volt decoration-[0.35em] hover:underline"
							>{social.label}</a
						>
					</li>
				{/each}
			</ul>
		</div>
	</div>
	<div
		class="flex flex-col gap-1 border-t border-ink/15 px-5 py-4 text-xs text-smoke sm:flex-row sm:justify-between sm:px-8 lg:px-12"
	>
		<p>© {year} {profile.name}</p>
		<p>Dibuat dengan SvelteKit, Tailwind, dan GSAP. Data project langsung dari GitHub.</p>
	</div>
</footer>
