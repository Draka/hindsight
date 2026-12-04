---
name: Hindsight
description: "Your history already knows why you lose." An automatic trading journal for Solana wallets, set as a research note on your own trading.
colors:
  paper-ground: "#f4f3f6"
  paper: "#ffffff"
  sunken: "#efedf2"
  tint: "#efedf2"
  hairline: "#dedae4"
  rule: "#1b1722"
  ink: "#1b1722"
  ink-muted: "#5f5a69"
  house-plum: "#2d1a40"
  on-house: "#ffffff"
  on-house-muted: "#cdbfe0"
  action-violet: "#6b3fa0"
  on-action: "#ffffff"
  gain-blue: "#2563b8"
  loss-vermilion: "#c2410c"
  risk-ochre: "#8a5a00"
  risk-soft: "#fbf1dc"
  data-ink: "#3d3647"
  data-context: "#a7a2b0"
  grid: "#ebe8ef"
  axis: "#c9c4d1"
typography:
  display:
    fontFamily: "'Archivo Variable', ui-sans-serif, system-ui, sans-serif"
    fontSize: "4.25rem"
    fontWeight: 820
    lineHeight: 0.98
    letterSpacing: "-0.03em"
  finding:
    fontFamily: "'Archivo Variable', ui-sans-serif, system-ui, sans-serif"
    fontSize: "2.5rem"
    fontWeight: 780
    lineHeight: 1.08
    letterSpacing: "-0.022em"
  section:
    fontFamily: "'Archivo Variable', ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "-0.015em"
  exhibit-title:
    fontFamily: "'Archivo Variable', ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.1875rem"
    fontWeight: 700
    lineHeight: 1.3
    letterSpacing: "-0.01em"
  body:
    fontFamily: "'Archivo Variable', ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 400
    lineHeight: 1.45
    letterSpacing: "0em"
  lede:
    fontFamily: "'Archivo Variable', ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: "0em"
  table:
    fontFamily: "'Archivo Variable', ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.4
    letterSpacing: "0em"
  label-caps:
    fontFamily: "'Archivo Variable', ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 750
    lineHeight: 1.2
    letterSpacing: "0.06em"
  small:
    fontFamily: "'Archivo Variable', ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 400
    lineHeight: 1.4
    letterSpacing: "0em"
  mono:
    fontFamily: "'Fragment Mono', ui-monospace, monospace"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.4
    letterSpacing: "0em"
rounded:
  xs: "2px"
  sm: "4px"
  md: "6px"
  lg: "8px"
  pill: "999px"
spacing:
  "1": "4px"
  "2": "8px"
  "3": "12px"
  "4": "16px"
  "5": "20px"
  "6": "24px"
  "8": "32px"
  "10": "40px"
  "12": "48px"
  "14": "56px"
  "22": "88px"
components:
  button-primary:
    backgroundColor: "{colors.action-violet}"
    textColor: "{colors.on-action}"
    rounded: "{rounded.md}"
    padding: "0 16px"
    height: "38px"
  button-quiet:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: "0 16px"
    height: "38px"
  button-on-house:
    backgroundColor: "{colors.on-house}"
    textColor: "{colors.house-plum}"
    rounded: "{rounded.md}"
    padding: "0 12px"
    height: "32px"
  masthead:
    backgroundColor: "{colors.house-plum}"
    textColor: "{colors.on-house}"
    height: "56px"
  chip-risk:
    backgroundColor: "{colors.risk-soft}"
    textColor: "{colors.risk-ochre}"
    rounded: "{rounded.sm}"
    padding: "0 7px"
    height: "22px"
  filter-chip-active:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    rounded: "{rounded.pill}"
    padding: "0 12px"
    height: "30px"
  sample-stamp:
    backgroundColor: "{colors.risk-soft}"
    textColor: "{colors.risk-ochre}"
    rounded: "{rounded.sm}"
    padding: "2px 7px"
---

# Design System: Hindsight

Comps that show every rule below in use: `design/comps/` (open the HTML files directly; add `?dark` for the dark
theme). Shots: `design/shots/`. Product truth: `PRODUCT.md`. Direction contract:
`.impeccable/surfaces/design-comps-journal-html.md`. Sibling app (shared stack, **not** shared look):
`../real-value/`.

## Overview

