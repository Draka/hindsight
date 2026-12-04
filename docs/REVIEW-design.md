⚠️ DEGRADED: single-context (delegated read-only run). Assessment A (design review) and Assessment B (detector) ran in one context, A first. No snapshot persisted. Questions skipped: delegated run.

# Hindsight: independent design review

Reviewed 2026-12-03, 17:35 to 17:50 local, against the dev server on :5630. Nothing under `src/` was edited.
**The source was changing during the review.** `src/lib/charts/AfterStrip.svelte` was saved at 17:32 and `NoPattern.svelte`, `Reconciliation.svelte` and `messages/en.json` at 17:28. Every screenshot was taken after those saves, at 17:35 or later.

Wallets: `6AA1…13no` = "loser", the sample wallet. `3TrZ…mGeg` = "stress", the no-pattern wallet. `28TR…Wgmm` = "mixed".
Screenshots are in `tests/screenshots/review/`. The ones named `crop-F*` are close-ups for the findings below.

## The judges' two questions

**Are the numbers correct?** The arithmetic holds. 452 − 841 = −389, and the reconciliation parts sum to their total on all three wallets. The numbers fail in how they are shown:
- the signature after-sell chart hides half its data;
- three exhibit titles describe a different measure from the one their chart plots;
- the landing sheet shows different figures for the same wallet over the same dates;
- the rail, the table and the reconciliation count things differently.

A judge who checks a title against its chart, or the landing against the journal, finds a mismatch in under a minute.

**Is the risk visible?** Row by row, yes: the ochre risk chips, the reconciliation and the data notes are good. At the summary level, no. On the sample wallet the headline and the share card lead with "3 positions made 80 % of your gains" for a wallet that lost $389.

---

## Scores

### Critique: journal and pattern page (Nielsen, 0–4)

| # | Heuristic | Score | Key issue → findings that earn the next point |
|---|---|---|---|
| 1 | Visibility of system status | 3 | Progress in words and a stale overlay at 50 % are good. In the error state the rail stays stuck as a skeleton. → F16 |
| 2 | Match system / real world | 3 | Plain, deadpan voice. The claims mix the 24 h and 7 d horizons. → F2 |
| 3 | User control and freedom | 3 | State lives in the URL, there is a back link and Esc closes modals. On mobile, sort and "Check another wallet" are missing. → F14 |
| 4 | Consistency and standards | 2 | Titles and figures measure different things, three different position counts appear, the landing and journal figures differ, and the card headline differs from the page. → F2, F3, F6, F12 |
| 5 | Error prevention (misreading) | 2 | Claims built on 2 of 9 positions look exactly like strong ones, and overflowing data is hidden. → F1, F5 |
| 6 | Recognition rather than recall | 3 | Exhibit numbers in the rail and evidence links work. Chart values sit behind `title` attributes only. → F10 |
| 7 | Flexibility and efficiency | 3 | URL filters, CSV export, 30 d / 90 d windows. |
| 8 | Aesthetic and minimalist design | 3 | Research-note direction held, dark mode is strong. H1 and Exhibit 1 repeat each other, and the rail is long. → F22 |
| 9 | Error recovery | 3 | Errors are clear and offer retry and home. The invalid-address page has no input field. → F16 |
| 10 | Help and documentation | 3 | "How we measured it", Data notes and the reconciliation prose are good. Nothing explains why a weak claim was shown. → F5 |
| **Total** | | **28/40** | **Good** |

**Design specificity:** authored, not generic. The numbered exhibits, ink rules, source lines, blue/vermilion sign encoding and plum band are particular to this product and match the comps. The failures are in data and copy, not in the look.

**Cognitive load:** moderate (2 of 8 checklist items fail).
- *Single focus* fails: the headline and the "why you lose" story pull in different directions (F4).
- *Working memory* fails: denominators of 88, 74, 68, 61, 57, 62 and 66 change between adjacent elements (F2, F6).
- The positions filter row offers 6 chips plus 3 sorts, 9 choices at one decision point. That is acceptable here because the chips are labelled with their counts.

