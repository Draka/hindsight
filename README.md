# Hindsight

**An automatic trade journal for a Solana wallet. It finds the habits that cost you money and shows the exact trades that prove each one.**

Most PnL trackers show one number. Hindsight rebuilds every position from the last 90 days of trades, tests a short
list of habits (holding too short, selling before a rise, buying brand-new pools, size, streaks), and says which ones
cost money, with the count, the dollar figure and a Solscan link for every trade behind it. Then it checks its own
total against CoinGecko's wallet PnL and explains any gap line by line, so you can see where it could be wrong.

Built for the CoinGecko × Solana **Long Tail** hackathon (Trading).

- **Live demo:** https://hindsight-hazel.vercel.app
- **Example wallet:** open the demo and pick "open a sample journal"
- **Video (≤ 3 min):** https://youtu.be/NVfWj_22ReA

![The journal: one finding, its chart and the numbers on the side](docs/journal.png)

## What it does

1. **Paste an address or connect a wallet** (Phantom, Solflare, Backpack or any Wallet Standard wallet). Hindsight
   only reads the address. It never asks for a signature and never moves anything.
2. **Get the journal** for the last 30 or 90 days. It streams in two stages: positions first, then the context
   (pool age, liquidity, prices after each sell).
   - **Positions per token**, rebuilt from buys and sells: cost, proceeds, realized result, hold time.
   - **Context of each buy**: how old the pool was, how big the buy was against that hour's volume, the pool's
     current liquidity.
   - **Findings** ranked by dollar impact. Example from the frozen sample wallet: "Your other 50 positions lost $752;
     your best 3 made $452."
3. **Check any claim.** Every finding opens to the positions behind it, and every position lists its swaps with a
   link to Solscan.
4. **Share one finding** as a 1200×630 card for X, or export a finding's positions as CSV.

English and Spanish (detected from the browser), light and dark themes.

| Finding | Trades behind it | One trade |
|---|---|---|
| ![Finding page](docs/finding.png) | ![Journal](docs/journal.png) | ![Position dialog](docs/position.png) |

## How the numbers are kept honest

- **Complete positions only.** A position counts in the totals only if its buys and sells are all inside the window.
  A sell with no buy and no transfer in the window (the position was opened before it, or the token arrived by
  airdrop) is labelled partial and left out of every pattern. The page shows how many rows were left out and why.
- **Weak signals are gated.** A pattern needs at least 5 positions per group, and the two groups' 95 % Wilson
  intervals must separate. Anything below that bar is never a headline or an exhibit. It shows only as a muted
  "Weak signal" line with its raw counts.
- **Reconciliation.** The journal total is compared with `total_realized_pnl_usd` from CoinGecko's `/pnl` for the
  same tokens. The gap is split into named parts: method (CoinGecko uses average cost, Hindsight uses FIFO),
  positions opened before the window, tokens received outside trades, and tokens CoinGecko doesn't list. The parts add
  up to the gap. If `/pnl` can't be loaded, the page says so and prints no figure.
- **Frozen sample.** The landing sheet, the sample journal and its card all read one journal frozen from a saved
  fixture (`tools/freeze-sample.mjs`). They show the same numbers and never wait on the API, and
  `tests/sample.test.js` fails if the frozen files drift from what the engine builds today.
- **The data contract is written down.** `docs/DATA.md` records what each endpoint really returns, measured on real
  wallets. `docs/REVIEW-numbers.md` and `docs/REVIEW-design.md` list every problem found in review and how it was
  fixed.

## How the CoinGecko API is used

CoinGecko's onchain (GeckoTerminal) API is the only data source. It is called from the server with the Pro key
(`x-cg-pro-api-key`) at `https://pro-api.coingecko.com/api/v3/onchain`.

| Endpoint | What it drives |
|---|---|
| `GET /networks/solana/wallets/{address}/trades` | Every swap in the window, in 30-day windows (the API cap), 300 rows per page, cursor paging. Buys and sells are derived from the token side, since `kind` is relative to the pool's base token |
| `GET /networks/solana/wallets/{address}/transfers` | Tokens that arrived outside trades (airdrops, transfers from another wallet), used to label partial positions and name the reconciliation gap |
| `GET /wallets/{address}/pnl?networks=solana` | CoinGecko's own realized PnL per token, for the reconciliation block and as a completeness test (its buy and sell counts against ours) |
| `GET /networks/solana/pools/multi/{pools}` | Pool age (`pool_created_at`) and current liquidity (`reserve_in_usd`), 50 pools per request |
| `GET /networks/solana/tokens/multi/{mints}?include=top_pools` | Token names and symbols, plus a fallback pool when the traded pool stopped trading (pump.fun bonding curves after graduation) |
| `GET /networks/solana/pools/{pool}/ohlcv/hour?token={mint}` | Hourly candles for the price 24 hours and 7 days after each sell, and the hour's volume at each buy. `token=` is always sent: without it the API returns the pool's base token, the wrong side in about 1 pool in 4 |

