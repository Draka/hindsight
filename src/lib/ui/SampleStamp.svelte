<script>
	// The label every sample surface carries. Real wallets never do.
	let { label, title = undefined } = $props();
</script>

<span {title} class="inline-flex items-center rounded-sm border border-risk/35 bg-risk-soft px-[7px] py-0.5 text-[11px] font-[650] tracking-[0.04em] whitespace-nowrap text-risk uppercase [font-stretch:78%]">{label}</span>
