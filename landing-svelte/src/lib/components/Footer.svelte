<script lang="ts">
	import AppleIcon from './AppleIcon.svelte';
	import GooglePlayIcon from './GooglePlayIcon.svelte';
</script>

<footer class="bg-white w-full py-16 md:py-24 px-6 border-t border-indigo-50/50" role="contentinfo">
	<div class="max-w-7xl mx-auto">
		<div
			class="flex flex-col md:flex-row justify-between items-start gap-12 md:gap-16 mb-16 md:mb-20"
		>
			<div class="flex flex-col gap-6 max-w-sm">
				<div class="text-3xl font-black text-obsidian-dark font-headline tracking-tighter">
					Pulse
				</div>
				<p class="text-on-surface-variant font-body text-base leading-relaxed">
					A minimalist habit tracker designed for focus and privacy. One-time payment. No
					subscriptions. Build the life you want, one ritual at a time.
				</p>
				<div class="flex gap-4 mt-2">
					<a
						href="#"
						class="w-12 h-12 bg-surface-container-low border border-outline-variant/30 flex items-center justify-center rounded-xl hover:bg-primary/5 hover:text-primary transition-all"
						aria-label="Download on the App Store"
					>
						<AppleIcon size={22} />
					</a>
					<a
						href="#"
						class="w-12 h-12 bg-surface-container-low border border-outline-variant/30 flex items-center justify-center rounded-xl hover:bg-primary/5 hover:text-primary transition-all"
						aria-label="Get on Google Play"
					>
						<GooglePlayIcon size={22} />
					</a>
				</div>
			</div>
			<div class="grid grid-cols-2 sm:grid-cols-3 gap-12 md:gap-16">
				<div class="flex flex-col gap-5">
					<div
						class="font-headline font-extrabold text-obsidian-dark uppercase text-xs tracking-widest"
					>
						Product
					</div>
					<a
						class="text-on-surface-variant hover:text-primary transition-colors text-sm font-medium"
						href="/#features">Features</a
					>
					<a
						class="text-on-surface-variant hover:text-primary transition-colors text-sm font-medium"
						href="/#pricing">Pricing</a
					>
				</div>
				<div class="flex flex-col gap-5">
					<div
						class="font-headline font-extrabold text-obsidian-dark uppercase text-xs tracking-widest"
					>
						Legal
					</div>
					<a
						class="text-on-surface-variant hover:text-primary transition-colors text-sm font-medium"
						href="/privacy">Privacy Policy</a
					>
					<a
						class="text-on-surface-variant hover:text-primary transition-colors text-sm font-medium"
						href="/terms">Terms of Service</a
					>
				</div>
				<div class="flex flex-col gap-5">
					<div
						class="font-headline font-extrabold text-obsidian-dark uppercase text-xs tracking-widest"
					>
						Support
					</div>
					<a
						class="text-on-surface-variant hover:text-primary transition-colors text-sm font-medium"
						href="mailto:joud@pulse-habits.app">Contact</a
					>
				</div>
			</div>
		</div>
		<div
			class="flex flex-col md:flex-row justify-between items-center gap-6 pt-12 border-t border-indigo-50"
		>
			<p class="text-on-surface-variant/60 font-body text-xs font-medium">
				&copy; 2026 Pulse Habit Tracker. Made with care by Joud Awad.
			</p>
		</div>
	</div>
</footer>