**Emotional journey:**
- Peak: the reconciliation ("the parts add up to $92.37").
- Valley: Exhibit 2, where the legend says 61 fell and the eye counts about 25.
- End: the share card leaves out the loss.

**Personas:**
- **Judge / cynical trader** (from PRODUCT.md): pastes the sample wallet, sees $453 where the landing promised $363, opens a position to check it on Solscan and finds no amount or USD value to compare (F3, F7).
- **Sam (screen reader):** hears "Exhibit 13 positions made 80 %…", cannot reach any chart value by keyboard, and finds no `main` landmark (F10, F11).
- **Casey (390 px):** cannot sort, cannot check another wallet from the masthead, and sees per-sell lanes without numbers (F14).

### Audit: home and journal (0–4)

| # | Dimension | Score | Key finding |
|---|---|---|---|
| 1 | Accessibility | 3 | Real `<dialog>`, skip link, table captions, reduced motion handled in `app.css`, focus ring. Missing `main` on the journal, exhibit headings read as "Exhibit 13…", tooltips are `title` only. |
| 2 | Performance | 3 | Cold builds take 10.9 s (stress) and 27 s (mixed). Each journal streams twice, at about 580 KB. Fonts are self-hosted. Acceptable given the honest progress screen. |
| 3 | Theming | 3 | Full token system and a well-chosen dark theme. The plum house band is reused in the wallet modal. 56 font sizes are off the DESIGN.md ramp (13 px appears 34 times). |
| 4 | Responsive | 3 | No page-level horizontal overflow at 390 (`scrollWidth` = viewport). The "+150 %" tick is clipped, sort is hidden, and the lanes lose their numbers. |
| 5 | Implementation integrity | 3 | Coherent system. Two recurring defects: Svelte trims whitespace at `{#if}` edges (F9), and count strings are not pluralized (F8). |
| **Total** | | **15/20** | **Good** |

### Detector output (`impeccable detect --json`)

- **Source** (`src/routes`, `src/lib`, exit 2): 58 findings.
  - 56 × `design-system-font-size` (advisory). Off-ramp values: 13px ×34, 16px ×5, 11px ×4, 30px ×4, 25px ×2, and one each of 44, 27, 34, 28, 36, 22 and 21 px. Top files: `routes/+page.svelte` (14), `journal/KeyData.svelte` (8), `pattern/[id]/+page.svelte` (5).
  - 2 × `design-system-font` (warning) in `lib/server/card.js:147,160`. Both are **false positives**: DESIGN.md asks for static Archivo and Fragment Mono in the card renderer.
- **URLs** (`/`, the sample journal, `/pattern/sells_early`, each at 1440×900 and 390×844, exit 0): 0 findings. This is not a clean result. The journal renders on the client after an NDJSON stream, so the detector may have scanned the skeleton, and the detector does not judge layout or data.
- No overlay was injected and no live server was started.

### Palette check (dataviz `validate_palette.js`)

The gain/loss pair passes every check in both themes:
- light: protan CVD ΔE 24.0, normal-vision ΔE 30.7;
- dark: protan CVD ΔE 22.5, normal-vision ΔE 27.5;
- contrast ≥ 3:1 on both surfaces.

The colour is fine. The chart problems below are about form and data.

---

## Findings

### P0: blocking (the "numbers correct?" answer is "no" in the first viewport)

**F1 · P0 · Exhibit 2 / 2a hides half the sells (known issue 1, changed but not fixed)**
- **Where:** journal Exhibit 2 and pattern `/pattern/sells_early` Exhibit 2a. Code: `src/lib/charts/AfterStrip.svelte` and `src/lib/view/charts.js` (`STRIP_MIN = -0.75`, `beeswarm`).
- **What:**
  - The 17:32 edit replaced the tower of circles with a single "overflow" diamond. On the sample wallet, 36 of the 74 7-day values are below −75 %. They are now drawn as one hollow diamond at `left: 0`, painted *under* the dots (it comes earlier in the DOM), so a circle covers it completely.
  - Its count label ("Beyond −75 %: 36") gets `display: none` whenever the median sits in the left 30 %, which it does here (median −75 %).
  - The result: the legend says "fell: 61", about 25 hollow circles are visible, and nothing shows the missing 36.
  - At 390 the 25-odd values between −75 % and −50 % still stack into a column 13 dots tall at the left edge.
  - The median line lands exactly on the axis edge.
  - Screenshots: `crop-F1-strip-hidden-overflow.png`, `crop-F1-strip-left-edge-zoom.png`, `crop-F1-strip-390.png`.
  - DOM check: 37 dots, a diamond titled "Beyond −75 %: 36", and a label with `display: none`.