**Request budget.** A 90-day journal costs about **25 to 70 credits** (one per successful request): 3 trade
windows, 3 transfer windows, 1 PnL page, 1 to 3 pool batches, 1 or more token batches, and one candle request per
sold token, largest sells first and capped at 80 tokens. Page counts grow with trading volume. At 500,000 credits a
month that is roughly 7,000 to 20,000 journals. Calls go through a shared queue (200 ms gap, 4 in flight) with
retry on 429 and 5xx, and responses are cached in memory (a minute for trades, an hour for pools, a day for settled
candles), so a repeated journal costs nothing.

## How Solana is used

- **Wallet addresses are the input.** A pasted address is checked as a Solana address, and the journal is built for
  it. The URL is `/wallet/<address>`, so a journal is a shareable link.
- **Wallet Standard connect.** `@wallet-standard/app` lists the browser wallets on Solana mainnet that support
  `standard:connect`. Hindsight connects to read the public key, remembers the last wallet and reconnects silently.
  It has no signing feature and sends no transaction.
- **Onchain DEX trades are the data.** The journal is rebuilt from swaps on 15 Solana DEXes (pump.fun, PumpSwap,
  Raydium, Orca, Meteora and others) as indexed by CoinGecko, with SOL, USDC and USDT treated as cash. Multi-hop
  swaps are netted so the intermediate token cancels out.
- **Solscan links.** Every swap links to its transaction, every token to its mint and the wallet to its account page,
  so each claim can be checked outside the app.

Hindsight reads no chain data of its own: there is no RPC call in the code. Everything onchain comes through
CoinGecko.

## Run it locally

Requires Node 22+ and a CoinGecko API key on the **Analyst plan or higher** (the wallet endpoints need it).

```sh
git clone <this repo> && cd hindsight
npm install
cp .env.example .env   # set COINGECKO_API_KEY
npm run dev            # http://localhost:5630
```

| Variable | Required | What for |
|---|---|---|
| `COINGECKO_API_KEY` | yes | CoinGecko Pro API key. The app refuses to start without it |
| `HINDSIGHT_FIXTURES` | no | Set to `1` in `npm run dev` to answer the four test wallets from saved fixtures, with no API calls and no key spent. Ignored in production builds |

On Vercel, set `COINGECKO_API_KEY` in the project's environment variables. The project builds with
`@sveltejs/adapter-vercel`.

## Checks

```sh
npm test            # 180 tests: engine, patterns, reconciliation, sample drift, rate limit, text safety
npm run check       # Paraglide compile, svelte-kit sync, svelte-check
npm run build       # production build for Vercel
```

- `node tools/journal-report.mjs <mixed|loser|winner|stress>` prints a full journal for a fixture wallet: the
  positions, the ranked patterns, the reconciliation.
- `node tools/freeze-sample.mjs` rewrites the frozen sample from the fixture. Run it after any engine change that
  moves a number; `npm test` tells you when it is needed.
- `HINDSIGHT_FIXTURES=1 npm run dev`, then `node tests/look.mjs <path> <name> [width]`, saves screenshots to
  `tests/screenshots/` (needs Chrome and the dev server on 5630).
- `tools/probe/` holds the scripts that measured the API for `docs/DATA.md`.

Stack: SvelteKit 3 (Svelte 5), Tailwind CSS 4, Paraglide, Wallet Standard, satori and resvg for the share card.

## Screenshots

| Home | Journal |
|---|---|
| ![Home](docs/home.png) | ![Journal](docs/journal.png) |

| Finding | One position |
|---|---|
| ![Finding](docs/finding.png) | ![Position](docs/position.png) |

The sample wallet is a real public wallet, frozen at its journal of Dec 3, 2026.

## Limits

- **Rate limit is per instance.** Each server instance allows a client 10 new journals (wallet plus window) per 10
  minutes and turns new journals away when 400 CoinGecko calls are already waiting. Instances don't share state, so
  the real ceiling on Vercel is higher than the number in the code.
- **30-day API windows.** Trades and transfers are read in 30-day windows. A very busy window can hit the page cap;
  the journal then warns that the oldest rows of that window were not read and names the dates.
- **History starts around May 2026.** Wallet trade history in CoinGecko's index doesn't go further back, whatever the
  window.
- **No historical liquidity.** CoinGecko gives only the current pool reserve. Buys are sized against the volume of
  their hour, and liquidity is labelled "now".
- **Pool age is a floor for older pools.** Pools created before the index start carry a placeholder date and are
  shown as "older than May 2026".
- **FIFO against average cost.** CoinGecko's PnL is all-time and uses average cost, so the two totals rarely match
  to the dollar. The reconciliation shows the difference, it doesn't hide it.
- **Trades signed by someone else** (keepers, limit orders, delegated programs) are not returned by the API.
- **A habit is not a prediction.** The journal says what happened in the window. With few positions, most patterns
  stay in the weak-signal list on purpose.

## Data attribution

Trades, transfers, PnL, pool and token data and candles by [CoinGecko](https://www.coingecko.com/en/api) (onchain /
GeckoTerminal API). Transactions link to [Solscan](https://solscan.io). The app credits both on every page.

## License

[MIT](LICENSE), © 2026 Draka.
