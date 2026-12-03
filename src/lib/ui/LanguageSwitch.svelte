<script>
	import { m } from '#lib/paraglide/messages.js';
	import { getLocale, locales, setLocale } from '#lib/paraglide/runtime.js';

	// English / Spanish. The choice is saved in a cookie and the page reloads in the new language.
	const current = getLocale();
</script>

<div role="group" aria-label={m.language()} class="inline-flex gap-0.5 rounded-[5px] bg-[color-mix(in_oklab,var(--color-on-house)_10%,transparent)] p-0.5">
	{#each locales as locale (locale)}
		<button
			type="button"
			aria-pressed={locale === current}
			onclick={() => setLocale(locale)}
			class="rounded-[3px] px-2 py-0.5 text-[12px] font-[650] uppercase {locale === current ? 'bg-on-house text-house' : 'text-on-house-muted hover:text-on-house'}"
		>{locale}</button>
	{/each}
</div>