- **Why it matters:** this is the exhibit about selling, the trader's core habit, and it sits in the first viewport. The chart shows roughly half as many drops as the text claims. A judge comparing the legend with the dots concludes the chart is wrong.
- **Fix:**
  - A price change cannot go below −100 %, so set `STRIP_MIN = -1`. Low-side overflow then becomes impossible and the 36 values plot where they belong.
  - Keep the overflow diamond only for the high side, and draw it after the dots.
  - Move the median label above the plot band and remove the `display: none` rule, so it can never hide a count.
  - If the left edge is still dense after rescaling, cap the swarm height and switch to a dot-per-k or histogram strip with "n per dot" stated in the legend.

**F2 · P0 · Exhibit titles describe a different measure from the one their charts plot**
- **Where:** `src/lib/phrase.js` (`say`), `src/lib/journal/ExhibitFigure.svelte`. Journal Exhibits 2, 3 and 4. Mixed wallet Exhibits 4 and 5. Screenshot: `crop-F2-claim-vs-figure.png`.
- **What:**
  - **Exhibit 2** title: "a *day* later the price was lower after **68 of 88** sells". The chart is "Price **7 days** after each sell" and shows 61 fell, 13 rose (74 sells). Neither 68 nor 88 appears in the figure.
  - **Exhibit 3** title: a *win-rate* claim ("21 % of large positions won, against 0 % of small ones"). The chart plots *realized dollars*, and all three size buckets are losses.
  - **Exhibit 4** title: "Positions held under 5 minutes won **8 %**". The emphasized (tinted) row is "< 5 m" at **+$43**, the only positive bucket besides "> 24 h". The highlight visually argues the opposite of the title.
  - The pattern page has the same split: the 2a lede uses 24 h, the 2a chart uses 7 d.
- **Why it matters:** "Every claim carries its evidence" is the product's first principle. Here the evidence beside a claim measures something else, and a judge reads that as a wrong number.
- **Fix:**
  - Make the figure plot the claim's own measure and horizon. Exhibit 2: either plot 24 h (68 of 88) or state the claim at 7 d ("61 of 74 sells were lower a week later").
  - Exhibits 3 and 4 (win-rate claims): plot win-rate meters ("8 % · 1 of 14") and move the dollar bars to the pattern page. Alternatively, rewrite the title as a dollar claim that matches the bars.
  - Only tint the bucket the title names.
  - Add a unit test asserting that every number in the title appears in that exhibit's figure data.

### P1: major

**F3 · P1 · The landing sample and the sample journal disagree for the same wallet and dates**
- **Where:** `/` sample sheet (`src/lib/sample.js`, frozen on Dec 2) compared with `/wallet/6AA1…` (live). Screenshots: `home-1440-light.png`, `loser-1440-light.png`.
- **What:** both say "Sep 4 – Dec 3, 2026", but:

  | Figure | Landing | Journal |
  |---|---|---|
  | Pool-age finding | "$363 on 21 of 53 positions" | "$453 on 25 of 57" |
  | Hindsight realized | −$299.10 | −$389.16 |
  | CoinGecko PnL | −$206.73 | −$296.78 |
  | Headline | pool age | concentration |

  The stamp says "frozen figures", but nothing tells the reader the journal is newer.
