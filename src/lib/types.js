// Shared JSDoc types. The Journal at the bottom is the one object the UI consumes.

/**
 * One buy or sell of one non-cash token by the wallet, at trade-time USD prices.
 * @typedef {object} Leg
 * @property {string} id trade id + ':buy' | ':sell' (a token-to-token trade gives two legs)
 * @property {string} tx transaction hash (link legs to Solscan by this)
 * @property {number} time unix seconds
 * @property {string} mint
 * @property {'buy' | 'sell'} side wallet-relative (never the API's `kind`)
 * @property {number} amount token amount
 * @property {number} usd value of this leg at trade time
 * @property {number} price usd / amount
 * @property {string | null} pool
 * @property {string | null} dex
 * @property {boolean} anomalous
 * @property {string} quote mint on the other side of the trade
 * @property {number} block
 * @property {number} ix instruction index inside the transaction
 */

/**
 * @typedef {object} LegStats
 * @property {number} rows @property {number} duplicates @property {number} anomalous @property {number} cashOnly
 * @property {number} tokenToToken @property {number} unpriced @property {number} pricedFromQuote @property {number} legs @property {number} txs
 */

/**
 * @typedef {object} TransferFlow external (non-swap) movements of one token
 * @property {number} inAmount @property {number} outAmount @property {number} inCount @property {number} outCount
 * @property {number | null} firstIn @property {string[]} txs
 */

/**
 * @typedef {object} PoolInfo
 * @property {string} address
 * @property {number | null} createdAt unix seconds
 * @property {string | null} createdRaw
 * @property {number | null} reserveUsd current liquidity, not historical
 * @property {string | null} name @property {string | null} dex @property {string | null} baseMint @property {string | null} quoteMint
 */

/**
 * @typedef {object} TokenInfo
 * @property {string} mint @property {string | null} symbol @property {string | null} name
 * @property {number | null} priceUsd current price
 * @property {number | null} completedAt pump.fun graduation time (unix seconds)
 * @property {string[]} topPools
 */

/**
 * Age of a token or pool when the position was opened.
 * @typedef {object} Age
 * @property {'lt1h' | 'h1to24' | 'd1to7' | 'd7to30' | 'gt30d' | 'unknown' | string} bucket
 * @property {number | null} seconds
 * @property {boolean} lowerBound the real age is at least this (placeholder pool date, or a graduated token)
 * @property {boolean} olderThanMay2026 the pool carries the 2026-05-01 placeholder: "older than May 2026"
 * @property {'traded_pool' | 'top_pool' | 'bonding_curve' | null} source
 * @property {string | null} pool
 * @property {string | null} reason why it is unknown (or null)
 */

/**
 * @typedef {object} VolumeShare the first buy as a share of the pool's volume in that hour
 * @property {number | null} share 0..1
 * @property {number} buyUsd @property {number | null} hourVolumeUsd @property {number} hour unix seconds, start of the hour
 * @property {string | null} reason
 */

/**
 * @typedef {object} PositionContext
 * @property {Age} tokenAge oldest pool we can see (see context.js)
 * @property {Age} poolAge age of the pool of the first buy
 * @property {{ usd: number | null, label: 'current', asOf: number, reason: string | null }} liquidity reserve NOW, never at the time of the buy
 * @property {VolumeShare | null} volumeShare
 */

