<script lang="ts">
	import Nav from '$lib/components/Nav.svelte';
	import Footer from '$lib/components/Footer.svelte';
	import AppleIcon from '$lib/components/AppleIcon.svelte';
	import GooglePlayIcon from '$lib/components/GooglePlayIcon.svelte';
</script>

<svelte:head>
	<title>Pulse — Pay once. Build habits forever.</title>
	<meta
		name="description"
		content="Pulse is a beautifully designed habit tracker with streak tracking, calendar heatmaps, and weekly stats. One-time $2 purchase. No subscriptions. No ads. Privacy first."
	/>
	<meta property="og:title" content="Pulse — Pay once. Build habits forever." />
	<meta
		property="og:description"
		content="A beautifully designed, one-time purchase habit tracker. No subscriptions. No ads. Privacy first."
	/>
	<meta property="og:type" content="website" />
	<meta property="og:site_name" content="Pulse Habit Tracker" />
</svelte:head>

<Nav />

<main class="pt-40">
	<!-- Hero -->
	<section class="max-w-7xl mx-auto px-6 mb-32 md:mb-48" aria-labelledby="hero-heading">
		<div class="flex flex-col items-center text-center mb-16 md:mb-24">
			<h1
				id="hero-heading"
				class="font-headline text-5xl md:text-7xl lg:text-8xl font-extrabold tracking-tight text-on-surface mb-8 leading-[1.1]"
			>
				Pay once. <br /><span class="text-gradient">Build habits forever.</span>
			</h1>
			<p
				class="max-w-2xl text-lg md:text-xl text-on-surface-variant font-body mb-12 leading-relaxed"
			>
				A beautifully designed, one-time purchase habit tracker.
				<span class="block font-bold text-primary mt-3">$2 once. No subscriptions. No ads.</span>
			</p>
			<div id="download" class="flex flex-col items-center gap-8">
				<div class="flex flex-col sm:flex-row gap-5">
					<a
						href="#"
						class="bg-obsidian-dark text-white px-9 py-4 rounded-2xl font-headline font-bold flex items-center gap-4 hover:bg-obsidian-deep hover:shadow-xl hover:shadow-obsidian-dark/10 transition-all duration-300 group"
						aria-label="Download Pulse on the App Store"
					>
						<span class="group-hover:scale-110 transition-transform">
							<AppleIcon size={30} />
						</span>
						<span class="text-left">
							<span class="block text-[10px] uppercase leading-none opacity-60 tracking-widest font-bold"
								>Download on the</span
							>
							<span class="block text-lg leading-none mt-1">App Store</span>
						</span>
					</a>
					<a
						href="#"
						class="bg-obsidian-dark text-white px-9 py-4 rounded-2xl font-headline font-bold flex items-center gap-4 hover:bg-obsidian-deep hover:shadow-xl hover:shadow-obsidian-dark/10 transition-all duration-300 group"
						aria-label="Get Pulse on Google Play"
					>
						<span class="group-hover:scale-110 transition-transform">
							<GooglePlayIcon size={30} />
						</span>
						<span class="text-left">
							<span class="block text-[10px] uppercase leading-none opacity-60 tracking-widest font-bold"
								>Get it on</span
							>
							<span class="block text-lg leading-none mt-1">Google Play</span>
						</span>
					</a>
				</div>
				<div class="flex items-center gap-3 text-on-surface-variant font-semibold">
					<svg
						class="text-tertiary w-5 h-5"
						fill="currentColor"
						viewBox="0 0 24 24"
						aria-hidden="true"
					>
						<path
							d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm-2 16l-4-4 1.41-1.41L10 14.17l6.59-6.59L18 9l-8 8z"
						/>
					</svg>
					Only $2 forever.
				</div>
			</div>
		</div>

		<!-- Hero Mockups -->
		<div
			class="relative flex justify-center items-center h-[420px] md:h-[600px]"
			aria-hidden="true"
		>
			<div class="absolute inset-0 flex justify-center items-center -z-10 overflow-visible">
				<div class="w-[600px] h-[600px] bg-primary/5 rounded-full blur-[140px]"></div>
			</div>

			<div class="relative flex items-center justify-center w-full max-w-4xl">
				<!-- Left Phone -->
				<div
					class="absolute left-0 md:left-[8%] transform -rotate-[12deg] -translate-y-8 md:-translate-y-16 scale-[0.7] md:scale-[0.85] hidden sm:block"
				>
					<div
						class="p-3 rounded-[3.5rem] bg-surface-container-highest/60 backdrop-blur-md shadow-2xl border border-white/40"
					>
						<div
							class="w-[260px] aspect-[9/19.5] rounded-[2.8rem] overflow-hidden bg-gradient-to-b from-surface to-surface-container-low p-5"
						>
							<div class="text-left mb-4">
								<div
									class="text-[10px] uppercase tracking-wider text-on-surface-variant font-bold opacity-60"
								>
									Your Pulse
								</div>
								<div class="font-headline font-extrabold text-3xl text-on-surface">14</div>
								<div class="text-xs text-on-surface-variant">day streak</div>
							</div>
							{#each ['Morning Run', 'Read 20 pages', 'Meditate', 'Journal'] as habit, i}
								<div
									class="flex items-center gap-2.5 p-3 rounded-[14px] bg-white mb-2 shadow-[0_1px_3px_rgba(0,0,0,0.04)]"
								>
									<div
										class="w-6 h-6 rounded-full border-2 shrink-0 {i < 2
											? 'border-tertiary-container bg-tertiary-container'
											: 'border-outline-variant'}"
									></div>
									<span class="text-xs font-medium text-on-surface">{habit}</span>
								</div>
							{/each}
						</div>
					</div>
				</div>

				<!-- Center Phone -->
				<div class="z-20 transform scale-90 md:scale-105">
					<div class="p-3.5 rounded-[3.8rem] bg-white shadow-2xl ring-1 ring-black/10">
						<div
							class="w-[260px] aspect-[9/19.5] rounded-[2.8rem] overflow-hidden bg-gradient-to-b from-surface to-surface-container-high p-6 flex flex-col items-center justify-center text-center"
						>
							<svg
								class="text-primary w-12 h-12 mb-3"
								fill="currentColor"
								viewBox="0 0 24 24"
							>
								<path d="M3.5 18.49l6-6.01 4 4L22 6.92l-1.41-1.41-7.09 7.97-4-4L2 16.99z" />
							</svg>
							<div class="font-headline font-extrabold text-4xl text-on-surface mb-1">87%</div>
							<div class="text-xs text-on-surface-variant font-medium mb-6">
								Weekly completion
							</div>
							<div class="flex items-end gap-2 h-16 w-full max-w-[180px]">
								{#each [60, 80, 45, 100, 70, 90, 50] as h}
									<div
										class="flex-1 bg-primary rounded-t-md"
										style="height: {h}%; opacity: {0.2 + (h / 100) * 0.8}"
									></div>
								{/each}
							</div>
							<div class="flex justify-between w-full max-w-[180px] mt-2">
								{#each ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] as day}
									<span class="text-[9px] text-on-surface-variant">{day}</span>
								{/each}
							</div>
						</div>
					</div>
				</div>

				<!-- Right Phone -->
				<div
					class="absolute right-0 md:right-[8%] transform rotate-[8deg] translate-y-4 md:translate-y-12 scale-[0.7] md:scale-[0.85] hidden sm:block"
				>
					<div
						class="p-3 rounded-[3.5rem] bg-primary-container/30 backdrop-blur-md shadow-2xl border border-white/30"
					>
						<div
							class="w-[260px] aspect-[9/19.5] rounded-[2.8rem] overflow-hidden bg-gradient-to-b from-surface to-surface-container p-5"
						>
							<div class="text-center mb-4">
								<svg
									class="text-primary w-10 h-10 mx-auto"
									fill="currentColor"
									viewBox="0 0 24 24"
								>
									<path
										d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zM9 17H7v-7h2v7zm4 0h-2V7h2v10zm4 0h-2v-4h2v4z"
									/>
								</svg>
								<h4 class="font-headline font-bold text-base mt-1 text-on-surface">
									Deep Insights
								</h4>
								<p class="text-[10px] text-on-surface-variant mt-1">Your progress, visualized</p>
							</div>
							<div class="grid grid-cols-7 gap-[3px] px-2">
								{#each Array(28) as _, i}
									{@const opacity = [10, 30, 50, 70, 80, 90, 100, 40, 60, 20][i % 10]}
									<div
										class="w-2.5 h-2.5 rounded-sm bg-primary"
										style="opacity: {opacity / 100}"
									></div>
								{/each}
							</div>
						</div>
					</div>
				</div>
			</div>
		</div>
	</section>

	<!-- Features -->
	<section
		id="features"
		class="max-w-7xl mx-auto px-6 mb-32 md:mb-56"
		aria-labelledby="features-heading"
	>
		<h2 id="features-heading" class="sr-only">Features</h2>
		<div class="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-10">
			<div
				class="group p-10 md:p-12 rounded-[2.5rem] bg-white border border-outline-variant/30 hover:border-primary/30 hover:shadow-2xl hover:shadow-primary/5 transition-all duration-300 hover:-translate-y-1"
			>
				<div
					class="w-16 h-16 rounded-2xl bg-primary-container/20 flex items-center justify-center mb-8 md:mb-10 group-hover:bg-primary-container/30 transition-colors"
					aria-hidden="true"
				>
					<svg class="text-primary w-9 h-9" fill="currentColor" viewBox="0 0 24 24">
						<path
							d="M11 21h-1l1-7H7.5c-.88 0-.33-.75-.31-.78C8.48 10.94 10.42 7.54 13.01 3h1l-1 7h3.51c.4 0 .62.19.4.66C12.97 17.55 11 21 11 21z"
						/>
					</svg>
				</div>
				<h3 class="font-headline text-xl md:text-2xl font-bold mb-4 md:mb-5 text-on-surface">
					Streak Tracking
				</h3>
				<p class="text-on-surface-variant leading-relaxed text-base md:text-lg mb-8">
					Visualize your momentum with high-impact streak counters. Beautiful calendar heatmaps show
					your progress at a glance.
				</p>
				<div class="pt-8 border-t border-outline-variant/20 flex items-end">
					<span class="font-headline text-5xl font-extrabold text-primary">365</span>
					<span
						class="text-xs font-body uppercase tracking-[0.2em] ml-3 mb-2 text-on-surface-variant font-bold"
						>Day streak</span
					>
				</div>
			</div>

			<div
				class="group p-10 md:p-12 rounded-[2.5rem] bg-white border border-outline-variant/30 hover:border-tertiary/30 hover:shadow-2xl hover:shadow-tertiary/5 transition-all duration-300 hover:-translate-y-1"
			>
				<div
					class="w-16 h-16 rounded-2xl bg-tertiary-container/20 flex items-center justify-center mb-8 md:mb-10 group-hover:bg-tertiary-container/30 transition-colors"
					aria-hidden="true"
				>
					<svg class="text-tertiary w-9 h-9" fill="currentColor" viewBox="0 0 24 24">
						<path
							d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm0 10.99h7c-.53 4.12-3.28 7.79-7 8.94V12H5V6.3l7-3.11v8.8z"
						/>
					</svg>
				</div>
				<h3 class="font-headline text-xl md:text-2xl font-bold mb-4 md:mb-5 text-on-surface">
					Privacy First
				</h3>
				<p class="text-on-surface-variant leading-relaxed text-base md:text-lg">
					No accounts. No cloud syncing. Your data stays on your device, exactly where it belongs.
					Zero tracking or analytics.
				</p>
			</div>

			<div
				class="group p-10 md:p-12 rounded-[2.5rem] bg-white border border-outline-variant/30 hover:border-primary/30 hover:shadow-2xl hover:shadow-primary/5 transition-all duration-300 hover:-translate-y-1"
			>
				<div
					class="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mb-8 md:mb-10 group-hover:bg-primary/15 transition-colors"
					aria-hidden="true"
				>
					<svg class="text-primary w-9 h-9" fill="currentColor" viewBox="0 0 24 24">
						<path
							d="M19 3h-1V1h-2v2H8V1H6v2H5c-1.11 0-1.99.9-1.99 2L3 19c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V8h14v11zM9 10H7v2h2v-2zm4 0h-2v2h2v-2zm4 0h-2v2h2v-2z"
						/>
					</svg>
				</div>
				<h3 class="font-headline text-xl md:text-2xl font-bold mb-4 md:mb-5 text-on-surface">
					Flexible Tracking
				</h3>
				<p class="text-on-surface-variant leading-relaxed text-base md:text-lg">
					Not every habit is daily. Set custom schedules for gym sessions, deep work, or weekend
					rituals with zero friction.
				</p>
			</div>
		</div>
	</section>

	<!-- Pricing -->
	<section
		id="pricing"
		class="max-w-6xl mx-auto px-6 mb-32 md:mb-56"
		aria-labelledby="pricing-heading"
	>
		<div class="text-center mb-16 md:mb-20">
			<h2 id="pricing-heading" class="font-headline text-4xl md:text-5xl font-extrabold mb-6">
				Simple Math
			</h2>
			<p class="text-on-surface-variant text-lg md:text-xl">
				We don't believe in digital rent. Own your tools forever.
			</p>
		</div>
		<div class="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12 items-center max-w-4xl mx-auto">
			<!-- Other apps -->
			<div
				class="p-8 md:p-10 rounded-[2.5rem] bg-surface-container-low border border-outline-variant/30 opacity-60 grayscale hover:grayscale-0 hover:opacity-100 transition-all duration-500"
			>
				<h3 class="font-headline text-xl md:text-2xl font-bold mb-8 text-on-surface-variant">
					The Subscriptions
				</h3>
				<dl class="space-y-6">
					<div
						class="flex justify-between items-center py-4 border-b border-outline-variant/20"
					>
						<dt class="text-on-surface-variant font-medium">Monthly Fee</dt>
						<dd class="text-on-surface-variant font-bold">$4.99 / mo</dd>
					</div>
					<div
						class="flex justify-between items-center py-4 border-b border-outline-variant/20"
					>
						<dt class="text-on-surface-variant font-medium">1 Year Cost</dt>
						<dd class="text-on-surface-variant font-bold">$59.88</dd>
					</div>
					<div
						class="flex justify-between items-center py-4 border-b border-outline-variant/20"
					>
						<dt class="text-on-surface-variant font-medium">3 Year Cost</dt>
						<dd class="text-on-surface-variant font-bold">$179.64</dd>
					</div>
				</dl>
				<p class="text-sm italic text-on-surface-variant/70 mt-6">
					"You stop paying, you lose your data and habits."
				</p>
			</div>

			<!-- Pulse -->
			<div class="relative group">
				<div
					class="absolute -inset-1 bg-gradient-to-r from-primary to-primary-container rounded-[3rem] blur opacity-25 group-hover:opacity-40 transition duration-500"
				></div>
				<div
					class="relative p-10 md:p-12 rounded-[3rem] bg-white shadow-2xl glow-pulse border-2 border-primary/20"
				>
					<span
						class="absolute -top-4 left-1/2 -translate-x-1/2 bg-primary text-on-primary text-[10px] font-black uppercase tracking-[0.25em] px-8 py-2 rounded-full shadow-lg"
						>One-Time Purchase</span
					>
					<div class="text-center">
						<h3 class="font-headline text-2xl md:text-3xl font-extrabold mb-8 text-primary">
							Pulse
						</h3>
						<div class="mb-10 md:mb-12">
							<span
								class="font-headline text-6xl md:text-8xl font-black text-on-surface tracking-tighter"
								>$2</span
							>
							<span class="text-primary font-black text-xl md:text-2xl ml-2 uppercase tracking-tight"
								>Forever</span
							>
						</div>
						<ul class="space-y-5 mb-10 md:mb-12 text-left max-w-sm mx-auto" role="list">
							{#each ['Pay once, own forever', 'Unlimited everything', 'Zero tracking or cloud accounts'] as feature}
								<li
									class="flex items-center gap-4 text-on-surface font-semibold text-base md:text-lg"
								>
									<svg
										class="text-tertiary bg-tertiary/10 p-1 rounded-full w-7 h-7 shrink-0"
										fill="currentColor"
										viewBox="0 0 24 24"
										aria-hidden="true"
									>
										<path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z" />
									</svg>
									{feature}
								</li>
							{/each}
						</ul>
						<div class="flex flex-col sm:flex-row gap-4 justify-center">
							<a
								href="#"
								class="bg-obsidian-dark text-white px-8 py-4 rounded-2xl font-headline font-bold flex items-center justify-center gap-3 hover:bg-obsidian-deep transition-all duration-300"
								aria-label="Download Pulse on the App Store"
							>
								<AppleIcon size={22} />
								App Store
							</a>
							<a
								href="#"
								class="bg-obsidian-dark text-white px-8 py-4 rounded-2xl font-headline font-bold flex items-center justify-center gap-3 hover:bg-obsidian-deep transition-all duration-300"
								aria-label="Get Pulse on Google Play"
							>
								<GooglePlayIcon size={22} />
								Google Play
							</a>
						</div>
					</div>
				</div>
			</div>
		</div>
	</section>

	<!-- Final CTA -->
	<section class="max-w-7xl mx-auto px-6 mb-24 md:mb-32" aria-labelledby="cta-heading">
		<div
			class="bg-obsidian-dark text-white p-12 md:p-20 rounded-[3rem] md:rounded-[4rem] text-center relative overflow-hidden shadow-2xl"
		>
			<div
				class="absolute top-0 right-0 w-[400px] h-[400px] bg-primary/20 rounded-full -translate-y-1/2 translate-x-1/2 blur-[120px]"
				aria-hidden="true"
			></div>
			<div
				class="absolute bottom-0 left-0 w-[300px] h-[300px] bg-tertiary/10 rounded-full translate-y-1/2 -translate-x-1/2 blur-[100px]"
				aria-hidden="true"
			></div>
			<div class="relative z-10">
				<h2
					id="cta-heading"
					class="font-headline text-3xl md:text-5xl lg:text-6xl font-extrabold mb-8 leading-tight"
				>
					Ready to start <br />your ritual?
				</h2>
				<p
					class="mb-10 md:mb-14 text-lg md:text-xl text-primary-fixed/80 max-w-2xl mx-auto leading-relaxed"
				>
					Build the life you want, one habit at a time.
					<span class="block mt-4 font-bold text-white">One-time payment. No subscriptions.</span>
				</p>
				<div class="flex flex-col sm:flex-row justify-center gap-5 md:gap-6">
					<a
						href="#"
						class="bg-white text-obsidian-dark px-10 md:px-12 py-5 rounded-2xl font-headline font-bold flex items-center justify-center gap-4 hover:bg-surface transition-all active:scale-95 shadow-2xl group"
						aria-label="Download Pulse on the App Store"
					>
						<span class="group-hover:scale-110 transition-transform">
							<AppleIcon size={30} />
						</span>
						<span class="text-left">
							<span
								class="block text-[10px] uppercase leading-none opacity-60 font-black tracking-widest"
								>Download on the</span
							>
							<span class="block text-lg md:text-xl leading-none mt-1">App Store</span>
						</span>
					</a>
					<a
						href="#"
						class="bg-white text-obsidian-dark px-10 md:px-12 py-5 rounded-2xl font-headline font-bold flex items-center justify-center gap-4 hover:bg-surface transition-all active:scale-95 shadow-2xl group"
						aria-label="Get Pulse on Google Play"
					>
						<span class="group-hover:scale-110 transition-transform">
							<GooglePlayIcon size={30} />
						</span>
						<span class="text-left">
							<span
								class="block text-[10px] uppercase leading-none opacity-60 font-black tracking-widest"
								>Get it on</span
							>
							<span class="block text-lg md:text-xl leading-none mt-1">Google Play</span>
						</span>
					</a>
				</div>
			</div>
		</div>
	</section>
</main>

<Footer />