- **Why it matters:** "open the sample journal" is the first click of every demo. The first thing the judge sees is two different numbers for one claim.
- **Fix:**
  - Serve the sample journal from the same frozen fixture: `/wallet/<SAMPLE>` reads `tests/fixtures/loser`, built at `SAMPLE.to`.
  - Or regenerate `SAMPLE` from the cached journal in a pre-build step.
  - At minimum, give the sheet its own end date ("built Dec 2") and the link "Open today's journal for this wallet (figures have moved)".

**F4 · P1 · The headline tells the wrong story for a demo**
- **Where:** `src/lib/journal/patterns.js` (`pickHeadline`, ranked by `strength`), `src/lib/journal/Finding.svelte`.
- **What:**
  - On the sample wallet, which lost $389, the H1 and the share card say "3 positions made 80 % of your gains."
  - The losing habit, "Buying into pools 1 to 24 hours old cost you $453", is Exhibit 5, below the fold, even though the landing sheet sold it as the payoff.
  - DESIGN.md says "The strongest finding by **dollar impact**". The engine ranks by a normalized strength score instead.
- **Why it matters:** the tagline is "why you lose", and the story has 3 minutes. Landing promise → journal headline → card should be one sentence. Today they are three different ones.
- **Fix:**
  - Rank the headline by the absolute dollar amount of the claimed group, losses first among ties. Keep `HEADLINE_MIN_STRENGTH` as a gate only.
  - Order the exhibits by the same rank.
  - On a losing wallet, put the net result in the headline lede ("Overall −$389 on 57 positions").

**F5 · P1 · Weak splits are rendered as confident exhibits**
- **Where:** `src/lib/journal/constants.js` (`MIN_BUCKET_N = 3`, `MIN_STREAK_GROUP = 4`) and `patterns.js`. Every pattern that clears these minimums becomes an exhibit; strength gates only the headline. Screenshot: `crop-F5-weak-streak.png`.
- **What:**
  - Sample wallet: "Your win rate drops after a loss: 17 % against 22 % after a win". That is 2 of 9 against 7 of 42, a difference of under one position.
  - Mixed wallet: "You do better after a loss: 32 % against 14 %". That is 1 of 7.
  - Sample wallet: "0 % of small ones".
  - The pattern rail admits the point ("Positions in the smaller group: 9"), but the exhibit looks identical to a strong one.
  - DESIGN.md: "fewer than 5 trades, **or a split that isn't significant**, is not rendered as an exhibit; it goes to a quiet 'Not enough trades to say' list."
- **Why it matters:** cynical traders and judges will do the division. One overclaim discredits the exhibits that are well supported.
- **Fix:**
  - Raise the bucket and group minimums to 5.
  - Require a simple separation test before a split becomes an exhibit, such as non-overlapping Wilson 80 % intervals or a two-proportion z ≥ 1.3.
  - Send failing splits to the existing "weak signal" list, with raw counts ("2 of 9 vs 7 of 42").
  - In titles, prefer counts to percentages when n < 20.

**F6 · P1 · Counts disagree between the rail, the table, the links and the reconciliation**
- **Where:** `src/lib/journal/KeyData.svelte`, `PositionsTable.svelte`, `Reconciliation.svelte`, `phrase.js` (`seeLabel`). Screenshots: `crop-F6-rail-counts.png`, `crop-F6-recon-15-vs-11of14.png`.
- **What:**
  - The rail says "Positions **57**" with "9 won · 43 lost · 5 flat · 5 still open" beneath it, which sums to 62. The table says "All **66**".
  - Mixed wallet: "Positions 29" next to "26 still open".
  - Exhibit 5 (pool age) claims 25 positions, but its link says "See the **57** positions". The same link text appears on Exhibits 1, 3, 4 and 5.
  - Stress wallet: "Token by token: **15** that do not match" sits directly above "**11 of 14** tokens match". The 15 is 3 mismatched plus 12 that exist only in CoinGecko.
- **Why it matters:** reconciliation is the product's trust feature. Two counts for one thing undo it.
- **Fix:**
  - Rail: "Closed positions 57 · 9 won · 43 lost · 5 flat", then a separate row "Open 5 · Not counted 4 · Total 66".
  - Evidence links carry the claimed subset ("See the 25 positions").
  - Reconciliation summary: "3 differ · 12 only in CoinGecko's history".