/**
 * A cycle of one token from zero holding back to zero (or still open).
 * @typedef {object} Position
 * @property {string} id `${mint}:${cycle}`
 * @property {string} mint @property {string | null} symbol @property {string | null} name
 * @property {boolean} [offensive] name matches the offensive-word list: hide until asked
 * @property {'closed' | 'open' | 'partial'} status
 * @property {'complete' | 'partial' | 'uncertain'} quality partial: sold more than bought in the window; uncertain: CoinGecko saw older trades of this token. Only complete rows feed the patterns.
 * @property {'received_outside_trades' | 'opened_before_window' | 'unknown_origin' | null} incompleteReason
 * @property {number} cost USD spent on buys @property {number} proceeds USD from sells
 * @property {number} realized average-cost result of what was sold (partial rows: proceeds at zero cost)
 * @property {number | null} returnPct realized / cost of what was sold
 * @property {'won' | 'lost' | 'flat' | null} outcome closed positions only
 * @property {number | null} holdSeconds first buy to close
 * @property {number} buys @property {number} sells @property {number} amountBought @property {number} amountSold
 * @property {number} openAmount @property {number} openCost @property {number} surplusAmount
 * @property {number} firstTime @property {number | null} firstBuyTime @property {number | null} closeTime @property {number | null} lastSellTime
 * @property {string | null} firstBuyId @property {number | null} firstBuyUsd @property {string | null} pool @property {string | null} dex
 * @property {string[]} buyIds @property {string[]} sellIds @property {string[]} txs
 * @property {number | null} medianSellPrice
 * @property {{ id: string, side: 'buy' | 'sell', time: number, tx: string, amount: number, usd: number }[]} legs every swap of the position, full size
 * @property {{ id: string, amount: number, usd: number, partialRow: boolean } | null} split a sell shared with another row (or with written-off dust): the part this row counts
 * @property {number | null} [markPrice] current price of an open position
 * @property {number | null} [unrealizedUsd] open positions: value now minus cost of what is held (current price)
 * @property {PositionContext | null} context
 */

/**
 * @typedef {object} AfterPrice price of the token a fixed time after a sell
 * @property {number | null} price @property {number | null} changePct price / sell price - 1
 * @property {number | null} atTime close time of the candle used
 * @property {number | null} staleSeconds how far before the target that close is (carried forward over hours without swaps)
 * @property {string | null} pool pool whose candles were used @property {boolean} fallback the token's top pool was used instead of the traded one
 * @property {string | null} reason null when there is a price; else in_future, pending, no_candles, pool_candles_ended, candles_start_after_target, fetch_failed (the candle request failed: the price is unavailable, not absent)
 */

/**
 * @typedef {object} SellRecord
 * @property {string} id leg id @property {string | null} positionId @property {string} tx @property {number} time @property {string} mint @property {string | null} symbol
 * @property {number} amount @property {number} usd @property {number} price @property {string | null} pool @property {string | null} dex
 * @property {number} countedAmount the part of `amount` that belongs to the position (less than `amount` when the sell also opened a partial row)
 * @property {number} countedUsd the same part in USD
 * @property {{ h24: AfterPrice, d7: AfterPrice }} after
 */

/**
 * @typedef {object} Pattern
 * @property {'age_at_buy' | 'sells_early' | 'concentration' | 'streak' | 'hold_time' | 'size'} id
 * @property {Record<string, any>} claim the numbers behind the claim
 * @property {string[]} evidence position ids (sell ids for sells_early)
 * @property {number} n
 * @property {number} strength 0..1: effect x n / (n + 10)
 * @property {number} effect 0..1
 * @property {boolean} weak below the headline bar, or the two groups' 95 % Wilson intervals overlap: shown as a weak signal, never as an exhibit
 * @property {'low_strength' | 'not_separated' | null} weakReason
 * @property {number} impactUsd signed dollars of the group the claim is about, from the trader's side (a cost is negative); ranks the headline
 * @property {{ label: string, k: number, n: number }[]} groups raw counts of the compared groups ("2 of 9" against "7 of 42")
 * @property {string} method one-line description for the footnote
 */

/**
 * @typedef {object} Headline
 * @property {string | null} patternId null = no strong pattern
 * @property {'too_few_positions' | 'no_pattern_with_enough_evidence' | 'no_strong_pattern' | null} reason
 * @property {number} minStrength
 */

/**
 * @typedef {object} ReconRow
 * @property {string} mint @property {string | null} symbol @property {string | null} name
 * @property {'match' | 'mismatch' | 'ours_only' | 'cg_only'} status
 * @property {'outside_transfer' | 'pre_window' | 'method' | 'unknown' | null} reason set when status is mismatch, ours_only or cg_only
 * @property {boolean | null} countsMatch CoinGecko's buy and sell counts equal ours (nothing predates the window)
 * @property {{ realized: number, buyCount: number, sellCount: number, buyUsd: number, sellUsd: number } | null} cg
 * @property {{ realized: number, buyCount: number, sellCount: number, buyUsd: number, sellUsd: number, buyAmount: number, sellAmount: number }} ours average-cost replica
 * @property {number | null} diff cg - ours
 * @property {number} surplusSold amount sold above what was bought in the window
 * @property {boolean} receivedOutside in-transfers cover the surplus
 * @property {'outside_transfer' | 'pre_window' | 'method' | 'unknown' | null} journalReason why this token's journal number (complete positions) differs from the replica
 * @property {number} journalRealized sum of the complete positions of the token
 * @property {number} incompleteRealized sum of its partial and uncertain rows
 */