**North star: the research note on your own wallet.** Sell-side analysts publish notes with numbered exhibits,
each titled with its conclusion, each closed by a source line. Hindsight writes that note about the trader. A
finding is never a mood or a score: it is a sentence with a dollar figure, an Exhibit that proves it, and a link to
the trades behind it. That structure answers the judges' question ("are the numbers correct and is the risk
visible?") and suits a cynical audience: the app doesn't flatter you, it shows its work.

What makes it ours and not the sibling's: Real Value is warm off-white, green and Hanken Grotesk, a consumer
utility. Hindsight is white paper with a single deep **plum** masthead, **ink rules**, **Archivo** across its
width axis, and **blue/vermilion** for gain/loss instead of green/red. What it refuses: the dark crypto dashboard
(neon, gradient blobs, glowing candles), the hero-metric template (big number + small label + stat row), and KPI
tile grids.

Modes per surface (from `PRODUCT.md`):

| Surface | Route (suggested) | Mode | What success looks like |
|---|---|---|---|
| Landing | `/` | Persuade | Pastes an address or connects within seconds; believes the payoff from the sample sheet |
| Journal | `/wallet/[address]` | Operate | Reads the key finding, opens its evidence, scans positions, checks reconciliation |
| Finding | `/wallet/[address]/finding/[id]` | Operate | Sees every trade behind one claim, including the ones against it |
| Share card | `/wallet/[address]/card.png` (1200×630) | Persuade (image) | Readable in an X timeline at 500px wide |

Key characteristics:

- One band of house colour (the masthead/cover). Everything else is paper, ink and data.
- The signature move is the **Exhibit**: 2px ink rule, run-in number, claim as title, figure, source line with
  CoinGecko credit and an evidence link.
- Numbers always carry their sign (`+$486`, `−$610`, true minus U+2212). Colour repeats the sign; it never carries
  it alone.
- Dense but calm: tables, hairlines, tabular figures. No cards inside cards, no icon tiles.

### Voice

Plain, second person, unflattering, specific. The analyst's deadpan, not a coach's pep talk.

- Lead with the claim and the money: "Tokens under 24 hours old cost you $840." Not "Insight: early entries".
- Every claim carries its count: "12 positions", "29 of 41 sells". Never "often", "most of the time".
- Report the median when one outlier skews the mean, and say so ("one runner pulls the average to +38 %").
- Show the counter-evidence ("Against this finding") on every finding page.
- Words we use: position, buy, sell, realized result, hold, pool, liquidity, exhibit, source, reconciliation.
  Words we avoid: insight, AI, alpha, degen, rekt, smart, journey, unlock, emojis, exclamation marks.
- Buttons name the action: "Build the journal", "See the 12 positions", "Share", "Show all 38", "Download CSV".
- Errors name the problem and the way out: "That isn't a Solana address. It should be 32–44 letters and numbers.
  Paste it again or open the sample journal."
