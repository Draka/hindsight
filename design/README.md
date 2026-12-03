# Hindsight design foundation

Read in this order: `../PRODUCT.md` (who and why), `../DESIGN.md` (tokens, components, charts, voice, the
`@theme` block to paste), then the comps. Everything with numbers in `comps/` is **sample data** and says so.

- `comps/home.html`, `comps/journal.html`, `comps/pattern.html`, `comps/share-card.html`: static HTML + one shared
  stylesheet `comps/hindsight.css` and self-hosted fonts in `comps/fonts/`. Open them straight from disk; add
  `?dark` to the URL for the dark theme. The pattern comp is the "You sell early" finding (Exhibit 2).
- `shots/`: every comp at 1440 and 390 wide (390 shots are 2× pixels), light and dark, full page; `*-fold.png` are
  1440×900 first viewports; the share card at its real 1200×630 in both themes (a fixed-size image has no 390
  layout; X shows it scaled).
- `../.impeccable/surfaces/design-comps-journal-html.md`: the direction contract for the surfaces.

## Decisions

1. **The research note on your own wallet.** Each finding is a numbered *Exhibit* whose title is the claim, whose
   figure is the proof and whose source line credits CoinGecko and links to the trades. That one component
   answers "are the numbers correct?" (every claim has a count, a source and evidence) and gives the product a
   point of view without decoration.
2. **One plum band, white paper, ink rules.** Plum (`#2d1a40`) is the house colour and appears once per screen.
   This keeps Hindsight apart from Real Value (warm off-white, green) and from the neon-on-black crypto default.
3. **Blue and vermilion for money, never green and red.** Every amount is signed (U+2212 minus), sits on its side
   of a zero line, and in tables and charts repeats its sign as shape (filled = up, hollow = down). Colour follows
   the sign, not the judgement. Validated for colour blindness with the dataviz validator (ΔE ≥ 22 in both themes).
4. **Archivo, one family, two widths.** Normal width for sentences, condensed caps for exhibit numbers and table
   heads; tabular figures in columns. Fragment Mono only for addresses and trade codes.
5. **No hero metric.** The journal opens with the key finding as a sentence ("Tokens under 24 hours old cost you
   $840") chosen by dollar impact; the totals live in the key-data rail.
6. **Risk is visible at the buy.** Pool age, liquidity and buy size relative to the pool are chips on every
   position; past a threshold they turn into ochre risk chips with an icon.
7. **Medians and counter-evidence.** The finding page reports the median when an outlier carries the mean, and
   always lists the trades that go against the claim.
8. **Reconciliation is a section, not a footnote.** Our total vs CoinGecko's PnL, the gap, and each cause with
   its dollar amount, on every journal.

Process notes: the direction came from impeccable's concept roll (seed `c2ac8ee83168182d`, assigned candidate 6
of 7: the sell-side research note). The run was unattended, so the decision page was not served and no one
picked between alternates; the strongest unchosen candidate was a **chess game-review** world (move annotations
like `?!`/`??` on trades, an evaluation graph), worth a look if this direction is rejected. No finish-reviewer
subagent was available, so the final review was an in-thread pass over the shots. `PRODUCT.md` facts marked
*(inferred)* were not confirmed by the user.

## The 3 riskiest UX questions for the builder

1. **Which finding becomes the headline, and what if none qualifies?** The journal is built around one sentence
   with a dollar figure. Ranking by dollar impact needs a rule that compares realized losses (Exhibit 1) with
   hypothetical upside (Exhibit 2), and a minimum-evidence gate (DESIGN.md says ≥ 5 trades). Decide the ranking
   and the fallback ("Not enough closed positions to find a pattern yet") with the data engine before building
   the page, or the hero will lie on thin wallets.
2. **Can the first finding appear before 90 days have loaded?** Wallet trades come in ≤ 30-day windows, plus
   OHLCV calls for every sell's 24 h / 7 d price. If the page waits for everything it will feel broken. The design
   assumes a progressive build (positions and reconciliation first, exhibits as their data lands, the key finding
   last with its one animated reveal). Check rate limits and decide what's cached server-side.
3. **Does "you sold, then it went up" read as advice or as an accusation, and is the colour rule clear?** The
   sign rule paints a post-sell rise blue (positive number) even though it cost the trader. Test with two or
   three real traders on the phone layout that the legend, the sentence and the filled/hollow dots carry the
   meaning, and that the finding page's "Against this finding" makes the claim feel fair rather than smug.
