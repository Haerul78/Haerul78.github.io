<!--
	@component
	Sapuan kuas kasar (volt) di belakang teks. Path-nya bisa "digambar" oleh GSAP
	lewat atribut data-brush.
-->
<script lang="ts">
	interface Props {
		class?: string;
		color?: string;
	}
	let { class: className = '', color = 'var(--color-volt)' }: Props = $props();
</script>

<svg
	aria-hidden="true"
	class="pointer-events-none {className}"
	viewBox="0 0 400 100"
	preserveAspectRatio="none"
>
	<path
		data-brush
		d="M6 58c40-18 92-30 150-30 70 0 120 8 176 6 22-1 40-4 60-8M10 66c62-14 120-20 190-18 64 2 120 10 192 4M14 74c70-8 150-10 222-6 50 3 100 6 156 2"
		fill="none"
		stroke={color}
		stroke-width="34"
		stroke-linecap="round"
		stroke-linejoin="round"
	/>
</svg>
