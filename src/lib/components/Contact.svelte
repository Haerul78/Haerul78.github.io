<!--
	@component
	Ajakan kontak + footer. Tidak ada form: belum ada integrasi email yang berjalan,
	jadi kontak lewat link langsung (email, LinkedIn, GitHub, WhatsApp).
-->
<script lang="ts">
	import { profile } from '#lib/data/profile.ts';
	import ArrowCircle from './ArrowCircle.svelte';
	import CvButton from './CvButton.svelte';
	import SocialLinks from './SocialLinks.svelte';
	import Todo from './Todo.svelte';

	interface Props {
		cv: string | null;
	}
	let { cv }: Props = $props();

	const github = profile.socials.find((s) => s.label.toLowerCase() === 'github')?.url ?? '';
	const primary = profile.email
		? { href: `mailto:${profile.email}`, label: 'Kirim email', external: false }
		: { href: github, label: 'Sapa di GitHub', external: true };
	const year = new Date().getFullYear();
	const hasLinkedIn = profile.socials.some((s) => s.label.toLowerCase() === 'linkedin' && s.url);

	function toTop() {
		const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
		window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
		document.getElementById('main')?.focus({ preventScroll: true });
	}
</script>

<section id="contact" aria-labelledby="contact-title" class="border-t-2 border-ink">
	<div class="grid lg:grid-cols-12">
		<!-- Ajakan -->
		<div class="grain flex flex-col justify-between gap-10 bg-volt p-6 sm:p-10 lg:col-span-5">
			<div>
				<h2 id="contact-title" class="text-[clamp(3rem,6vw,5.5rem)] type-display">
					Let's work<br />together.
				</h2>
				<p class="mt-5 max-w-sm leading-relaxed">
					Terbuka untuk magang, pekerjaan, freelance, atau kolaborasi project. Cara tercepat
					menghubungi saya ada di samping.
				</p>
			</div>
			<a
				href={primary.href}
				target={primary.external ? '_blank' : undefined}
				rel={primary.external ? 'noopener noreferrer' : undefined}
				class="group inline-flex items-center gap-3 self-start text-sm font-bold uppercase"
			>
				<ArrowCircle size="lg" class="transition-transform group-hover:rotate-45" />
				{primary.label}
			</a>
		</div>

		<!-- Visual chrome cair -->
		<div
			class="relative hidden min-h-56 overflow-hidden bg-ink sm:block lg:col-span-2"
			aria-hidden="true"
		>
			<svg
				class="absolute inset-0 size-full"
				preserveAspectRatio="xMidYMid slice"
				viewBox="0 0 300 300"
			>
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
				<rect
					x="-60"
					y="-60"
					width="420"
					height="420"
					fill="url(#stripes)"
					filter="url(#liquid)"
					transform="rotate(-24 150 150)"
				/>
			</svg>
		</div>

		<!-- Daftar kontak -->
		<div class="space-y-8 p-6 sm:p-10 lg:col-span-5">
			<SocialLinks contact variant="list" />
			{#if !profile.email}
				<Todo label="Email profesional belum diisi." where="Profil & CV" />
			{/if}
			{#if !hasLinkedIn}
				<Todo label="Link LinkedIn belum diisi." where="Profil & CV" />
			{/if}
			<CvButton {cv} />
		</div>
	</div>
</section>

<footer class="border-t border-ink/15 bg-paper">
	<div
		class="mx-auto flex max-w-[90rem] flex-col gap-6 px-5 py-6 sm:flex-row sm:items-center sm:justify-between sm:px-8 lg:px-12"
	>
		<div class="text-xs text-smoke">
			<p class="font-bold text-ink">{profile.name}</p>
			<p>© {year}. Dibuat dengan SvelteKit, Tailwind CSS, GSAP, dan three.js.</p>
		</div>
		<div class="flex items-center gap-4">
			<SocialLinks />
			<button
				type="button"
				onclick={toTop}
				class="inline-flex items-center gap-2 border-2 border-ink px-3 py-2 text-xs font-bold uppercase hover:bg-volt"
			>
				<ArrowCircle size="xs" class="-rotate-45" />
				Kembali ke atas
			</button>
		</div>
	</div>
</footer>