/**
 * @typedef {object} Reconciliation
 * @property {'average_cost_all_time'} method
 * @property {{ mint: string, symbol: string | null, realized: number }[]} cashRows SOL, USDC, USDT rows of /pnl (not compared)
 * @property {ReconRow[]} rows
 * @property {boolean} available /pnl loaded; when false nothing is compared
 * @property {object} wallet
 * @property {number | null} wallet.cgRealizedUsd sum of CoinGecko's token rows, cash excluded (null when /pnl did not load)
 * @property {number} wallet.replicaRealizedUsd our average-cost replica over all legs
 * @property {number} wallet.journalRealizedUsd complete positions only
 * @property {{ total: number, byReason: Record<string, number> }} wallet.cgVsReplica cg - replica, split by reason (within_tolerance, outside_transfer, pre_window, method, unknown, not_in_coingecko); the parts add up to total
 * @property {{ total: number, byReason: Record<string, number> }} wallet.cgVsJournal cg - journal (the number the UI shows), split by reason; the parts add up to total
 * @property {{ total: number, incompleteRows: number, routeHops: number, cycleMethod: number }} wallet.journalGap replica - journal, split
 * @property {object} accuracy
 * @property {number} accuracy.tokens @property {number} accuracy.compared @property {number} accuracy.matched @property {number} accuracy.mismatched
 * @property {number} accuracy.countsEqual @property {boolean} accuracy.complete every token's counts equal CoinGecko's: the whole history is in the window
 */

/**
 * @typedef {object} Note
 * @property {string} code @property {'info' | 'warn'} severity @property {string} text @property {number} [n]
 * @property {Record<string, number>} [params] values the message needs (the dates of a window)
 */

/**
 * Raw data the engine reads. Nothing here is derived.
 * @typedef {object} JournalInputs
 * @property {string} address
 * @property {number} now unix seconds
 * @property {number} [days]
 * @property {1 | 2} [stage]
 * @property {any[]} trades raw trade rows
 * @property {any[] | null} pnl `token_stats` rows of /pnl, null if not loaded
 * @property {any[] | null} transfers raw transfer rows, null if not loaded
 * @property {Record<string, PoolInfo> | null} [pools]
 * @property {Record<string, TokenInfo> | null} [tokens]
 * @property {Record<string, number[][]> | null} [candles] hourly candles asc `[ts, o, h, l, c, volumeUsd]`, key `${pool}|${mint}`, token side; null = not loaded (stage 1)
 * @property {string[]} [candleFailures] mints whose candle request failed (prices after their sells are unavailable, not absent)
 * @property {{ from: number, to: number }[]} [truncated] trade windows cut at the page cap (their oldest rows are missing)
 */

/**
 * The whole result for one wallet and one window. Stage 1 (trades, pnl) has `loaded.candles = false`: the after-sell prices
 * say reason 'pending', and the pool-dependent context says no_pool_data. Stage 2 fills them.
 * @typedef {object} Journal
 * @property {string} address
 * @property {number} generatedAt unix seconds
 * @property {1 | 2} stage
 * @property {{ pnl: boolean, transfers: boolean, pools: boolean, tokens: boolean, candles: boolean }} loaded
 * @property {{ from: number, to: number, days: number, firstTradeTime: number | null, lastTradeTime: number | null, historySeconds: number, startsInsideWindow: boolean, completeHistory: boolean }} window
 * @property {Record<string, any>} summary realizedUsd, positionsWon/Lost, trades, medianHoldSeconds...
 * @property {Position[]} positions
 * @property {SellRecord[]} sells
 * @property {Pattern[]} patterns ranked strongest first
 * @property {Headline} headline
 * @property {Reconciliation} reconciliation
 * @property {{ mint: string, symbol: string | null, name: string | null, offensive: boolean, priceUsd: number | null }[]} tokens
 * @property {Note[]} notes data notes and caveats
 * @property {{ requests: number }} [cost] CoinGecko HTTP requests sent so far for this journal (added by the fetch layer, absent from buildJournal)
 */

export {};
