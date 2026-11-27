<script lang="ts">
	interface Props {
		size?: 'xs' | 'sm' | 'md' | 'lg';
		variant?: 'ink' | 'volt' | 'paper' | 'outline';
		class?: string;
	}

	let { size = 'sm', variant = 'ink', class: className = '' }: Props = $props();

	const sizes = {
		xs: 'size-6 [&_svg]:size-3',
		sm: 'size-8 [&_svg]:size-3.5',
		md: 'size-11 [&_svg]:size-4.5',
		lg: 'size-16 [&_svg]:size-6'
	};
	const variants = {
		ink: 'bg-ink text-volt',
		volt: 'bg-volt text-ink',
		paper: 'bg-paper text-ink',
		outline: 'border-[0.09em] border-current text-current'
	};
</script>

<span
	aria-hidden="true"
	class="inline-grid shrink-0 place-items-center rounded-full {sizes[size]} {variants[
		variant
	]} {className}"
>
	<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6">
		<path d="M7 17 17 7M8.5 7H17v8.5" stroke-linecap="square" />
	</svg>
</span>
