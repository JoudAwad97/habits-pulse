<script lang="ts">
	let { size = 24, className = '' }: { size?: number; className?: string } = $props();
</script>

<svg
	width={size}
	height={size}
	viewBox="0 0 24 24"
	fill="currentColor"
	class={className}
	aria-hidden="true"
>
	<path
		d="M3.609 1.814L13.792 12 3.61 22.186a.996.996 0 01-.61-.92V2.734a1 1 0 01.609-.92zm10.89 10.893l2.302 2.302-10.937 6.333 8.635-8.635zm3.199-3.199l2.544 1.472c.68.394.68 1.346 0 1.74l-2.544 1.472-2.532-2.342 2.532-2.342zM5.864 2.658L16.8 8.99l-2.302 2.302-8.635-8.635z"
	/>
</svg>