**F7 · P1 · A position cannot be checked against Solscan**
- **Where:** `src/lib/journal/PositionDialog.svelte` (`?modal=position`). Screenshot: `crop-F7-position-dialog.png`.
- **What:** each leg shows only a side, a time and a tx hash. There is no token amount, no USD value and no price, so a judge on Solscan has nothing to compare. The subtitle also reads "**1 buys and 1 sells**" (see F8).
- **Why it matters:** PRODUCT.md: "They will paste a wallet, check one trade against Solscan." This dialog is where that check happens.
- **Fix:**
  - Give each leg a row: side, token amount, USD value, unit price, tx link. The data is already in the journal's legs.
  - Add a footer that sums the legs to Cost, Proceeds and Result.

### P2: minor

**F8 · P2 · Pluralization (known issue 3): partly fixed**
- **Fixed:** the reconciliation reason lines now use `_one` / `_other` ("$93.58 on 1 token", `messages/en.json:466-471`).
- **Still unpluralized:**

  | Message key | Rendered example | Plural risk |
  |---|---|---|
  | `position_text` | "1 buys and 1 sells", in every 1/1 position dialog | yes |
  | `kd_trades_detail` | "{buys} buys" | yes |
  | `kd_not_counted` | "1 rows not counted" | yes |
  | `nopat_text_too_few_partial` | "1 more rows" | yes |
  | `recon_not_included` | "1 positions still open" | yes |
  | `names_hidden_note` | "{n} token names" | yes |
  | `lanes_no_price` | "{n} more sells" | yes |
  | `meter_detail`, `hold_row`, `size_row`, `age_band_total`, `bars_row_aria` | "{n} positions" | yes |
  | `show_all` | "Show all {n}" | no |
  | `es` `note_count` | "(1 afectados)", visible on the sample wallet | yes (Spanish) |

- **"On 0 tokens":** not reproduced on the three wallets. The code path is still live: `Reconciliation.svelte:44` passes `x.tokens` to `pl()` for a reason row with 0 tokens and |usd| ≥ $1, because `recon.js` folds only amounts under $1.
- **Fix:**
  - Add `_one` / `_other` for every message with a count, plus `_zero` where 0 can occur.
  - Change `recon.js` so that a reason with 0 tokens folds into the rounding line, or its text drops the token count.
  - Add a test that renders each count message with n = 0, 1 and 2.

**F9 · P2 · Missing space before "·" and "(" (same root cause as known issue 2)**
- **Known issue 2 is fixed:** "still exact. 9 more rows" renders correctly in EN, ES and at 390, through `{' '}` in `NoPattern.svelte`.
- **Same bug elsewhere:** Svelte drops the leading space inside `{#if}…{/if}`, in four places:
  - "43 lost**·** 5 flat**·** 5 still open" (`KeyData.svelte:67`);
  - "90 days**·** Built Dec 3" (`wallet/[address]/+page.svelte:53`);
  - "$92.37**·** 31 %" (`Reconciliation.svelte:32`, screenshot `crop-F9-recon-middot.png`);
  - "…older than May 2026.**(1 affected)**" (`Notes.svelte:14`).
- **Fix:** write `{' · '}` and `{' '}(` explicitly. Add a test that fails on `/\S·/` and `/\.\(/` in rendered text.

