<script>
	import { Moon, Sun } from '@lucide/svelte';
	import { onMount } from 'svelte';
	import { m } from '#lib/paraglide/messages.js';
	import { readTheme, theme, toggleTheme } from '#lib/theme.svelte.js';
	import IconButton from './IconButton.svelte';

	onMount(readTheme);
</script>

<IconButton label={theme.dark ? m.theme_to_light() : m.theme_to_dark()} onclick={toggleTheme} class="text-on-house-muted hover:text-on-house">
	{#if theme.dark}<Sun size={18} />{:else}<Moon size={18} />{/if}
</IconButton>