- Spanish is a full translation in the same register (tú, not usted): "Tu historial ya sabe por qué pierdes."
  Number formatting follows the locale (`−$1.212` in `es` uses the locale's separators; keep the `$`).
- Every comp, sample and demo surface carries the **Sample data** stamp. Real wallets never do.

## Colors

Strategy: **Restrained with a committed house colour.** Neutrals carry a faint plum tint; the plum masthead owns
the top band; violet is spent only on things you can press; blue and vermilion are spent only on signed data.

Physical scene: a trader at a desk after a session, or in bed on a phone, under room light or none. Both themes
are first-class: light is the canonical "paper" look (and the share card's default), dark follows the system and
the toggle. Neither is derived automatically; each value below was chosen and checked.

### Tokens, light and dark

| Token (`--color-*`) | Role | Light | Dark |
|---|---|---|---|
| `background` | Page ground (rail, page behind sheets) | `#f4f3f6` | `#121016` |
| `surface` | Paper: the main column, tables, dialogs | `#ffffff` | `#1a1720` |
| `sunken` | Recessed wells: segmented-control track, inputs on ground | `#efedf2` | `#0e0c12` |
| `tint` | Raised wash: chart emphasis bands, meter tracks, row hover, token-mark fallback | `#efedf2` | `#25212c` |
| `border` | Hairlines between rows, control outlines | `#dedae4` | `#2e2a37` |
| `rule` | The 2px exhibit/section rule and table-head underline | `#1b1722` | `#ece9f1` |
| `text` | Ink | `#1b1722` | `#ece9f1` |
| `muted` | Secondary text, axis ticks, captions | `#5f5a69` | `#a39dae` |
| `house` | Masthead / landing cover band | `#2d1a40` | `#2a1a3e` |
| `on-house` | Text on the band | `#ffffff` | `#ffffff` |
| `on-house-muted` | Secondary text on the band | `#cdbfe0` | `#c4b5da` |
| `accent` | Pressable only: primary buttons, links, focus ring, selection | `#6b3fa0` | `#c4a8f0` |
| `on-accent` | Text on accent | `#ffffff` | `#1e1324` |
| `gain` | Positive signed values and their marks | `#2563b8` | `#5b9be6` |
| `loss` | Negative signed values and their marks | `#c2410c` | `#ea7a45` |
| `risk` | Risk chips, the sample stamp | `#8a5a00` | `#e0b050` |
| `risk-soft` | Risk chip / stamp fill | `#fbf1dc` | `#2b2312` |
| `data-ink` | Neutral data marks (median line, meters, 24 h tick) | `#3d3647` | `#cfc9d8` |
| `data-context` | De-emphasised context marks | `#a7a2b0` | `#5c5766` |
| `grid` | Chart gridlines (hairline, solid) | `#ebe8ef` | `#26222d` |
| `axis` | Chart baselines other than zero | `#c9c4d1` | `#423d4c` |

### Contrast (WCAG 2 ratio, computed with the dataviz skill's `contrast()`)

| Pair | Light | Dark |
|---|---|---|
| text on surface / background | 17.6 / 15.9 | 14.7 / 15.7 |
| muted on surface / background / tint | 6.7 / 6.0 / 5.7 | 6.7 / 7.2 / 6.0 |
| on-house on house | 15.8 | 16.0 |
| on-house-muted on house | 9.1 | 8.3 |
| accent on surface (links) | 7.4 | 8.6 |
| on-accent on accent (buttons) | 7.4 | 8.7 |
| gain on surface / background | 5.9 / 5.3 | 6.1 / 6.6 |
| loss on surface / background | 5.2 / 4.7 | 6.2 / 6.6 |
| risk on risk-soft | 5.3 | 7.8 |
| data-ink on surface | 11.6 | 11.0 |
| data-context on surface | 2.5 (marks only, see relief rule) | 2.5 |

Rules: `loss` text sits only on `surface` or `background` (on `tint` it drops to 4.45 in light). `data-context`
is never text and never the only carrier of a value. `house` in dark is close to the ground (1.2:1); that is fine
because the band is identified by its white contents, not its edge.

### Named rules

- **The one-band rule.** `house` appears once per screen: the masthead (app) or the cover (landing). Never as a
  card fill, a chart colour or a button.
- **The pressable-violet rule.** If it's violet, it does something when pressed. Selection highlight and focus ring
  are the only non-button uses.
- **The sign rule.** Colour follows the sign of the number, everywhere, never the judgement. A price that rose after
  your sell is `gain` blue even though it hurt you; the sentence says it hurt.
- **The no-green rule.** Green and red are not used for money. Green belongs to the sibling app; red/green fails
  for ~8 % of men.

### Gain / loss encoding (never colour alone)

| Channel | Gain | Loss |
|---|---|---|
| Sign (always) | `+$486`, `+22 %` | `−$610`, `−9 %` (U+2212, never a hyphen) |
| Position | right of / above the zero line | left of / below the zero line |
| Shape: outcome glyph in tables | filled square ■ | hollow square □ |
| Shape: dots in charts | filled circle | hollow circle with 2px loss stroke |
| Colour | `gain` blue | `loss` vermilion |
| Off-scale values | filled diamond at the gutter, value in the label | same, hollow |

Blue vs vermilion validated with `validate_palette.js --pairs all`: light CVD ΔE 24.0 (protan), normal 30.7;
dark CVD ΔE 22.5, normal 27.5; both ≥3:1 on their surfaces. Do **not** add `accent` violet to a chart: violet vs
gain blue fails (CVD ΔE 4.3 light, 2.7 dark).

### Implementation: the `@theme` block (paste into `src/app.css`)

```css
@import 'tailwindcss';
@import '@fontsource-variable/archivo/wdth.css'; /* weight 100–900 and width 62–125 % in one file */
@import '@fontsource/fragment-mono/400.css';

@custom-variant dark (&:where(.dark, .dark *));

/* Colours are named for their job. Components use bg-surface, text-muted, text-gain…; dark mode only swaps
   values here. No `dark:` utilities anywhere. house = the one plum band · accent = only things you can press ·
   gain/loss = the sign of a number, never a judgement · risk = risk chips and the sample stamp */
@theme {
	--font-sans: 'Archivo Variable', ui-sans-serif, system-ui, sans-serif;
	--font-mono: 'Fragment Mono', ui-monospace, monospace;

	--color-background: #f4f3f6;
	--color-surface: #ffffff;
	--color-sunken: #efedf2;
	--color-tint: #efedf2;
	--color-border: #dedae4;
	--color-rule: #1b1722;
	--color-text: #1b1722;
	--color-muted: #5f5a69;
	--color-house: #2d1a40;
	--color-on-house: #ffffff;
	--color-on-house-muted: #cdbfe0;
	--color-accent: #6b3fa0;
	--color-on-accent: #ffffff;
	--color-gain: #2563b8;
	--color-loss: #c2410c;
	--color-risk: #8a5a00;
	--color-risk-soft: #fbf1dc;
	--color-data-ink: #3d3647;
	--color-data-context: #a7a2b0;
	--color-grid: #ebe8ef;
	--color-axis: #c9c4d1;

	--text-display: 4.25rem;
	--text-display--line-height: 0.98;
	--text-display--letter-spacing: -0.03em;
	--text-finding: 2.5rem;
	--text-finding--line-height: 1.08;
	--text-finding--letter-spacing: -0.022em;
	--text-section: 1.5rem;
	--text-section--line-height: 1.2;
	--text-exhibit: 1.1875rem;
	--text-exhibit--line-height: 1.3;
	--text-lede: 1.0625rem;
	--text-lede--line-height: 1.5;
	--text-body: 0.9375rem;
	--text-body--line-height: 1.45;
	--text-table: 0.875rem;
	--text-meta: 0.8125rem;
	--text-meta--line-height: 1.4;
	--text-small: 0.75rem;

	--radius-xs: 2px;
	--radius-sm: 4px;
	--radius-md: 6px;
	--radius-lg: 8px;

	--shadow-pop: 0 10px 28px -6px rgb(27 23 34 / 0.18), 0 2px 6px rgb(27 23 34 / 0.08);
	--shadow-sheet: 0 24px 60px -24px rgb(27 23 34 / 0.35), 0 2px 8px rgb(27 23 34 / 0.06);

	--ease-out-expo: cubic-bezier(0.16, 1, 0.3, 1);
}

@layer base {
	:root {
		color-scheme: light;
		accent-color: var(--color-accent);
		scrollbar-color: var(--color-muted) transparent;
	}
	.dark {
		color-scheme: dark;
		--color-background: #121016;
		--color-surface: #1a1720;
		--color-sunken: #0e0c12;
		--color-tint: #25212c;
		--color-border: #2e2a37;
		--color-rule: #ece9f1;
		--color-text: #ece9f1;
		--color-muted: #a39dae;
		--color-house: #2a1a3e;
		--color-on-house: #ffffff;
		--color-on-house-muted: #c4b5da;
		--color-accent: #c4a8f0;
		--color-on-accent: #1e1324;
		--color-gain: #5b9be6;
		--color-loss: #ea7a45;
		--color-risk: #e0b050;
		--color-risk-soft: #2b2312;
		--color-data-ink: #cfc9d8;
		--color-data-context: #5c5766;
		--color-grid: #26222d;
		--color-axis: #423d4c;
		--shadow-pop: 0 12px 32px -6px rgb(0 0 0 / 0.6), 0 2px 6px rgb(0 0 0 / 0.4);
		--shadow-sheet: 0 24px 60px -20px rgb(0 0 0 / 0.7);
	}
	html, body {
		height: 100%;
		background: var(--color-background);
		color: var(--color-text);
		font-family: var(--font-sans);
		-webkit-font-smoothing: antialiased;
	}
	body { font-size: var(--text-body); line-height: 1.45; } /* never on html: 1rem stays 16px */
	::selection { background: color-mix(in oklab, var(--color-accent) 28%, transparent); }
	:focus-visible { outline: 2px solid var(--color-accent); outline-offset: 2px; }
	h1, h2, h3 { text-wrap: balance; }
	p { text-wrap: pretty; }
	a { text-underline-offset: 0.2em; text-decoration-thickness: 1px; }
}

@layer utilities {
	/* Exhibit numbers, table heads, the masthead wordmark: Archivo's condensed width, not another face */
	.label-caps { font-size: var(--text-small); font-weight: 750; font-stretch: 75%; letter-spacing: 0.06em; text-transform: uppercase; }
	.figures { font-variant-numeric: tabular-nums; } /* columns and axes only; never on standalone big numbers */
}
```

The comps (`design/comps/hindsight.css`) use the same values as plain CSS custom properties; when in doubt, the
comp is the reference for spacing and the table above is the reference for tokens.

## Typography

Fonts (self-hosted, OFL):

- **Archivo** — `npm i @fontsource-variable/archivo`, import `@fontsource-variable/archivo/wdth.css`. Family name
  **`'Archivo Variable'`**. Axes: `wght` 100–900, `wdth` 62–125 % (CSS `font-stretch`). One family does
  everything; the width axis is the second voice.
- **Fragment Mono** — `npm i @fontsource/fragment-mono`, import `@fontsource/fragment-mono/400.css`. Family name
  **`'Fragment Mono'`**. Only for wallet addresses, transaction signatures and trade codes (`#088`). Never for
  numbers in tables (Archivo's tabular figures do that) and never as decoration.

Why Archivo: a grotesque built for dense information with real tabular figures, and a width axis that gives the
research-note register (condensed caps for exhibit numbers and table heads) without a second display face. Not
on the overused list; distinct from the sibling's Hanken Grotesk + Geist Mono.

### Hierarchy (fixed rem, ratio ~1.2; no fluid type inside the app)

| Role | Size / line | Weight | Width | Use |
|---|---|---|---|---|
| display | 68px / 0.98, −0.03em | 820 | 82 % | Landing tagline only (44px under 960px) |
| finding | 40px / 1.08, −0.022em | 780 | 100 % | Key finding on the journal; 36px on finding page; 30/28px mobile |
| section | 24px / 1.2 | 700 | 100 % | "Positions", "Reconciliation" |
| exhibit | 19px / 1.3 | 700 | 100 % | Exhibit claim titles |
| lede | 17px / 1.5 | 400 | 100 % | Paragraph under a finding (max 64ch) |
| body | 15px / 1.45 | 400 | 100 % | UI text |
| table | 14px / 1.4 | 400 (650 for token, 700 for result) | 100 % | Table cells, tabular-nums |
| meta | 13px / 1.4 | 400–650 | 100 % | Meta lines (window, "Built …"), section sublines, rail labels, filter chips, chart value labels |
| label-caps | 12px / 1.2, +0.06em, uppercase | 750 | 75 % | Exhibit numbers, rail headings, table heads (11.5px) |
| small | 12px / 1.4 | 400 | 100 % | Source lines, captions, axis ticks (11.5px) |
| mono | 14–15px | 400 | — | Addresses, codes |

Rules: tracking never below −0.03em. Standalone figures (realized result, the finding's `$840`) use proportional
figures; tables and axes use `tabular-nums`. No kicker above a heading: the exhibit number is a run-in **inside**
the heading. The masthead wordmark is "HINDSIGHT" in Archivo 800, `font-stretch: 72%`, uppercase, 21px.

## Layout

The house frame (`svelte.md`): a `grid h-dvh` that never overflows; inner panels scroll.

- **App frame** (journal, finding): `grid-rows-[56px_minmax(0,1fr)]`. Row 1 masthead. Row 2
  `grid-cols-[300px_minmax(0,1fr)]`: the **key-data rail** (`bg-background`, its own scroll) and the **paper**
  (`bg-surface`, `border-l border-border`, its own scroll, padding 28px 48px 40px). The comps scroll the document
  with a sticky masthead and a sticky rail for screenshot convenience; the build uses the scroll panels.
- **Under 960px**: one column. Masthead 52px (wordmark, theme, wallet icon). The rail becomes a 2-column key-data
  block at the top of the scroll; the findings index and share button move into the paper (after the exhibits).
  Paper padding 20px 16px. Use `grid-cols-[minmax(0,1fr)]` everywhere.
- **Exhibits**: 2 columns ≥ 961px (`gap: 44px 48px`), 1 column below. Exhibit heights differ; do not equalise.
- **Landing**: a full-bleed plum cover (content max 1200px, 32px side padding), copy column max 760px, left
  aligned. The sample sheet (max 1200px) overlaps the cover's bottom edge by 120px (40px on mobile).
- **Share card**: fixed 1200×630, rows `76px 490px 64px`, columns `1.12fr 1fr`, 56px side padding.
- Spacing scale 4/8/12/16/20/24/32/40/48/56/88. More space above a section rule (56px) than below it (12px).
- URL owns state: `/wallet/[address]?window=90&filter=lost&sort=result`, finding `…/finding/[id]`, modals
  `?modal=connect`, `?modal=share`. Filters and sort are links with `data-sveltekit-replacestate`.

## Elevation & Depth

Flat paper. Depth comes from the ground/paper step and the ink rules, not shadows.

- `shadow-pop`: popovers, tooltips, the connect/share `<dialog>`.
- `shadow-sheet`: only the landing's sample sheet lying on the cover.
- Masthead: no shadow; it is a solid band.
- Never a border and a wide shadow on the same element.

## Shapes

- Radii: 2px (chart data-ends on thin columns), 4px (chips, bar data-ends, stamps), 6px (buttons, inputs, segmented
  controls, dialogs), 8px (landing sheet), pill (filter chips only).
- Rules are square: the 2px exhibit rule and the 1px hairlines run edge to edge of their column.
- Token marks are circles (24px) holding the token image; the initials fallback is 11px.

## Components

Generic UI in `src/lib/ui/`, journal pieces in `src/lib/journal/`, charts in `src/lib/charts/` (plain Svelte +
SVG/HTML, no chart library). Every chart is drawn from data in a `.js` module that can be tested in node.

### Masthead (`ui/Masthead.svelte`)
`bg-house text-on-house`, 56px. Left: wordmark (link to `/`) + "Trade journal" in `on-house-muted` (hidden < 960px).
Right: "Check another wallet" (ghost link, `on-house-muted`, opens `?modal=wallet`), EN/ES segmented (current =
white pill with house text), theme icon button, **Connect wallet** (white button, house text; connected state =
short address in mono + disconnect icon, same as the sibling's `ConnectButton`). Wallet connect reuses Real Value's
Wallet Standard code (`src/lib/connect/`), modal at `?modal=connect`.

### Key-data rail (`journal/KeyData.svelte`)
Wallet (mono, copy, Solscan) · window dates with a 30 d / 90 d segmented control · a `<dl>` opened by a 2px rule:
Realized result (24px, 750, signed, gain/loss colour), Positions (`13 won · 25 lost`), Trades (`71 buys · 41
sells`), Median hold, Reconciliation (link: "$25 from CoinGecko", or "Matches CoinGecko" when |diff| < $1).
Then **Findings** index: one link per exhibit with its number (label-caps), its title, and an **evidence-weight
bar** (4px, `data-ink` on `border`) proportional to the number of trades behind it, with the count. Current
finding: paper fill + hairline ring. Then "Share the key finding".

### Key finding (`journal/Finding.svelte`)
The strongest finding by dollar impact, as a sentence: `finding` type, the money in `loss`/`gain`, then a lede
paragraph with the counts in 650 ink, then **See the N positions** (primary) and **Share** (quiet). Never a hero
number with a label under it.

### Exhibit (`journal/Exhibit.svelte`) — the signature component
```
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ 2px rule (color-rule)
EXHIBIT 1  You lost $840 on tokens under 24 hours old      ← h2: run-in number (label-caps, muted) + claim
Result by token age at your first buy                       ← what is plotted (small, muted)
[figure]
──────────────────────────────────────────────────── hairline
Source: CoinGecko onchain trades and pool data · 38 positions        See 12 positions →
```
Props: `number`, `claim`, `subtitle`, `source`, `evidenceHref`, `evidenceCount`, figure slot. The source line is
where CoinGecko attribution lives for that figure. The claim must contain the number; the evidence link must
contain the count. A finding with too little evidence (fewer than 5 trades, or a split that isn't significant) is
not rendered as an exhibit; it goes to a quiet "Not enough trades to say" list.

### Signed amount (`ui/Signed.svelte`)
Formats `+$1,140` / `−$40` / `+22 %` (thin space before % in `en`, locale rules in `es`), colour from sign,
optional outcome glyph (■ filled gain, □ hollow loss) before it. Zero is `$0` in ink, no sign.

### Positions table (`journal/PositionsTable.svelte`)
Filter row above (links): All · Won · Lost · Under 24 h old · Still open, each with its count; active = ink pill
with paper text. Sort label at right. Columns (fixed; filters change rows, never columns): Token (mark, symbol,
`Nov 24 → Nov 28`), Held, Buys / sells, Cost, Proceeds, **Result** (glyph + signed), 7 d after sell, At first buy
(context chips), Solscan icon link. Row click opens the position's trades (`?position=<mint>` drawer or finding
page). Show 20 rows, then "Show all N". **Mobile row**: token + result on line 1, "Held 4 d 2 h · cost $840 · 7 d
after: +412 %" on line 2, chips on line 3.

### Context chips (`ui/Chip.svelte`)
Neutral chip: `Pool 6 d`, `Liq $410K`, `0.2 % of pool`. **Risk chip** (alert-triangle icon + label, `risk` on
`risk-soft`) when: pool younger than 24 h, liquidity under $25K, or buy larger than 1 % of pool liquidity
(thresholds live in one module so the copy and the chip agree; tune with the data agent).

### Reconciliation (`journal/Reconciliation.svelte`)
Two-column block under a section rule: a 3-row table (Hindsight realized, CoinGecko wallet PnL, Difference with
%), and the explanation paragraph listing each cause with its dollar amount. Always shown, also when the numbers
match ("Matches CoinGecko to the cent"). Unexplained remainder is stated as such: "$3 we can't explain yet".

### Finding page (`/wallet/[address]/finding/[id]`)
Rail: wallet, window, **How we measured it**, **Against this finding** (counter-evidence table), other findings.
Paper: back link, run-in exhibit number + claim (`finding` 36px), lede with counts, then the sub-exhibits (2a, 2b…)
and the evidence table with "Show all", "Download CSV".

### Buttons, inputs, controls
Primary (`bg-accent text-on-accent`, 38px, 6px radius, 650), quiet (paper, hairline, ink), on-house (white),
icon button (34px, hover wash `currentColor` 12 %), segmented control (sunken track, paper pill), filter chip
(pill, 30px). Landing entry: one white field (6px padding) holding the search icon, the input (16px, no zoom on
iOS) and the primary button; stacks on mobile. Validation inline under the field, in ink with an alert icon.
All interactive elements: hover, `:focus-visible` (2px accent ring, 2px offset), active, disabled (40 % opacity,
no pointer), loading (label stays, spinner replaces the trailing icon).

### Sample stamp (`ui/SampleStamp.svelte`)
`SAMPLE DATA` label-caps on `risk-soft`. Required on the landing sheet, the example wallet's journal and every
demo/screenshot. Never on a real wallet.

### Share card (`/wallet/[address]/card.png`, rendered server-side)
Plum band (wordmark + "Trade journal · last 90 days", "Exhibit N · Key finding"), the claim at 66px / 820 / 86 %
width, a one-line fact, the exhibit's figure at 1.4× scale, footer: short address (mono), window, "Data: CoinGecko
onchain", tagline. Light theme by default (reads best in X's both themes); dark variant available. Uses Satori or
`@vercel/og`-style rendering with the same tokens; embed the Archivo static instance at 400/700/800 if the renderer
can't read variable fonts.

### Attribution (`ui/Attribution.svelte`)
Footer of every data page: "Trades, prices, pools and PnL by **CoinGecko** onchain data. Transactions on
**Solscan**." plus "Read-only. Hindsight never signs or moves anything." Each exhibit's source line also names
CoinGecko.

### States
- **Loading** (first build, can take seconds across 3–4 thirty-day windows): masthead + rail skeleton with real
  labels, and in the paper a progress line in words, "Reading trades: Sep 4 – Oct 3 ✓ · Oct 4 – Nov 2 …", then the
  key finding appears first and exhibits fill in. No spinner in the middle of the page.
- **Refetch** (window change): keep the previous render at 50 % opacity, no skeleton flash.
- **Empty**: no swaps in the window: "No trades in the last 90 days for this wallet. Hindsight reads swaps on
  Solana DEXes; transfers and staking don't count." with two actions: "Check another wallet" and "Open the sample
  journal".
- **Too few trades**: under 10 closed positions, show positions and reconciliation but replace exhibits with "Not
  enough closed positions to find a pattern yet (N of 10)."
- **Partial data**: tokens with no CoinGecko price show "Unpriced" in muted and are excluded from totals, counted
  in the reconciliation paragraph.
- **Error**: invalid address (inline on the entry), rate-limited ("CoinGecko is busy. Try again in a minute; your
  journal is half built and will resume."), unknown failure with a retry link.
- **Untrusted names**: token names/symbols are rendered as text only, truncated with ellipsis at 14 characters,
  with a filter for offensive strings (same list as Real Value's test wallet).

### Charts (dataviz rules applied)

Shared spec: one axis per chart, solid hairline grid (`grid`), zero line in `text` 1px, marks thin (bars 20px, ≤24px,
4px rounded data-end, square at the zero line), 2px lines with round joins, dots ≥ 9px with a 2px `surface` ring,
2px gaps between touching columns. Labels and values wear text tokens, never the series colour. Every chart has a
hover/focus tooltip (value first, then label) with a hit area ≥ 24px, an `aria-label` summary, and a table twin
(the evidence table under or behind the "See N" link). Texture fill (45°/135° lines) only under `forced-colors` or
print.

| Exhibit | Form | Encoding | Notes |
|---|---|---|---|
| Result by token age (and any bucketed split) | Diverging horizontal bars from $0 | Sign → side + gain/loss colour; value at the bar tip (outside) | Buckets: < 1 h, 1–24 h, 1–7 d, 7–30 d, > 30 d. The claimed rows sit on a `tint` band with the claim's total |
| After-sell change (summary) | Beeswarm strip on −75 % … +150 % with an overflow gutter | Filled blue = higher, hollow vermilion = lower; diamonds beyond +150 % | Median line in `data-ink` labelled; zero line labelled 0 |
| Profit concentration | Sorted columns, every position, gains up / losses down | Sign + colour; annotations "+$2,270 top 3", "−$3,482 the other 35" | 38 columns fit at 320px with 2px gaps; past ~80 positions, bin the tail |
| Win rate after win / loss | Meter list | `data-ink` fill on `tint` track, % and "8 of 17" right | Not gain/loss coloured: it's a ratio, not money |
| Median path after sell | Line + interquartile band | `data-ink` 2px line, 12 % `data-ink` wash band; end labels | Ordinal steps (sell, 1 h, 6 h, 24 h, 3 d, 7 d), say so in the source line |
| Every sell, 24 h and 7 d later | Table with an inline lane per row on a shared axis | 24 h = `data-ink` tick; 7 d = dot (filled/hollow); line from 0 to 7 d in 55 % sign colour | The axis labels sit in the column header; on mobile the lane spans the row's second line |

Do not use: candlesticks, pies/donuts, dual axes, gradients in marks, sparkline decorations, violet in data.

### Motion
Operate surfaces: 150–250 ms, `--ease-out-expo`, state only. Specifically: filter changes crossfade the table body
(150 ms), exhibit figures draw once on first load (bars grow from zero 400 ms, dots fade in 250 ms with no
stagger), the evidence-weight bars don't animate, tooltips appear without delay and fade out 100 ms. The one
authored moment: when the key finding appears after the build finishes, the sentence fades up 8px over 300 ms
and its dollar figure counts from $0 to its value over 600 ms. `prefers-reduced-motion`: all of it off, values
appear in place.

## Do's and Don'ts

### Do:
- **Do** put the number and the count in every claim, and link to the trades behind it.
- **Do** open every exhibit and section with the 2px ink rule, and close every exhibit with a source line naming
  CoinGecko.
- **Do** sign every money and percent value, with U+2212 for minus.
- **Do** keep the plum to one band and the violet to pressable things.
- **Do** show the reconciliation on every journal, including when it matches.
- **Do** show counter-evidence on every finding page.
- **Do** label sample data with the stamp, every time.

### Don't:
- **Don't** use green and red for money, or colour as the only sign of gain/loss.
- **Don't** build KPI tile rows, hero metrics, cards inside cards, or icon tiles.
- **Don't** use neon, glows, gradient blobs, glass, or a dark-by-default "crypto" look.
- **Don't** put a kicker/eyebrow above a heading; the exhibit number runs in.
- **Don't** use monospace for numbers or as decoration; Fragment Mono is for addresses and codes only.
- **Don't** use `dark:` utilities; swap tokens under `.dark`.
- **Don't** claim a pattern from fewer than 5 trades, or report a mean that one outlier carries without saying so.
- **Don't** render token names as HTML.
