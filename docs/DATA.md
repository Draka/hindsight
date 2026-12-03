# Hindsight: data contract (phase 0)

What CoinGecko's onchain API actually gives us for a Solana wallet journal. Everything below was measured on 2026-12-03 against real wallets. Raw samples are in `tests/fixtures/` (see `fixtures-index.md`); the scripts that produced the numbers are in `tools/probe/` (`an*.mjs` are the analyses, `collect.mjs` and `fetch90.mjs` the fetchers).

## 0. Verdict

The product is buildable as described, with five things the build must handle:

1. **Trades are trade-time priced, and a leg-derivation rule is needed.** `kind` is relative to the *pool's base token*, not to the wallet. Derive buy/sell from which side is the non-cash token (section 1).
2. **CoinGecko's `/pnl` realized number is an average-cost number, not FIFO, and it is all-time.** We can replicate it when the whole history is in our window (46 of 49 tokens within $1 or 5 % on `winner`; on an earlier candidate wallet with 48 tokens all 48 matched and the sum matched to the dollar, $2,034 vs $2,034). A FIFO journal will differ from it by method plus pre-window positions plus tokens received outside trades (section 2).
3. **Hourly candles go back more than 90 days** (and 5-minute candles at least 80 days), but only for the right pool and the right token side. 15 of 59 sampled "traded pools" have the other token as base, and `token=<mint>` is mandatory there (section 4).
4. **There is no historical liquidity.** `reserve_in_usd` is current only. "Buy size vs liquidity at buy time" has to use current reserve (flagged) or hourly volume as the proxy (section 3).
5. **`pool_created_at` is good for young pools and a placeholder for old ones** (19 of 86 sampled pools carry a `2026-05-01T00:00` stamp). There is no token creation time (section 3).

No hard blocker. Two product statements need softer wording: "liquidity at buy time" and "pool age" for tokens older than May 2026 (section 9).

## 1. Wallets and method

| short | wallet | why | trades 90d | per 30-day window (newest first) |
|---|---|---|---|---|
| `mixed` | `28TRskzJU5runKdihVnEJHqNE22pwMYhvgBfe4PoWgmm` | long-tail, mixed results (20 up / 14 down tokens) | 289 | 289 / 0 / 0 |
| `loser` | `6AA1md7uzM9fHGfvrEoPbKuuXCh2g4y4MFChGSPS13no` | net loser (4 up / 25 down tokens), pump.fun heavy | 224 | 224 / 0 / 0 |
| `winner` | `FPikZEEhrzhBw59FuE692y6N6TVcUxqsk3VKM5Nmc3V1` | net winner on traded tokens (+$1,380 per /pnl) | 166 | 166 / 0 / 0 |
| `stress` | `3TrZEWktggrDeBJ3ZoVnNXcWxQnuPHc8cx35uuBVmGeg` | ZEC/stables trader, three full windows, pre-window position | 329 | 139 / 105 / 85 |

- Candidates came from `tx_from_address` of trades in trending and new pools (76 pools, about 4,200 addresses), then a one-call 30-day activity probe on about 370 of them, then full 90-day fetches on 17.
- Names were screened with `isOffensive` from `real-value/src/lib/tokens.js`, applied to every token in `/pnl`. 11 of the 17 fully fetched candidates had a flagged token in their window and were dropped. The four chosen wallets have none. The top-15 token lists in the fixtures are also filtered.
- `mixed`, `loser` and `winner` are young wallets: their first trade is 10 to 23 days old, so the older two windows return 0 rows (confirmed by `/pnl` buy counts matching window buy counts). `stress` proves the 3-window paging. Depth probe on `stress` (`history_depth_probe.json`): 90-120 d ago 24 rows, 120-150 d 4 rows, 150-180 d 136 rows, 180-210 d 146 rows (oldest 2026-05-21), 210-240 d 0 rows. So wallet trade history reaches back to about May 2026 and not further.
- None of the four is a bot: at most 88 trades per day, and no two distinct transactions closer than 2 s on `mixed` and `stress` (`loser` has 5 such gaps, `winner` 23, so those two are partly automated or click-fast).

