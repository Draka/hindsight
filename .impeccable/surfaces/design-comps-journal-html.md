---
version: 1
slug: "design-comps-journal-html"
primary_target: "design/comps/journal.html"
related_targets: ["design/comps/pattern.html","design/comps/home.html","design/comps/share-card.html"]
---

## Scope

Journal surface (`/wallet/[address]`) plus its drill-down (`/wallet/[address]/finding/[id]`), landing (`/`) and the share card (`/wallet/[address]/card.png`). Mode: Operate for journal and finding; Persuade for the landing; the card is a fixed 1200×630 image. Comps: `design/comps/`.

Audience: Solana memecoin traders with no journal, plus hackathon judges checking "are the numbers correct and is the risk visible". Job: read one finding, open its evidence, check a number on Solscan, share the card.

## Direction contract

THESIS: Hindsight writes the research note on your own wallet. Every finding is a numbered Exhibit whose title is the claim, whose figure is the evidence and whose source line names CoinGecko and the trade count. Refuses the category default: a dark dashboard of KPI tiles, neon PnL and a candlestick.

OWN-WORLD: White paper on a faint plum-grey ground; one deep plum masthead band (#2d1a40) is the house colour. Ink near-black, 2px ink rules open every exhibit and section. Archivo across its width axis: condensed caps for exhibit numbers and table heads, normal width for claims and body; Fragment Mono only for addresses and codes. Gains blue, losses vermilion, always signed; filled vs hollow marks repeat the sign. Violet is reserved for things you can press.

STORY: The visitor reads the key finding as a sentence with its dollar figure, sees it proved in Exhibit 1, opens the 12 positions behind it, checks one on Solscan, sees the reconciliation against CoinGecko's own PnL, and shares the card.

FIRST VIEWPORT: Journal at 1440: plum masthead (wordmark, check another wallet, EN/ES, theme, connect). Left 300px key-data rail (wallet, window, realized result, positions, trades, median hold, reconciliation link, findings index with evidence-weight bars). Paper column: 40px key-finding sentence with the loss figure in vermilion, one paragraph, primary "See the 12 positions", then Exhibits 1 and 2 side by side at the fold. Landing: plum cover with the tagline at 68px condensed, the paste field and "Build the journal" in the first viewport, a sample journal sheet overlapping the cover's lower edge.

FORM: Sell-side research note, candidate 6 of 7 on the grounded list. seed:c2ac8ee83168182d. Raises: action colour only on pressable things (warm consumer app); evidence weight drawn in the findings index (acetate tab rail); trade codes cross-referenced between exhibits and tables (event catalog); fixed columns, filters change rows only (split-flap board).

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

## Unresolved

Whether open positions count in the headline; how SOL-quoted swaps are valued (docs/DATA.md); the share card's public URL.
