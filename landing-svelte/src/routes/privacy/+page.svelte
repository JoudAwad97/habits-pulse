<script lang="ts">
	import Nav from '$lib/components/Nav.svelte';
</script>

<svelte:head>
	<title>Privacy Policy — Pulse Habit Tracker</title>
	<meta name="description" content="Pulse Privacy Policy. We collect zero data. All your habits, streaks, and progress stay on your device." />
</svelte:head>

<Nav currentPage="privacy" />

<main class="pt-32 pb-20 px-6 max-w-4xl mx-auto">
	<header class="mb-16 md:mb-20">
		<h1 class="font-headline text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tighter text-on-surface mb-6">
			Privacy Policy
		</h1>
		<p class="text-on-surface-variant text-lg md:text-xl leading-relaxed max-w-2xl">
			At Pulse, we believe your data belongs to you. Our app is built on the principle of absolute digital privacy.
		</p>
		<div class="mt-8">
			<span class="inline-flex items-center px-4 py-1.5 rounded-full bg-tertiary-container/10 text-tertiary font-semibold text-sm">
				<svg class="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 24 24"><path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm-2 16l-4-4 1.41-1.41L10 14.17l6.59-6.59L18 9l-8 8z"/></svg>
				Last updated: March 20, 2026
			</span>
		</div>
	</header>

	<!-- Highlights -->
	<section class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16 md:mb-20" aria-label="Privacy highlights">
		<div class="md:col-span-2 p-8 rounded-xl bg-surface-container-low">
			<svg class="text-primary w-10 h-10 mb-4" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/></svg>
			<h2 class="font-headline text-xl md:text-2xl font-bold mb-2">No Data Collection</h2>
			<p class="text-on-surface-variant leading-relaxed">We do not have servers to store your habits, streaks, or personal details. What you track is invisible to us.</p>
		</div>
		<div class="p-8 rounded-xl bg-primary-container text-white">
			<svg class="w-10 h-10 mb-4" fill="currentColor" viewBox="0 0 24 24"><path d="M4 6h18V4H4c-1.1 0-2 .9-2 2v11H0v3h14v-3H4V6zm19 2h-6c-.55 0-1 .45-1 1v10c0 .55.45 1 1 1h6c.55 0 1-.45 1-1V9c0-.55-.45-1-1-1zm-1 9h-4v-7h4v7z"/></svg>
			<h2 class="font-headline text-xl md:text-2xl font-bold mb-2">Local-First</h2>
			<p class="opacity-90 leading-relaxed">All data stays on your device, encrypted and private.</p>
		</div>
		<div class="p-8 rounded-xl bg-surface-container-highest">
			<svg class="text-on-surface w-10 h-10 mb-4" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 3c1.66 0 3 1.34 3 3s-1.34 3-3 3-3-1.34-3-3 1.34-3 3-3zm0 14.2c-2.5 0-4.71-1.28-6-3.22.03-1.99 4-3.08 6-3.08 1.99 0 5.97 1.09 6 3.08-1.29 1.94-3.5 3.22-6 3.22z"/></svg>
			<h2 class="font-headline text-xl md:text-2xl font-bold mb-2">No Account Required</h2>
			<p class="text-on-surface-variant leading-relaxed">Start tracking immediately. No email, no password, no profile.</p>
		</div>
		<div class="md:col-span-2 p-8 rounded-xl bg-surface-container-low">
			<svg class="text-tertiary w-10 h-10 mb-4" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z"/></svg>
			<h2 class="font-headline text-xl md:text-2xl font-bold mb-2">Zero Tracking</h2>
			<p class="text-on-surface-variant leading-relaxed">Pulse contains no third-party analytics, no advertising IDs, and no hidden telemetry.</p>
		</div>
	</section>

	<!-- Content -->
	<article class="space-y-12 md:space-y-16">
		<section>
			<h2 class="font-headline text-2xl md:text-3xl font-bold mb-6 text-on-surface">1. Our Philosophy</h2>
			<div class="space-y-4 text-on-surface-variant text-base md:text-lg leading-relaxed">
				<p>Pulse was built as a private space for personal growth that remains entirely disconnected from the surveillance economy. We believe that the ritual of habit tracking is deeply personal and should not be a commodity for data brokers.</p>
				<p>Our architecture is intentionally limited: the app functions as a self-contained vault on your smartphone. We have no backend, no cloud sync, and no way to access your records.</p>
			</div>
		</section>

		<section>
			<h2 class="font-headline text-2xl md:text-3xl font-bold mb-6 text-on-surface">2. Data Storage</h2>
			<div class="space-y-4 text-on-surface-variant text-base md:text-lg leading-relaxed">
				<p>Your habit logs, notes, and progress metrics are stored using standard on-device storage (SQLite).</p>
				<ul class="list-none space-y-4 mt-6">
					{#each [
						{ title: 'Encryption', desc: 'Data is protected by your device\'s native hardware encryption.' },
						{ title: 'Backups', desc: 'Any backups created are part of your system-level OS backups (iCloud/Google Drive) and are subject to your agreement with those providers.' },
						{ title: 'Deletion', desc: 'Deleting the app removes all associated data instantly. We cannot recover it for you. You can also reset all data from Settings.' }
					] as item}
						<li class="flex items-start gap-3">
							<svg class="text-primary mt-1 w-5 h-5 shrink-0" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/></svg>
							<span><strong>{item.title}:</strong> {item.desc}</span>
						</li>
					{/each}
				</ul>
			</div>
		</section>

		<section>
			<h2 class="font-headline text-2xl md:text-3xl font-bold mb-6 text-on-surface">3. Analytics & Tracking</h2>
			<p class="text-on-surface-variant text-base md:text-lg leading-relaxed">Pulse does <strong>not</strong> use any analytics SDKs, tracking pixels, or third-party data collection tools. We do not track your usage patterns, screen views, or any behavioral data. There are no ads and no social features.</p>
		</section>

		<section>
			<h2 class="font-headline text-2xl md:text-3xl font-bold mb-6 text-on-surface">4. Permissions</h2>
			<div class="space-y-4 text-on-surface-variant text-base md:text-lg leading-relaxed">
				<p>Pulse may request specific permissions to enhance your experience. Each is optional:</p>
				<div class="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-8">
					<div class="p-6 rounded-xl bg-surface-container">
						<svg class="text-primary w-6 h-6 mb-2" fill="currentColor" viewBox="0 0 24 24"><path d="M12 22c1.1 0 2-.9 2-2h-4c0 1.1.89 2 2 2zm6-6v-5c0-3.07-1.64-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v.68C7.63 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2z"/></svg>
						<h3 class="font-bold text-on-surface mb-2">Notifications</h3>
						<p class="text-sm text-on-surface-variant">Used solely for habit reminders scheduled locally on your device.</p>
					</div>
					<div class="p-6 rounded-xl bg-surface-container">
						<svg class="text-primary w-6 h-6 mb-2" fill="currentColor" viewBox="0 0 24 24"><path d="M22 16V4c0-1.1-.9-2-2-2H8c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2zm-11-4l2.03 2.71L16 11l4 5H8l3-4zM2 6v14c0 1.1.9 2 2 2h14v-2H4V6H2z"/></svg>
						<h3 class="font-bold text-on-surface mb-2">Media Library</h3>
						<p class="text-sm text-on-surface-variant">Optional access to save milestone share cards to your photo library.</p>
					</div>
				</div>
			</div>
		</section>

		<section>
			<h2 class="font-headline text-2xl md:text-3xl font-bold mb-6 text-on-surface">5. Data Export & Deletion</h2>
			<p class="text-on-surface-variant text-base md:text-lg leading-relaxed">You can export all your data to a JSON file at any time from the Settings screen. You can also reset all data from Settings, which permanently deletes all habits, completions, and preferences from the device.</p>
		</section>

		<section>
			<h2 class="font-headline text-2xl md:text-3xl font-bold mb-6 text-on-surface">6. Children's Privacy</h2>
			<p class="text-on-surface-variant text-base md:text-lg leading-relaxed">Pulse does not knowingly collect data from children under 13. Since the App collects no data from any user, this is inherently satisfied.</p>
		</section>

		<section>
			<h2 class="font-headline text-2xl md:text-3xl font-bold mb-6 text-on-surface">7. Changes to This Policy</h2>
			<p class="text-on-surface-variant text-base md:text-lg leading-relaxed">We may update this privacy policy from time to time. Any changes will be reflected on this page with an updated date.</p>
		</section>

		<section class="p-8 md:p-10 rounded-2xl bg-surface-container-low border-l-4 border-primary">
			<h2 class="font-headline text-xl md:text-2xl font-bold mb-4 text-on-surface">Questions?</h2>
			<p class="text-on-surface-variant mb-6">Because we don't collect data, we can't tell you what we have on you (it's nothing!). However, if you have questions about our privacy practices, feel free to reach out.</p>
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
			<a class="text-primary font-semibold" href="/privacy">Privacy Policy</a>
			<a class="text-on-surface-variant hover:text-primary transition-colors" href="/terms">Terms of Service</a>
			<a class="text-on-surface-variant hover:text-primary transition-colors" href="mailto:joud@pulse-habits.app">Contact</a>
		</div>
		<p class="text-on-surface-variant/60 text-xs font-medium">&copy; 2026 Pulse Habit Tracker. Made with care by Joud Awad.</p>
	</div>
</footer>