## 2. Trades (`GET /networks/solana/wallets/{addr}/trades`)

### 2.1 Request shape that works

- `from` and `to` are **required together** (the docs say omit both for the last 7 days). Pass **unix seconds**: `from=2026-11-03T00:00:00Z` returns 400 (`must be a UNIX timestamp in seconds, or an ISO date/datetime (YYYY-MM-DD or YYYY-MM-DDTHH:MM)`), so an ISO string with seconds or a `Z` suffix is rejected.
- Window cap is 30 days (`Invalid range: window cannot exceed 30 days.`). Both ends are inclusive and neither may be in the future.
- `per_page` max 300, pagination by `meta.next_cursor` (null on the last page). The response has no `links`.
- Results come newest first. Ids are unique (`solana_{block}_{signature}_{ix index}_{timestamp}`); dedupe by `id`, never by `tx_hash`.
- Three windows `[now-30d,now]`, `[now-60d,now-30d-1s]`, `[now-90d,now-60d-1s]` gave 0 duplicates across the boundaries in all four wallets (`trades.meta.json` rows add up to the merged count). Use a 1 s offset anyway.
- `include_anomalous` defaults to false. The fixtures were fetched with `true`; the default returned exactly the non-anomalous rows (289 vs 288, 224 vs 224, 166 vs 165, 329 vs 329).

### 2.2 Trade-time or now?

Trade-time. Evidence:

- SOL's own leg price (`price_*_in_usd` on SOL-side legs, `stress` wallet): 2026-09-04 $101.75, 2026-10-18 $100.64, 2026-11-25 $67.68, 2026-12-03 $67.95. Today's SOL is about $68.
- For every token in the top-15 lists, the trade price falls inside the pool's hourly candle `[low, high]` (+/-2 %) for **406 of 406** trades, once the candle is requested for the right token side (334 of 406 without it, see section 5).
- `/pnl`'s `total_buy_usd` equals the sum of our `amount x price_in_usd` per token on almost every token, which is only possible with trade-time prices.

### 2.3 Which side is the token?

`kind` is **not** wallet-relative. It is relative to the pool's base token: `buy` iff the pool's **base** token is received. Verified on every trade whose pool details we saved (398 of 398 agree; 610 trades were in pools we did not fetch). Example: a SOL/USDC pool gives `buy` for USDC->SOL and `sell` for SOL->USDC, a wallet-level "sell of SOL".

Against the intuitive rule "the non-cash side received is a buy", `kind` disagrees on 6 of 662 token/cash trades (an LST or a wrapped BTC treated as the "token" side of a SOL pool, for example `USD1->SOL` marked `buy`). So **do not use `kind`**. Use this rule:

```
CASH = {SOL (So111...112), USDC (EPjFW...Dt1v), USDT (Es9vM...wNYB)}
for each trade t (skip t.is_anomalous):
  from = t.from_token_address, to = t.to_token_address
  usd_from = from_token_amount * price_from_in_usd
  usd_to   = to_token_amount   * price_to_in_usd
  if from not in CASH:  emit SELL leg { token: from, amount: from_token_amount, usd: usd_from }
  if to   not in CASH:  emit BUY  leg { token: to,   amount: to_token_amount,   usd: usd_to }
  (cash<->cash trades emit nothing)
```

- Token <-> cash (662 of 1,006 non-anomalous trades): one leg. `usd_from` and `usd_to` agree to under 3 % on all of them (median 0).
- Token <-> token (98 trades, 10 percent; for example `BRK.Bx -> Warren`, `SPCX -> Marvin`): two legs, a sell of one token and a buy of the other. The two USD values agree at the median (0 %) but disagree by up to 35 % (`mixed`) and 43 % (`loser`, p90 36 %) on illiquid pairs. `volume_in_usd` equals the **from-side** value. Use each leg's own `amount x price` (this is what makes our per-token `total_buy_usd` match `/pnl`), and keep `volume_in_usd` only for sizing the trade as a whole.
- Cash <-> cash (246 trades, mostly `stress`): SOL<->USDC/USDT swaps. Not journal events. They are the SOL leg of the wallet and the reason `/pnl` has SOL, USDC and USDT rows.

