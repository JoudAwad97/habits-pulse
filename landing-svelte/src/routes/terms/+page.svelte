<script lang="ts">
	import Nav from '$lib/components/Nav.svelte';
</script>

<svelte:head>
	<title>Terms of Service — Pulse Habit Tracker</title>
	<meta name="description" content="Pulse Terms of Service. One-time purchase, lifetime access. No subscriptions. Your data stays on your device." />
</svelte:head>

<Nav currentPage="terms" />

<main class="pt-32 pb-20 px-6 max-w-4xl mx-auto">
	<header class="mb-16 md:mb-20">
		<h1 class="font-headline text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tighter text-on-surface mb-6">
			Terms of Service
		</h1>
		<p class="text-on-surface-variant text-lg md:text-xl leading-relaxed max-w-2xl">
			Simple, fair terms for a simple, fair product.
		</p>
		<div class="mt-8">
			<span class="inline-flex items-center px-4 py-1.5 rounded-full bg-primary/10 text-primary font-semibold text-sm">
				Effective: March 20, 2026
			</span>
		</div>
	</header>

	<article class="space-y-12 md:space-y-16">
		<section>
			<h2 class="font-headline text-2xl md:text-3xl font-bold mb-6 text-on-surface">1. The Purchase</h2>
			<div class="space-y-4 text-on-surface-variant text-base md:text-lg leading-relaxed">
				<p>Pulse is available as a one-time purchase of <strong>$2</strong> through the Apple App Store and Google Play Store. This purchase grants you a perpetual, non-transferable license to use the app on your personal devices.</p>
				<p>There are no subscriptions, no in-app purchases, and no hidden costs. What you pay is what you get — forever.</p>
			</div>
		</section>

		<section>
			<h2 class="font-headline text-2xl md:text-3xl font-bold mb-6 text-on-surface">2. What You Get</h2>
			<div class="space-y-4 text-on-surface-variant text-base md:text-lg leading-relaxed">
				<p>Your purchase includes access to all current and future features of Pulse. There are no "premium tiers" or feature gating. Every user gets the full experience.</p>
				<ul class="list-none space-y-3 mt-6">
					{#each ['Unlimited habits with custom emoji, color, and frequency', 'Full streak tracking with calendar heatmaps', 'Weekly and monthly statistics and insights', 'Year in Review and Month in Review', 'Data export in JSON format', 'Local push notifications for reminders'] as feature}
						<li class="flex items-start gap-3">
							<svg class="text-tertiary mt-1 w-5 h-5 shrink-0" fill="currentColor" viewBox="0 0 24 24"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/></svg>
							<span>{feature}</span>
						</li>
					{/each}
				</ul>
			</div>
		</section>

		<section>
			<h2 class="font-headline text-2xl md:text-3xl font-bold mb-6 text-on-surface">3. Your Data</h2>
			<div class="space-y-4 text-on-surface-variant text-base md:text-lg leading-relaxed">
				<p>All your data is stored locally on your device. We have no access to it. Please see our <a href="/privacy" class="text-primary font-semibold hover:underline">Privacy Policy</a> for full details.</p>
				<p>You are responsible for backing up your device. If you delete the app, all data is permanently removed.</p>
			</div>
		</section>

		<section>
			<h2 class="font-headline text-2xl md:text-3xl font-bold mb-6 text-on-surface">4. Refunds</h2>
			<div class="space-y-4 text-on-surface-variant text-base md:text-lg leading-relaxed">
				<p>Refunds are handled by the Apple App Store or Google Play Store according to their respective policies. We do not process payments directly.</p>
			</div>
		</section>

		<section>
			<h2 class="font-headline text-2xl md:text-3xl font-bold mb-6 text-on-surface">5. Updates</h2>
			<div class="space-y-4 text-on-surface-variant text-base md:text-lg leading-relaxed">
				<p>We may release updates to improve the app, fix bugs, or add new features. All updates are included in your one-time purchase at no additional cost.</p>
			</div>
		</section>

		<section>
			<h2 class="font-headline text-2xl md:text-3xl font-bold mb-6 text-on-surface">6. Acceptable Use</h2>
			<div class="space-y-4 text-on-surface-variant text-base md:text-lg leading-relaxed">
				<p>You may not reverse-engineer, decompile, or redistribute the app. The app is for personal, non-commercial use only.</p>
			</div>
		</section>

		<section>
			<h2 class="font-headline text-2xl md:text-3xl font-bold mb-6 text-on-surface">7. Limitation of Liability</h2>
			<div class="space-y-4 text-on-surface-variant text-base md:text-lg leading-relaxed">
				<p>Pulse is provided "as is" without warranty of any kind. We are not liable for any data loss resulting from device failure, app deletion, or any other circumstance.</p>
			</div>
		</section>

		<section>
			<h2 class="font-headline text-2xl md:text-3xl font-bold mb-6 text-on-surface">8. Changes to Terms</h2>
			<div class="space-y-4 text-on-surface-variant text-base md:text-lg leading-relaxed">
				<p>We may update these terms from time to time. Changes will be posted on this page with an updated effective date. Continued use of the app constitutes acceptance of the updated terms.</p>
			</div>
		</section>

		<section class="p-8 md:p-10 rounded-2xl bg-surface-container-low border-l-4 border-primary">
			<h2 class="font-headline text-xl md:text-2xl font-bold mb-4 text-on-surface">Questions?</h2>
			<p class="text-on-surface-variant mb-6">If you have questions about these terms, reach out anytime.</p>
			<a class="inline-flex items-center text-primary font-bold hover:underline" href="mailto:joud@pulse-habits.app">
				joud@pulse-habits.app →
			</a>
		</section>
	</article>
</main>

<footer class="w-full py-12 px-6 border-t border-outline-variant/20 bg-white" role="contentinfo">
	<div class="flex flex-col md:flex-row justify-between items-center gap-6 max-w-7xl mx-auto">
		<a href="/" class="text-lg font-bold text-on-surface font-headline">Pulse</a>
		<div class="flex flex-wrap justify-center gap-8 text-sm">
			<a class="text-on-surface-variant hover:text-primary transition-colors" href="/privacy">Privacy Policy</a>
			<a class="text-primary font-semibold" href="/terms">Terms of Service</a>
			<a class="text-on-surface-variant hover:text-primary transition-colors" href="mailto:joud@pulse-habits.app">Contact</a>
		</div>
		<p class="text-on-surface-variant/60 text-xs font-medium">&copy; 2026 Pulse Habit Tracker. Made with care by Joud Awad.</p>
	</div>
</footer>
