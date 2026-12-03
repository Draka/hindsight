# Product

<!-- impeccable:product-schema 1 -->

> Written from the design brief without a live interview (the design agent ran unattended). Facts marked
> *(inferred)* come from the brief or the sibling app, not from a confirmed answer; change them freely.

## Platform

web

## Stack

SvelteKit 3 + Svelte 5 runes, Tailwind 4 (`@theme` in `src/app.css`), Paraglide (English first, Spanish second),
`@lucide/svelte` icons, JS + JSDoc. Same house rules as the sibling app `../real-value/` and
`/Volumes/Extra1G/www/tutoriales-para-ia/svelte.md`: a `grid h-dvh` frame, URL-driven state and modals
(`?modal=…`), semantic color tokens switched under `.dark` with no `dark:` utilities. Dev port 5630.

## Users

Memecoin and long-tail traders on Solana who trade often, mostly through bots and DEX front-ends, and keep no
journal. They are sharp, numerate and a bit cynical: they have seen every "AI trading assistant" and distrust
anything that flatters them or hides its math. They check the app on desktop after a session and on the phone
in between (from an X post or a Telegram link) *(inferred)*.

Second audience: the hackathon judges (CoinGecko × Solana "Long Tail", Trading & Financial Markets). Their
question is "are the numbers correct and is the risk visible?". They will paste a wallet, check one trade
against Solscan, and compare the total against CoinGecko's own PnL.

## Product Purpose

Hindsight is an automatic trading journal for a Solana wallet. Paste an address or connect a wallet and get the
last 90 days rebuilt from CoinGecko onchain data:

1. **Positions per token**, rebuilt from buys and sells: cost, proceeds, realized result, hold time, and a
   Solscan link for every transaction.
2. **Context of each buy**: the token's / pool's age at the time, pool liquidity, and the buy's size relative to
   the pool.
3. **What happened after each sell**: the price 24 h and 7 d later ("you sold, then it went up 40 %").
4. **Patterns with exact numbers** ("You lose on tokens under 24 h old: 12 trades, −$840"), each one drillable
   down to the trades that prove it.
5. **Reconciliation**: our total next to CoinGecko's own PnL figure, with any difference explained.
6. **A share card** (1200×630, for X) carrying the journal's headline finding.

Success: a trader reads one finding, recognises themself in it, opens the evidence, and either changes a habit or
shares the card. A judge checks any number and it holds.

Tagline: *"Your history already knows why you lose."*

## Positioning

PnL trackers show a number; Hindsight shows **why**, and every "why" is a claim with its evidence attached. A
pattern is never shown without its trade count, its dollar total and the list of trades behind it. The
reconciliation against CoinGecko's own PnL is on the page, not hidden, so the product earns trust by showing
where it could be wrong.

## Operating Context

- Entry: a pasted address, a connected wallet (same Wallet Standard flow as Real Value), or an example wallet.
- Window: last 90 days by default. CoinGecko's wallet trades endpoint is read in ≤30-day windows.
- Data: CoinGecko / GeckoTerminal onchain endpoints (wallet trades, wallet PnL, pool and token info, OHLCV for
  the after-sell prices). Every transaction links to Solscan.
- Users arrive from X and Telegram links; the share card goes back out to X.

## Capabilities and Constraints

- Read-only: Hindsight never signs or moves anything. Connecting a wallet only reads its address.
- English UI, Spanish second (auto-detected).
- CoinGecko attribution wherever its data is shown.
- Light and dark themes.
- Token names and symbols are untrusted and sometimes offensive; they must be rendered as text, never HTML, and the
  app needs a way to hide junk names *(inferred from the sibling app's test wallet)*.
- Undecided: whether unrealized (still-held) positions count in the headline; how fees and SOL-denominated trades
  are valued (data contract owned by `docs/DATA.md`, being written separately).

## Brand Commitments

- Name: Hindsight. Tagline: "Your history already knows why you lose."
- Must not look like a clone of Real Value (same team, different product and category) nor like a generic dark
  crypto dashboard: no neon, no gradient blobs, no hero-metric template.

## Evidence on Hand

None yet. There are no real users, testimonials or benchmarks. All numbers in comps are **sample data** and must be
labelled as such. Real wallets for testing are listed in `../real-value/CLAUDE.md`.

## Product Principles

1. **Every claim carries its evidence.** No finding without a count, a dollar figure and a path to the trades.
2. **Show the math, show the gap.** Reconciliation and unknowns are visible, never buried.
3. **Plain, unflattering voice.** Say what the data says, including "you got lucky". No hype, no emojis, no
   motivational tone.
4. **Gains and losses are told apart by sign and shape first, color second.**
5. **Fast to the first finding.** The headline pattern is readable before the full table loads.

## Accessibility & Inclusion

WCAG 2.2 AA text contrast in both themes. Gain/loss never relies on red/green alone (sign, glyph, position).
Reduced-motion respected. Keyboard-reachable drill-downs. Charts have a table twin.