### 2.4 SOL, USDC, USDT legs

- SOL arrives as the wrapped mint `So11111111111111111111111111111111111111112`; there is no native-SOL trade leg. All quote legs carry a USD price (`price_to_in_usd` for SOL is its USD price, `price_to_in_currency_token` is `1.0`).
- Pricing a buy in USD is therefore `to_amount x price_to_in_usd`, where the token price is derived by the API from the quote leg. Stablecoin legs are about 1.0 USD but not exactly.
- LSTs and wrapped assets (JitoSOL, mSOL, cbBTC, WBTC, USD1, PYUSD, JupUSD) are **not** cash in the rule above; they become journal tokens. The product may want a second tier ("pegged") later.

### 2.5 Anomalous trades

- `is_anomalous` was true on 2 of 1,008 trades in the four final fixtures (0.2 %), and on 214 of 6,361 (3.4 %) across the 17 wallets fetched during selection, per-wallet from 0 % to 9.7 %.
- 211 of the 214 have a zero price on one leg and `volume_in_usd = 0`; 3 have prices that look plausible but amounts like `0.0001`. Exclude them (default behavior); do not try to repair.

### 2.6 Same `tx_hash` more than once (multi-hop)

- 229 of 703 transactions (33 %) carry more than one trade row; sizes 2 to 4. 147 of those are chained (`to_token` of one row is `from_token` of the next), the Jupiter pattern `TOKEN_A -> SOL -> TOKEN_B` across two pools; the rest are independent rows (same token twice, parallel routes).
- Example: tx `2hEERg...` has `USDC -> AMC (raydium-clmm)` then `AMC -> J7bLs (pumpswap)`: two token legs, one cash leg, which our rule turns into BUY AMC, SELL AMC, BUY J7bLs with the intermediate AMC cancelling to zero net.
- Consequences: count trades by `id`, count **transactions** by `tx_hash` for "N trades" in the UI, link each leg to Solscan by `tx_hash`, and expect in-transaction round trips (45 multi-trade transactions on `mixed` touch only one non-cash token). For FIFO, process the rows of one transaction in `ix index` order (the third `_` field of `id`).
- Every row has `tx_from_address` equal to the queried wallet (1 distinct value per wallet). Trades executed on behalf of the wallet by someone else's transaction (keepers, limit orders, delegated programs) are not returned. That is one source of unmatched sells.
- 15 DEXes appear (`pumpswap`, `pump-fun`, `meteora`, `orca`, `raydium`, `raydium-clmm`, `zerofi`, `humidifi`, `byreal`, `stonkfun`, `letsbonk-fun`, `meteora-dbc`, ...). `pool_dex = pump-fun` is the **bonding-curve** pool, which stops when the token graduates (relevant for OHLCV, section 5).

## 3. Reconciliation against `/pnl`

### 3.1 What `/pnl` is

- Docs (`reference/wallet-pnl`): `total_realized_pnl_usd` is **"All-time realized PnL in USD, across the requested networks only"**. There is no `from`/`to` parameter. Parameters: `networks` (required, `solana`), `sort`, `page`, `per_page` (default 100, max 300).
- It is not a 90-day number, so it can only be reconciled exactly for wallets whose whole history is inside the window.
- `per_page` default is 100 while one wallet had 143 tokens, so page or use `per_page=300` (the fixtures merge pages). Key by `address`: duplicate symbols (several `DYC`, `BUFFETT`, `VICTORY`) are different mints.
- `total_realized_pnl_usd` equals the sum of `token_stats[].realized_pnl_usd` **including the SOL, USDC, USDT rows** (`mixed`: SOL +$495, USDC +$407, USDT $0 of a $987 total, leaving +$85 for the non-cash tokens). Always compare token rows, and drop the cash rows (or show them separately).
- `unrealized_pnl_usd` is `null` for SOL and for fully sold tokens.

