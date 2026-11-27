<script lang="ts">
	import { profile } from '#lib/data/profile.ts';

	// Warna & kemiringan stiker bergantian supaya terasa ditempel tangan.
	const stickers = ['bg-volt', 'bg-paper', 'bg-hot', 'bg-tang'];
	const tilts = ['-rotate-2', 'rotate-1', '-rotate-1', 'rotate-2', 'rotate-0'];
</script>

<section id="stack" class="grain overflow-hidden bg-ink text-paper">
	<div class="mx-auto grid max-w-[90rem] gap-16 px-5 py-20 sm:px-8 lg:grid-cols-12 lg:px-12 lg:py-28">
		<div class="lg:col-span-6">
			<h2 class="type-display text-[clamp(3.5rem,8vw,7rem)]">
				Stack<br /><span class="text-volt">& perjalanan</span>
			</h2>
			<p class="mt-6 max-w-sm text-paper/70">
				Tools yang saya pakai untuk membangun project di halaman ini.
			</p>

			<div class="mt-12 space-y-8">
				{#each profile.skills as group, g (group.group)}
					<div>
						<h3 class="font-marker text-xl text-paper/60">{group.group}</h3>
						<ul class="mt-3 flex flex-wrap gap-3">
							{#each group.items as item, i (item)}
								<li
									class="{stickers[(g + i) % stickers.length]} {tilts[
										(g * 3 + i) % tilts.length
									]} px-3 py-1.5 text-sm font-bold text-ink uppercase [font-stretch:85%]"
								>
									{item}
								</li>
							{/each}
						</ul>
					</div>
				{/each}
			</div>
		</div>

		<div class="relative lg:col-span-6">
			<p
				aria-hidden="true"
				class="absolute -top-10 right-0 hidden rotate-6 rounded-[50%] border-2 border-paper px-6 py-4 text-center font-marker text-xl leading-tight lg:block"
			>
				Masih<br />terus<br />belajar
			</p>
			<ol class="relative mt-4 border-l-2 border-paper/20 lg:mt-24">
				{#each profile.journey as step (step.period + step.title)}
					<li class="relative pb-12 pl-8 last:pb-0">
						<span class="absolute top-1.5 -left-[7px] size-3 rounded-full bg-volt"></span>
						<p class="font-marker text-3xl text-hot">{step.period}</p>
						<h3 class="mt-1 text-xl font-extrabold uppercase [font-stretch:85%]">{step.title}</h3>
						<p class="type-label mt-1 text-[0.65rem] text-paper/50">{step.place}</p>
						<p class="mt-3 max-w-md text-sm leading-relaxed text-paper/75">{step.text}</p>
					</li>
				{/each}
			</ol>
		</div>
	</div>
</section>