**F10 · P2 · Chart values can only be read by mouse hover**
- **Where:** all of `src/lib/charts/*` and `SellLanes.svelte`.
- **What:** the journal page carries 148 `title` attributes, and they are the only way to read a dot's or column's value. They are unreachable by keyboard or touch and are not announced. Only Exhibit 2c has a table twin.
- **Why it matters:** DESIGN.md requires "hover/focus tooltip … hit area ≥ 24px … and a table twin". PRODUCT.md says "Charts have a table twin."
- **Fix:**
  - Add one shared tooltip component (focusable marks, or a roving focus over each chart's data list) that puts the value first.
  - Add a "Show as table" `<details>` under each exhibit, built from the same rows.

**F11 · P2 · Heading and landmark semantics**
- **What:**
  - The exhibit `<h2>` accessible names concatenate the number and the title: "Exhibit 1" + "3 positions made…" is read as "**Exhibit 13 positions made 80 %**". ES has the same problem: "EXHIBIT 13 posiciones…".
  - The journal has no `<main>`: the page's `div#main` is the skip-link target.
  - "Findings" (`<h2>`) comes before the `<h1>` in DOM order.
- **Where:** `Exhibit.svelte`, `wallet/[address]/+layout.svelte`.
- **Fix:**
  - Insert a visually hidden ": " after the run-in number, or give the heading an `aria-label` of "Exhibit 1: …".
  - Make the scroller `<main id="main">`.
  - Turn the rail heading into an `<h2>` that follows the H1 in reading order, or give it `aria-labelledby` on the `nav`.

**F12 · P2 · Empty and no-pattern states state facts they don't have**
- **Where:** `KeyData.svelte`, `Reconciliation.svelte`, `src/lib/server/card.js`. Screenshots: `crop-F12-empty-matches.png`, `stress-1440-light.png`, `card-stress.png`.
- **What:**
  - A wallet with no swaps (`/wallet/So111…112`) shows "Realized result **$0**" and "Reconciliation: **Matches CoinGecko**", though nothing was compared.
  - The stress wallet shows "$0" in large type with 0 closed positions.
  - Its share card says "No strong pattern in this wallet", while the page says "Not enough closed positions to find a pattern yet".
- **Fix:**
  - Show "–" and "No closed positions" when `positionsClosed === 0`.
  - Show reconciliation as "Nothing to compare" when there are no rows.
  - Have the card use the same `headlineState` text as the page.

**F13 · P2 · The share card hides the risk**
- **Where:** `/wallet/<addr>/card.png` (`src/lib/server/card.js`). Screenshot: `card-loser.png`.
- **What:** the card for a −$389 wallet reads "3 positions made 80 % of your gains." Its columns chart has no "+$452 top 3" or "−$841 the other 54" labels and no $0 tick, so the losses look like decoration.
- **Why it matters:** this artifact leaves the app. "Is the risk visible?" has to hold on X too.
- **Fix:**
  - Add the realized result and position count to the fact line ("Net −$389 over 57 positions").
  - Carry the two bracket labels and the zero tick from the journal chart.
  - With F4 fixed, the card leads with the losing habit anyway.

**F14 · P2 · Mobile (390) loses functions, not just layout**
- **Where:** `PositionsTable.svelte:42` (`max-[960px]:hidden` on sort), `Masthead.svelte`, `SellLanes.svelte`, `wallet/[address]/+layout.svelte`. Screenshots: `loser-390-light.png`, `pat-sells-390-light.png`.
- **What:**
  - There is no sort control.
  - The masthead has no "Check another wallet".
  - The findings index and "Share the key finding" are missing, although DESIGN.md says they "move into the paper after the exhibits".
  - Exhibit 2c rows show only the tx, the token and the lane. Sold, received, result, 24 h and 7 d values are all dropped (confirmed in `innerText`).
  - The rail pushes the pattern claim to y ≈ 430 px.
  - Mobile rows read "Held **Open** · cost $461", and partial rows read "cost **$0**" where desktop shows "–".
- **Fix:**
  - Put a compact sort `<select>` in the filter row.
  - Add a search icon in the masthead that opens `?modal=wallet`.
  - Render the findings index and the share button after the exhibits below 960 px.
  - Give each 2c row a second line with "24 h +8.6 % · 7 d +197 % · result −$3".
  - On pattern pages, collapse the rail into a `<details>` under the claim.
  - Show "Open since Nov 13" and "cost –".

**F15 · P2 · Exhibit 2c says "Sorted by the 7-day change" but isn't**
- **Where:** `SellLanes.svelte` and the view sort.
- **What:** rows with no 7-day value ("–") are interleaved among +197 %, +132 % and +64 %; JOB sits third with "7 D –". Screenshot: `pat-sells-1440-light.png`.
- **Fix:** sort rows without a 7-day value to the end under a divider ("14 sells with no 7-day price yet"), or say "by 7-day change, else 24 h".

**F16 · P2 · Error and invalid states are half-finished**
- **Where:** `wallet/[address]/+page.svelte`, `KeyData.svelte`, `routes/+error.svelte`. Screenshots: `error-1440-light.png` (journal API blocked), `invalid-1440-light.png`.
- **What:**
  - When loading fails, the paper says "CoinGecko did not answer", but the rail keeps its loading skeleton and "…" placeholders indefinitely.
  - The message blames CoinGecko even when our own fetch failed. The client maps any non-429 failure to `upstream`.
  - The invalid-address page names the problem but offers only "Home" and the sample. The address field isn't there, so the user cannot fix the address in place.
- **Fix:**
  - Put the rail in an explicit error state (wallet address and window only).
  - Use "We couldn't build this journal" unless the server says a 429 or 5xx came from CoinGecko.
  - Embed `AddressForm` on the invalid page, prefilled with the bad value and its error shown inline.

### P3: polish

**F17 · P3 · Chart and table edge details**
- At 390, the "+150 %" tick overflows the strip to x = 393 and is clipped. Right-align the last tick.
- The Held column wraps "10 h 54 / m". Use `white-space: nowrap` and a minimum width.
- The sample wallet's first table screen shows "7 D AFTER SELL –" in every row, because the default sort puts the freshest sells first. Consider making result the default sort.

**F18 · P3 · Spanish run-ins are untranslated**
- Spanish uses "EXHIBIT 1" and "Exh. 1". Use "Gráfico 1" / "Gráf. 1", or "Anexo 1" for the research-note register.
- "(13 más alto, 61 más bajo de 74)" reads awkwardly. Use "13 más altos y 61 más bajos, de 74".
- Screenshot: `loser-1440-light-es.png`.

**F19 · P3 · The wallet modal reuses the plum band**
- `?modal=wallet` wraps the field in `house`, breaking the one-band rule. Screenshot: `modal-wallet-1440-light.png`.
- Use the paper field on `sunken`.

**F20 · P3 · The position dialog reuses the gain/loss glyphs for buy/sell**
- Buy is drawn as ■ and sell as □, the same filled/hollow squares that mean gain/loss elsewhere.
- Use ↓ / ↑ or the words alone.

**F21 · P3 · Positions subtitle overpromises**
- It says "Every row opens its transactions on Solscan". A row actually opens the dialog, and the icon opens the token page, not the transactions.
- Use "Open a row for its trades; each links to Solscan."

**F22 · P3 · Redundant headline and long rail**
- The H1 and the Exhibit 1 title are the same sentence.
- The rail's findings index repeats every full claim, so it runs to about 1,000 px.
- Follow the comp: Exhibit 1 states the figure ("Result per position, best to worst"), and the rail uses short labels ("You sell well", "Win rate after a loss").

**F23 · P3 · The type ramp drifts from DESIGN.md**
- 56 detector advisories, mostly 13 px. That size is used consistently, so it is a de facto step.
- Add `13px` (meta and source lines) and `30px` (mobile finding) to the DESIGN.md ramp as tokens, and replace the stray 11 / 21 / 22 / 25 / 27 / 28 / 34 / 36 px values.

---

## What is working

- **The reconciliation block** is the best thing in the app. It shows three figures, then gives the reasons, each with a dollar amount, and then states that the parts add up. It appears even when the figures match.
- **Gain/loss encoding is CVD-safe and redundant.** Sign, side, filled vs hollow glyph and colour all carry it, and both themes pass validation. Dark mode was designed, not inverted.
- **Per-row risk chips** (pool age, current liquidity, share of hourly volume) make the risk of each buy visible at a glance, with neutral wording ("Liquidity now …").

## Run notes

- **Target:** journal and pattern page (critique); home and journal (audit).
- **Ignore list:** none (`.impeccable/critique/` does not exist).
- **Assessment independence:** single context. This was a delegated run, so A was completed before the detector output was read.
- **CLI detector:** ran on source (58 findings) and on 6 URL × viewport pairs (0 findings).
- **Browser:** headless Chrome through `tests/cdp.mjs`. No overlay was injected and no live server was started, so there was nothing to clean up.
- **Temp files:** `/tmp/hsrev/`, outside the repo.
- **Snapshot:** not persisted (delegated run).

## Resolution

Status of every finding after the fix pass. New screenshots: `tests/screenshots/fix/` (four wallets at 1440 and 390, light and dark, pattern pages, dialog, cards, home).

- **F1 · fixed.** Axis floor −100 %, so nothing overflows low; the high-side diamond is drawn on top with an always-printed count; dots stay inside the plot; when a pile would tower, each dot stands for several sells and the legend says so.
- **F2 · fixed.** Each figure plots the title's measure and horizon (`figure.js`); a test checks every number of every title (en and es, all fixtures) against its figure's data.
- **F3 · fixed.** The landing sheet and the sample journal read the same frozen journal; same headline, figure and reconciliation.
- **F4 · fixed.** Headline ranked by dollar impact; a losing wallet leads with a loss claim ("Your other 50 positions lost $752; your best 3 made $452"), followed by the wallet's net result.
- **F5 · fixed.** Wilson 95 % separation plus strength bar, minimum 5 per group; weak splits are listed as "Weak signal" with their counts, never as exhibits.
- **F6 · fixed.** One count per thing: d7 over the evidence, "See the N positions" counts the rows it opens, rail rows split closed / open / not counted, reconciliation counts match.
- **F7 · fixed.** Every swap row shows side, token amount, USD value, implied price and the Solscan link, with sums and the split note.
- **F8 · fixed.** `_one`/`_other` pairs for every count in en and es, `pl()` everywhere; a test lists any count message without a plural form.
- **F9 · fixed.** `{' · '}` / `{' '}` at every `{#if}` edge; a test scans all templates for a bare space at a block edge.
- **F10 · fixed.** Bars and meters print their values; the strip and the columns have a "Show the numbers" table twin; the lanes print their numbers on phones.
- **F11 · fixed.** Hidden colon after the run-in, a `main` landmark, labelled findings nav and rail sections.
- **F12 · fixed.** "–" and "No closed positions", "Nothing to compare" in the reconciliation, the card uses the page's no-pattern title.
- **F13 · fixed.** The card adds the net result line, both bracket labels and the $0 tick.
- **F14 · fixed.** Sort on its own line on phones, a search icon in the masthead, share button after the exhibits, a numbers line under each lane, "Open since Nov 13 · cost –"; on finding pages the rail figures stay on the journal page and "How we measured it · Against this finding" folds under the claim. The findings index is not repeated on phones: the exhibits it indexes are right there.
- **F15 · fixed.** Sorted by 7-day change; sells without a 7-day price follow under a divider, sorted by 24 h.
- **F16 · fixed.** The rail stops loading on error; error copy depends on what failed (ours, CoinGecko 429/5xx, rate limit, busy); the invalid-address page has the field, prefilled, with its error.
- **F17 · fixed.** Last tick right-aligned, Held does not wrap, result is the default sort.
- **F18 · fixed.** "Anexo 1" / "An. 1"; the Spanish count phrasing was rewritten.
- **F19 · fixed.** The wallet modal uses the paper field on `sunken`.
- **F20 · fixed.** The dialog uses the words Buy / Sell, no squares.
- **F21 · fixed.** "Open a row for its trades; each links to Solscan."
- **F22 · fixed.** Exhibit 1 names its figure under the headline instead of repeating it; the rail uses short pattern names.
- **F23 · changed.** `meta` (13px) added to the ramp and stray 12/12.5/13/14/15px values snapped to tokens; the detector went from 58 to 20 findings (18 advisory). Left: the documented 11/11.5px heads, the 21px wordmark and the 28–34px mobile and sheet headings.