### 3.2 CoinGecko's method is average cost

Per token, `realized_pnl_usd = total_sell_usd - average_buy_price_usd x total_sell_token_amount` holds within max($0.02, 2 %) on 48/59 (`mixed`), 36/37 (`loser`), 46/49 (`winner`) and 22/26 (`stress`) tokens. The average buy price is total buy USD over total buy amount, over all history. Sells that exceed buys are not capped: the surplus is realized at zero cost.

Replicating that on our window (sum of buys and sells per token, no FIFO):

| wallet | tokens compared | within max($1, 5 %) of CG | CG non-cash sum | our avg-cost sum | our FIFO sum |
|---|---|---|---|---|---|
| mixed | 59 | 49 | +85 | -128 | -334 |
| loser | 37 | 36 | -207 | -274 | -311 |
| winner | 49 | 46 | +1,380 | +737 | +146 |
| stress | 14 | 11 | +22,286 | -8,865 | -14,055 |

### 3.3 Does naive FIFO get near it?

Per token, yes for most; in total, it depends on what is missing.

- FIFO per token within max($1, 5 %) of CG: 35/59 `mixed`, 35/37 `loser`, 46/49 `winner`, 11/14 `stress` (127 of 159, 80 %). Our per-token buy USD (sum of `amount x price_to_in_usd`) is within 2 % of CG's `total_buy_usd` on 147 of 152 tokens.
- Wallet total (non-cash): `loser` -$311 vs CG -$207 (within $104), `mixed` -$334 vs +$85 (a $419 gap, 17 of the 59 tokens are "orphan sell" cases), `winner` +$146 vs +$1,380, `stress` -$14,055 vs +$22,286.
- Differences by cause (`an8`, `an9`, `an10`, `an14`):
  1. **Method.** FIFO vs average cost shifts realized amounts on tokens with several buys at different prices (`PENNY` -$323 FIFO vs -$267 CG). Expected, small. Show both or reconcile with the average-cost replica.
  2. **Sold more than we bought, token received outside trades.** `winner`: `VIctory` +$1,091 CG vs +$128 ours; the wallet sold 2.9x what it bought, and an external transfer in of the same size exists (`transfers.json`, 65 % of the sold amount, 76 % for `VICTORY`, 99 % for `GTAVI`). CG books the surplus at zero cost; so does `B` in `an8`. On `mixed`, 11 of 16 tokens with sells > buys are explained by external in-transfers (for example `SANTAHAT` 83 %, `CATE` 170 %). Cause: airdrops, creator allocations, transfers from another own wallet.
  3. **Position opened before the 90-day window.** `stress`: ZEC has 128 buys / 148 sells all-time in CG but 63 / 65 in the window; CG +$22,263 vs our -$14,054. This is the biggest error source for any older wallet. `WETH`, `WBTC`, `USDG` on `stress` also show sells > buys with no external transfer in the window.
  4. **Dust.** Sells slightly above buys (token transfer fees, rounding of 0.1 to 1 %) leave a few cents of "orphan" quantity. Ignore remainders below 1 %.
