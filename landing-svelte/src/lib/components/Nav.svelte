<script lang="ts">
	let { currentPage = '' }: { currentPage?: string } = $props();
</script>

<nav
	class="fixed top-0 w-full z-50 glass border-b border-indigo-100/50"
	role="navigation"
	aria-label="Main navigation"
>
	<div class="flex justify-between items-center w-full px-6 py-5 max-w-7xl mx-auto">
		<a
			href="/"
			class="text-2xl font-extrabold tracking-tighter text-on-surface font-headline flex items-center gap-2"
			aria-label="Pulse - Home"
		>
			<span
				class="w-8 h-8 bg-primary rounded-lg flex items-center justify-center"
				aria-hidden="true"
			>
				<svg width="18" height="18" viewBox="0 0 24 24" fill="white">
					<path
						d="M11 21h-1l1-7H7.5c-.88 0-.33-.75-.31-.78C8.48 10.94 10.42 7.54 13.01 3h1l-1 7h3.51c.4 0 .62.19.4.66C12.97 17.55 11 21 11 21z"
					/>
				</svg>
			</span>
			Pulse
		</a>
		<div class="hidden md:flex items-center gap-10">
			<a
				class="text-on-surface/70 hover:text-on-surface font-headline font-semibold tracking-tight transition-colors duration-200"
				href="/#features">Features</a
			>
			<a
				class="text-on-surface/70 hover:text-on-surface font-headline font-semibold tracking-tight transition-colors duration-200"
				href="/#pricing">Pricing</a
			>
			<a
				class="{currentPage === 'privacy'
					? 'text-primary font-bold'
					: 'text-on-surface/70 hover:text-on-surface'} font-headline font-semibold tracking-tight transition-colors duration-200"
				href="/privacy">Privacy</a
			>
		</div>
		<a
			href="/#download"
			class="bg-primary text-on-primary px-7 py-3 rounded-full font-body text-sm font-bold uppercase tracking-wider hover:shadow-lg hover:shadow-primary/20 transition-all active:scale-95 duration-200"
		>
			Get Started
		</a>
	</div>
</nav>