- Practical rule: label every token row `complete` (buys and sells counts equal CG's, or no unexplained quantity), `partial` (sold > bought in our window: opened before, or received outside trades) and exclude `partial` rows from the "you lose on X" pattern statistics. On the four wallets 153 of 159 token rows have the same buy and sell counts as CG; 127 of 159 also land within max($1, 5 %) on FIFO, the rest being method gaps and zero-cost surplus.
- CG's buy/sell **counts** (`total_buy_count`, `total_sell_count`) count the same legs we count (both equal ours on 153 of 159 tokens), which is a cheap completeness test: if CG's counts equal ours, nothing predates the window.

### 3.4 What explains differences (summary)

| cause | seen on | how to detect |
|---|---|---|
| average cost vs FIFO | all | per-token diff small, counts equal |
| position opened before window | `stress` (ZEC), `mixed` | CG counts > ours, or CG `total_buy_usd` > ours |
| tokens received by transfer/airdrop (zero cost) | `winner`, `mixed` | sells > buys and external in-transfer in `/transfers` |
| trades not signed by the wallet | possible | none visible; unmatched buys |
| anomalous trades dropped | 0.2 to 3 % of rows | `is_anomalous` |

## 4. Token and pool age

- `GET /tokens/{mint}/info` (no creation time): `address, name, symbol, decimals, gt_score, gt_score_details, gt_verified, holders{count, distribution_percentage}, mint_authority, freeze_authority, is_honeypot, is_nsfw, developer_address, developer_holding_percentage, categories, launchpad_details`. **There is no token creation timestamp** in info or token data.
- `GET /tokens/{mint}` (and `/tokens/multi/{up to 50}`) returns price, FDV, total reserve, volume, and with `include=top_pools` up to 3 pools **with full pool attributes in `included[]`**, including `pool_created_at` and `reserve_in_usd`. That makes the separate `/pools/{pool}` call unnecessary for the top pool. `GET /pools/multi/{up to 50}` returns the same pool attributes for the pools the wallet traded in (verified: 50 in, 50 out, one request).
- `pool_created_at` vs reality:
  - 0 trades predate `pool_created_at` in 86 pools checked; for pools created after 2026-05-02 whose whole hourly history we fetched it matches the first hourly candle within 2 h in 40 of 40 cases (for example `PENNY` pool 2026-11-21T03:32:27Z, first candle 2026-11-21T03).
  - It is a **placeholder for older pools**: 19 of 86 sampled pools carry `2026-05-01T00:00:00Z` to `00:05:06Z` (PUMP, QQQx, GMEx, ZEC, USD1, cbBTC, JLP, ...), and 11 more carry real older dates (2023 to 2026-02). So for pools older than the index start use "age >= X" rather than a number: a value in `2026-05-01T00:00` to `00:10` means "created before May 2026, unknown".
  - **Graduated pump.fun tokens**: `pool_created_at` of the graduated pool equals `launchpad_details.completed_at` (graduation time), not mint time. The token's real start is the bonding-curve (`pump-fun`) pool, which has its own `pool_created_at`. When the wallet traded the bonding curve, use that pool; otherwise age is understated.
  - A token usually has several pools and a wallet often trades a young secondary pool while an older main pool exists (`AMC`: traded pool 2026-11-20, other pool 2026-09-04; `QQQx`: traded 2026-11-13, main pool 2026-05-01 placeholder). Token age = the **oldest** `pool_created_at` we can see (traded pool plus `top_pools`), pool age = the traded pool's.
- Better fields: the first hourly or daily candle of a pool is consistent with `pool_created_at` for young pools and is the only independent check; the first trade of the token via `GET /tokens/{mint}/trades/range` would give first-seen time, at a cost of one request per 30 days of history. Not needed for a first release.
- Liquidity **at buy time** does not exist. Only `reserve_in_usd` (and `base_token_liquidity_usd` with `include_composition=true`) now. `GET /pools/{pool}/liquidity_events` returned an empty list for the one pool tried (`mixed/probe_liquidity_events.json`) and is event-based anyway. Options for "size relative to liquidity": (a) current reserve, labeled "current liquidity"; (b) the hour's **volume** from the OHLCV candle at the buy hour (historical, always available) as "buy = x % of that hour's volume"; (c) both. Tiny pools are dominated by (a) being unrelated to the buy hour (traded pools of `loser` hold $2.1k to $258k now).

## 5. OHLCV

Request: `GET /networks/solana/pools/{pool}/ohlcv/{day|hour|minute}?aggregate=1&limit=...&before_timestamp=...&currency=usd[&token=<mint>][&include_empty_intervals=true]`.

- Response `data.attributes.ohlcv_list`: `[open_ts, open, high, low, close, volume_usd]`, **newest first**, `open_ts` is the candle open (UTC hour for `hour`). `meta` carries `base` and `quote` of the request.
- **Max candles per call**: `limit` <= 1000 (`limit=1001` returns 400). `day` with `limit=1000` returned 183 candles because a call spans at most 6 months (docs: "max 6-month range"), so one day call with `limit=100` covers the 90 days.
- **How far back**: Analyst plan reaches back to the pool's tracking start (docs: September 2021 onward). Measured: hourly 1000 candles ending 100 days ago returned data (2026-07-14 to 2026-08-25), 5-minute candles 80 days back returned data. Three pages of 1000 hourly candles cover 125 days, which covers a 90-day journal plus the 7 days after the oldest sell. Page back with `before_timestamp = oldest - 1`.
- **Hourly candles exist 90 days back**, but only as far as the pool: young pools return a few dozen candles (a 3-day-old pool gives about 44).
- **Gaps**: by default hours with no swap are omitted. Across 45 token-pool series with more than 50 candles the median fill is 97 % of the hours in their span; the worst are 17 % (`GMEx`/`GME` on `loser`: 79 candles over 461 hours), 21 % (`PUMP`) and 34 % (`MCDx`), and the longest gap is 348 hours (`USD1`). `include_empty_intervals=true` fills them (OHLC = previous close, volume 0): on `GMEx` it returned 461 candles instead of 79 (382 zero-volume fillers), which is the easy way to get a forward-filled series.
- **Wrong side by default**: without `token=`, candles are for the pool's **base** token. In 15 of 59 sampled traded pools the wallet's token was not the base (SOL/xStock-style and token/token pools; the ratio trade-price/candle was 0.014 to 1e8). Adding `token=<mint>` fixes it completely (72/72 trades inside the candle after, 0/72 before; fixtures `*_hour_tokenparam.json`). Always pass `token=<mint>`.
- **Price 24 h after a sell** (right way): take the hourly candles of the token (with `token=`) from the token's pool, find the last candle that is **fully closed** at `t + 24h` (open_ts + 3600 <= t + 24h) and use its `close`; if none exists in the last 6 hours, forward-fill from the previous candle and mark `stale_hours`. Same for 7 d. For "price rose 38 % after" use the max `high` over the next 24 h or 7 d only as a separate "peak after" statistic. Measured on 165 sells with a complete 24 h: 146 (88 %) had a candle within 1 h of the target, 10 within 1 to 6 h, 9 needed more than 6 h (up to 25 h). For 7 d: 105 of 133 within 1 h, 12 within 6 h, 16 worse. Day candles are too coarse for 24 h (`open` of the next UTC day is up to 24 h off).
- **Pool choice for "after"**: use the wallet's traded pool only when it is still alive. Of the 9 stale 24 h cases, 7 are `pump-fun` bonding-curve pools (graduation moves trading to a new pool, candles stop), one is an `orca` and one a `meteora-damm-v2` pool with no swaps afterwards. Fallback: the token's top pool from `tokens/multi?include=top_pools` (`top_pool != traded_pool` on 6 of those 9).
- Timestamps are UTC unix seconds; trade `block_timestamp` is ISO `Z`, second resolution.

## 6. Wallet transfers

`GET /networks/solana/wallets/{addr}/transfers` **works on Solana** (HTTP 200 on all four wallets, 685 to 4,407 rows per 90 days). The launch changelog listed EVM networks only, but the endpoint reference now lists `solana` among 17 networks, and our calls confirm it.

- Params as trades: `from`/`to` (30-day cap), `per_page` up to 300, cursor. Row: `direction (in|out)`, `token_address`, `amount_raw`, `amount`, `decimals`, `symbol`, `name`, `from_address`, `to_address`, `tx_hash`, `block_timestamp`. Id suffix is `_in` / `_out`.
- Native SOL appears with `token_address = 11111111111111111111111111111111` and `symbol = SOL` even though the docs say native transfers are "not supported yet". Tiny SOL amounts (for example 0.003 SOL) are included.
- Unresolved tokens come back with `symbol/name = null` and possibly `amount = null` (4 rows `winner`, 106 rows `stress`); use `amount_raw / 10^decimals`.
- **32 to 97 percent of transfer rows belong to trade transactions** (the swap's own legs; `mixed` 1,521 of 2,205, `winner` 662 of 685, `loser` 831 of 1,346, `stress` 1,403 of 4,407). Subtract rows whose `tx_hash` is in the trade set before using transfers. What remains is the useful part: 630 / 30 / 9 / 2,064 external non-native rows (`mixed`, `loser`, `winner`, `stress`), including dust USDC "address poisoning" (14 on `mixed`, 243 on `stress`) which must be filtered (amount < $0.01 or unknown sender).
- Does it explain tokens received outside trades? **Yes in 14 of 23 cases** where sells exceed buys by more than 1 % (`mixed` 11/16, `winner` 3/3, `loser` 0/1, `stress` 0/3): the in-transfer from another wallet or program equals the surplus (`VIctory`, `GTAVI`, `SANTAHAT`, `CATE`). The remaining cases (`WETH`, `WBTC`, `USDG`, `SPCX`, `PUMP`) are positions opened before the window or other flows (staking, liquidity, wrapped). Transfers are therefore worth one extra call group (5 to 15 requests per wallet) only to **label** those tokens "received outside trades" and to price them (CG prices them at zero cost); they do not repair cost basis.

## 7. Cost per analyzed wallet

Docs: each successful (HTTP 200) request is **1 credit**; failures cost none. There are **no credit or rate-limit response headers** (checked: none of `credit|rate|limit|remaining` in any response). The `/key` endpoint reports the account counter (500 rpm, 500,000 credits/month) but the counter lags and cannot be used for per-call deltas (it moved 2,316 -> 2,801 while about 1,550 requests were sent).

Minimum requests for a 90-day journal, computed from the four wallets' real token and pool counts (`an17.mjs`):

| step | endpoint | requests |
|---|---|---|
| trades | 3 windows x `ceil(rows/300)` | 3 (up to 3 + extra pages for heavy wallets; `stress` 3, a 1,540-trade wallet needed 7) |
| realized PnL | `/wallets/{a}/pnl?per_page=300` | 1 (+1 per extra 300 tokens) |
| pool age and reserve | `/pools/multi/{50}` | `ceil(pools/50)` = 1 to 3 |
| price after sells | hourly OHLCV, 1 pool per sold token, 1000 candles per page | 1 per sold token (49 `mixed`, 36 `loser`, 47 `winner`, 17 `stress` incl. 2 to 3 pages for 90-day old tokens) |
| **minimum total** | | **41 to 56 (`loser` 41, `winner` 53, `mixed` 56, `stress` 23)** |
| optional | token metadata (`/tokens/multi/{50}`) | +1 per 50 tokens |
| optional | transfers, 3 windows | +5 to +15 |

- Full fixture collection (info + token + pool details + hour/day OHLCV for the top 15 tokens + transfers + checks) cost about 90 to 110 requests per wallet.
- A wallet therefore costs roughly **25 to 70 credits**, so **about 7,000 to 20,000 wallets per month** on 500k credits.
- **Time**: calls took 150 to 400 ms warm (first call 1.0 to 1.4 s). At a safe 5 requests per second (300 per minute, 60 % of the 500 rpm cap) the minimum journal takes **8 to 12 s**; with 4 parallel OHLCV requests about 5 s. No run aborted on rate limiting (up to 5 concurrent workers at 150 ms spacing, about 1,550 requests in total; the helper retries 429 with back-off and never exhausted its retries). The pace should be a shared global limiter, since several users will analyze at once.
- Cache hints: CG response caches are 10 to 60 s, so a repeat request inside that window does not hit origin.

## 8. Recommendation

### 8.1 What to cache

- Raw trades per wallet (immutable once older than a few minutes): store by trade `id`. On refresh fetch only the newest window (`from = last_block_timestamp - 60 s`) and merge. The three 30-day windows are only needed on first load.
- `/pnl` response, 5-minute TTL (it changes with every trade and covers all time).
- Pool attributes (`pool_created_at`, `reserve_in_usd`): pool age forever, reserve for a day.
- OHLCV per `(pool, token, hour)`: closed hourly candles are final, so cache them forever and only the open hour changes. Share across wallets: the same hot tokens recur.
- Token `info` (honeypot, `is_nsfw`, mint authority, holders, GT score): 1 day.

### 8.2 Request order for a fast first screen

1. In parallel: 3 trade windows (page 1 each) and `/pnl` page 1. After about 1 s, build positions, FIFO, cost, proceeds, per-trade tx links, and the totals. All of this uses trade-time prices from the trades alone.
2. Follow cursors for any window that had a `next_cursor`.
3. `/pools/multi` for the traded pools (age and reserve): unlocks "token age at buy" and "size vs liquidity".
4. Hourly OHLCV for sold tokens, **largest sells first**, 4 in parallel, progressively filling "what happened after" (24 h first, 7 d is the same candles). Skip sells newer than 24 h (7 d: newer than 7 d), show them as "pending".
5. Transfers last (optional), to label tokens "received outside trades".

### 8.3 Pitfalls

- `from`/`to` must be unix seconds or `YYYY-MM-DD`/`YYYY-MM-DDTHH:MM`, not `...Z`. Both required; 30-day cap; history ends around May 2026.
- Do not trust `kind`. Do not key by symbol (duplicate symbols with different mints are common: `DYC`, `BUFFETT`, `QI`).
- Do not use `volume_in_usd` as a per-leg value in token<->token trades.
- Skip `is_anomalous`; handle `price = 0`.
- Token<->token trades are 10 % of trades; the SOL/USDC legs inside multi-hop routes are not journal events.
- OHLCV: always `token=<mint>`, `before_timestamp = oldest - 1`, newest-first order, graduation moves a pump.fun token to a new pool, and low-liquidity pools skip empty hours.
- `/pnl` is all-time, includes cash rows, defaults to 100 tokens per page, and uses average cost. Compare per-token rows after removing SOL/USDC/USDT, and mark `partial` rows.
- Our own FIFO has an unrealized part too: the journal's open positions need a **current** price (`/tokens/multi` or `/simple/networks/solana/token_price`, up to 100 addresses), not covered here.
- Offensive names: apply `isOffensive` on the token names in `/pnl` or `/info` before displaying; 11 of 17 candidate wallets contained one.
- Dust USDC transfers (address poisoning) and unresolved tokens (`symbol = null`) in transfers.

## 9. Blockers and softer claims

No blocker. Adjust the wording or add a note for:

1. **"Pool liquidity at buy time"**: not available. Ship "current liquidity" and "share of that hour's volume", clearly labeled.
2. **"Token / pool age at buy"**: reliable for tokens whose pool was created after 2026-05-01; older tokens only as "older than ~7 months" (`2026-05-01T00:00` placeholder). For graduated pump.fun tokens, use the bonding-curve pool's `pool_created_at` or the age is the graduation age.
3. **Reconciliation with `/pnl`**: exact only for wallets with full history inside the window and with our own average-cost replica. With FIFO, expect method differences per token plus errors for positions opened before the window. 127 of 159 token rows matched within max($1, 5 %); wallet totals differed by $104 (`loser`), $419 (`mixed`), $1,234 (`winner`) and $36,000 (`stress`). Show `partial` rows explicitly.
4. **90 days** is a hard requirement for the data (history reaches back to about May 2026, so fine) but most random active wallets found from trending pools are young: 3 of 4 chosen wallets have 10 to 23 days of history. The 90-day screens will often show less history, and "no older trades" is a valid result, not an error.
