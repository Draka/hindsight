# Fixtures index

Every file saved under `hindsight/tests/fixtures/`. Fetched 2026-12-03 (unix time per wallet in `trades.meta.json`). Raw API JSON unless noted; no key in any file. Scripts that produced them are in `hindsight/tools/probe/`.

Per-wallet layout: `<short>/{trades.json, trades.meta.json, pnl.json, transfers.json, transfers_probe.json, tokens/index.json, tokens/<mint>/{info,token,pool_<pool>}.json, ohlcv/<pool>_{hour,day}.json}`. Wallets: `mixed`, `loser`, `winner`, `stress` (see `wallets.json`).

| File | Size | What |
|---|---|---|
| `loser/ohlcv/2t1QqxZK2eooiTbibDfv6BVLxepnA7MErc24SRkkBabo_day.json` | 3.0 KB | OHLCV day, limit=100, currency=usd (CASHTAG (traded pool)) |
| `loser/ohlcv/2t1QqxZK2eooiTbibDfv6BVLxepnA7MErc24SRkkBabo_hour.json` | 57.4 KB | OHLCV hour, limit=1000 x up to 4 pages merged asc, currency=usd, no token param, so base-token price (CASHTAG (traded pool)) |
| `loser/ohlcv/3VZn4JsfCsyUCctiNjbWNhSMwHbe4pFE7VLyPdAejsyq_day.json` | 2.2 KB | OHLCV day, limit=100, currency=usd (GME (traded pool)) |
| `loser/ohlcv/3VZn4JsfCsyUCctiNjbWNhSMwHbe4pFE7VLyPdAejsyq_hour.json` | 10.1 KB | OHLCV hour, limit=1000 x up to 4 pages merged asc, currency=usd, no token param, so base-token price (GME (traded pool)) |
| `loser/ohlcv/3VZn4JsfCsyUCctiNjbWNhSMwHbe4pFE7VLyPdAejsyq_hour_tokenparam.json` | 8.3 KB | OHLCV hour with token=<mint> (GME (traded pool)); correct side when the token is the pool quote |
| `loser/ohlcv/3kSopKqpGdR7CeR5BUxUsNFL4TCDQ1ahb1bfrAWH5VKk_day.json` | 3.0 KB | OHLCV day, limit=100, currency=usd (Māo (traded pool)) |
| `loser/ohlcv/3kSopKqpGdR7CeR5BUxUsNFL4TCDQ1ahb1bfrAWH5VKk_hour.json` | 56.7 KB | OHLCV hour, limit=1000 x up to 4 pages merged asc, currency=usd, no token param, so base-token price (Māo (traded pool)) |
| `loser/ohlcv/4xLT4kT5xznjvtntovKcQZqNa5EN8SodvkR2AQgEH6TX_day.json` | 3.0 KB | OHLCV day, limit=100, currency=usd (BERNIE (traded pool)) |
| `loser/ohlcv/4xLT4kT5xznjvtntovKcQZqNa5EN8SodvkR2AQgEH6TX_hour.json` | 46.5 KB | OHLCV hour, limit=1000 x up to 4 pages merged asc, currency=usd, no token param, so base-token price (BERNIE (traded pool)) |
| `loser/ohlcv/5dEBrzrm8F8aXNGkDR4qXEwXm11h62sJgPuPJMXHxCta_day.json` | 2.3 KB | OHLCV day, limit=100, currency=usd (Marvin (traded pool)) |
| `loser/ohlcv/5dEBrzrm8F8aXNGkDR4qXEwXm11h62sJgPuPJMXHxCta_hour.json` | 50.6 KB | OHLCV hour, limit=1000 x up to 4 pages merged asc, currency=usd, no token param, so base-token price (Marvin (traded pool)) |
| `loser/ohlcv/5dEBrzrm8F8aXNGkDR4qXEwXm11h62sJgPuPJMXHxCta_hour_tokenparam.json` | 44.0 KB | OHLCV hour with token=<mint> (Marvin (traded pool)); correct side when the token is the pool quote |
| `loser/ohlcv/6WEsHNj3pE5UzjYDfH9foHqz2yWur5vCM4PjVyWtJD58_day.json` | 1.0 KB | OHLCV day, limit=100, currency=usd (NVDAx (traded pool)) |
| `loser/ohlcv/6WEsHNj3pE5UzjYDfH9foHqz2yWur5vCM4PjVyWtJD58_hour.json` | 16.2 KB | OHLCV hour, limit=1000 x up to 4 pages merged asc, currency=usd, no token param, so base-token price (NVDAx (traded pool)) |
| `loser/ohlcv/6WEsHNj3pE5UzjYDfH9foHqz2yWur5vCM4PjVyWtJD58_hour_tokenparam.json` | 13.5 KB | OHLCV hour with token=<mint> (NVDAx (traded pool)); correct side when the token is the pool quote |
| `loser/ohlcv/8ewuF2o8ACro7fqWepZ3tKhkbBjndZU4Ldk9scRPw83d_day.json` | 7.9 KB | OHLCV day, limit=100, currency=usd (swordcat (traded pool)) |
| `loser/ohlcv/8ewuF2o8ACro7fqWepZ3tKhkbBjndZU4Ldk9scRPw83d_hour.json` | 184.8 KB | OHLCV hour, limit=1000 x up to 4 pages merged asc, currency=usd, no token param, so base-token price (swordcat (traded pool)) |
| `loser/ohlcv/CSvKMfrQ2TedEZEDpFSoHbGqxNb1A3w5o2vVM6Y5eoQ5_day.json` | 1.4 KB | OHLCV day, limit=100, currency=usd (DUVAL (traded pool)) |
| `loser/ohlcv/CSvKMfrQ2TedEZEDpFSoHbGqxNb1A3w5o2vVM6Y5eoQ5_hour.json` | 27.3 KB | OHLCV hour, limit=1000 x up to 4 pages merged asc, currency=usd, no token param, so base-token price (DUVAL (traded pool)) |
| `loser/ohlcv/Eoe22HdCa9rhtBwKL6nNZmZxfuzF35xkxobcvfaF1vWQ_day.json` | 2.8 KB | OHLCV day, limit=100, currency=usd (Max (traded pool)) |
| `loser/ohlcv/Eoe22HdCa9rhtBwKL6nNZmZxfuzF35xkxobcvfaF1vWQ_hour.json` | 61.7 KB | OHLCV hour, limit=1000 x up to 4 pages merged asc, currency=usd, no token param, so base-token price (Max (traded pool)) |
| `loser/ohlcv/Ep8Hrzy2fKn8Q1qAjA3kB4TWZhMosNLQ3FYEe2ScxG9n_day.json` | 1.3 KB | OHLCV day, limit=100, currency=usd (MIPO (traded pool)) |
| `loser/ohlcv/Ep8Hrzy2fKn8Q1qAjA3kB4TWZhMosNLQ3FYEe2ScxG9n_hour.json` | 3.8 KB | OHLCV hour, limit=1000 x up to 4 pages merged asc, currency=usd, no token param, so base-token price (MIPO (traded pool)) |
| `loser/ohlcv/Ep8Hrzy2fKn8Q1qAjA3kB4TWZhMosNLQ3FYEe2ScxG9n_hour_tokenparam.json` | 3.1 KB | OHLCV hour with token=<mint> (MIPO (traded pool)); correct side when the token is the pool quote |
| `loser/ohlcv/GxYbNxjGR9mEuVzXsGBi2Y78RGkwBMRok4RS9sMUb8hE_day.json` | 5.8 KB | OHLCV day, limit=100, currency=usd (:3 (traded pool)) |
| `loser/ohlcv/GxYbNxjGR9mEuVzXsGBi2Y78RGkwBMRok4RS9sMUb8hE_hour.json` | 96.4 KB | OHLCV hour, limit=1000 x up to 4 pages merged asc, currency=usd, no token param, so base-token price (:3 (traded pool)) |
| `loser/ohlcv/HAUVBmNthCFmG9SRXMvZ1GAXNpU955hkPdSAsC2cx4C8_day.json` | 4.5 KB | OHLCV day, limit=100, currency=usd (JOB (traded pool)) |
| `loser/ohlcv/HAUVBmNthCFmG9SRXMvZ1GAXNpU955hkPdSAsC2cx4C8_hour.json` | 101.9 KB | OHLCV hour, limit=1000 x up to 4 pages merged asc, currency=usd, no token param, so base-token price (JOB (traded pool)) |
| `loser/pnl.json` | 21.8 KB | GET /wallets/{addr}/pnl?networks=solana (all token_stats pages merged) |
| `loser/probe_pools_multi_50.json` | 82.9 KB | GET /pools/multi/{50 pools} |
| `loser/probe_tokens_multi_50.json` | 85.4 KB | GET /tokens/multi/{50 mints}?include=top_pools |
| `loser/tokens/5qaP7oKUqKffwwo5DaEqDoTtsBLMpdbQTxEkCDaTpump/info.json` | 1.6 KB | /tokens/{mint}/info (Max) |
| `loser/tokens/5qaP7oKUqKffwwo5DaEqDoTtsBLMpdbQTxEkCDaTpump/pool_Eoe22HdCa9rhtBwKL6nNZmZxfuzF35xkxobcvfaF1vWQ.json` | 1.7 KB | /pools/{pool} (Max): pool_created_at, reserve_in_usd |
| `loser/tokens/5qaP7oKUqKffwwo5DaEqDoTtsBLMpdbQTxEkCDaTpump/token.json` | 6.1 KB | /tokens/{mint}?include=top_pools (Max), pool_created_at in included[] |
| `loser/tokens/5tCju6YNxHq5zrA6tGndr6F7TK42mpUFmeE31cSFpump/info.json` | 1.7 KB | /tokens/{mint}/info (swordcat) |
| `loser/tokens/5tCju6YNxHq5zrA6tGndr6F7TK42mpUFmeE31cSFpump/pool_8ewuF2o8ACro7fqWepZ3tKhkbBjndZU4Ldk9scRPw83d.json` | 1.7 KB | /pools/{pool} (swordcat): pool_created_at, reserve_in_usd |
| `loser/tokens/5tCju6YNxHq5zrA6tGndr6F7TK42mpUFmeE31cSFpump/token.json` | 6.1 KB | /tokens/{mint}?include=top_pools (swordcat), pool_created_at in included[] |
| `loser/tokens/7fmD1p3jzva28EPP9bPqbDoxZGj5j398yJoE3EVypump/info.json` | 1.5 KB | /tokens/{mint}/info (DUVAL) |
| `loser/tokens/7fmD1p3jzva28EPP9bPqbDoxZGj5j398yJoE3EVypump/pool_CSvKMfrQ2TedEZEDpFSoHbGqxNb1A3w5o2vVM6Y5eoQ5.json` | 1.6 KB | /pools/{pool} (DUVAL): pool_created_at, reserve_in_usd |
| `loser/tokens/7fmD1p3jzva28EPP9bPqbDoxZGj5j398yJoE3EVypump/token.json` | 2.5 KB | /tokens/{mint}?include=top_pools (DUVAL), pool_created_at in included[] |
| `loser/tokens/8bTJDVTG1xPuP4GsaXVKCRrbG4mRehhn5AyFy9yapump/info.json` | 1.5 KB | /tokens/{mint}/info (BERNIE) |
| `loser/tokens/8bTJDVTG1xPuP4GsaXVKCRrbG4mRehhn5AyFy9yapump/pool_4xLT4kT5xznjvtntovKcQZqNa5EN8SodvkR2AQgEH6TX.json` | 1.7 KB | /pools/{pool} (BERNIE): pool_created_at, reserve_in_usd |
| `loser/tokens/8bTJDVTG1xPuP4GsaXVKCRrbG4mRehhn5AyFy9yapump/token.json` | 2.5 KB | /tokens/{mint}?include=top_pools (BERNIE), pool_created_at in included[] |
| `loser/tokens/9Pq7aLAbhDG2tTnS22cm6kuysZVcZpLFE368HWuypump/info.json` | 1.6 KB | /tokens/{mint}/info (JOB) |
| `loser/tokens/9Pq7aLAbhDG2tTnS22cm6kuysZVcZpLFE368HWuypump/pool_HAUVBmNthCFmG9SRXMvZ1GAXNpU955hkPdSAsC2cx4C8.json` | 1.7 KB | /pools/{pool} (JOB): pool_created_at, reserve_in_usd |
| `loser/tokens/9Pq7aLAbhDG2tTnS22cm6kuysZVcZpLFE368HWuypump/token.json` | 6.0 KB | /tokens/{mint}?include=top_pools (JOB), pool_created_at in included[] |
| `loser/tokens/AEiq5qgDmHbbmCvoGYfrxkFLivcnst4BUsXhqbyepump/info.json` | 1.5 KB | /tokens/{mint}/info (GME) |
| `loser/tokens/AEiq5qgDmHbbmCvoGYfrxkFLivcnst4BUsXhqbyepump/pool_3VZn4JsfCsyUCctiNjbWNhSMwHbe4pFE7VLyPdAejsyq.json` | 1.6 KB | /pools/{pool} (GME): pool_created_at, reserve_in_usd |
| `loser/tokens/AEiq5qgDmHbbmCvoGYfrxkFLivcnst4BUsXhqbyepump/token.json` | 2.5 KB | /tokens/{mint}?include=top_pools (GME), pool_created_at in included[] |
| `loser/tokens/AWL7bYYUH3StCYySsyHPb5Gog5VC7SxWrbR3TTHspump/info.json` | 1.4 KB | /tokens/{mint}/info (Māo) |
| `loser/tokens/AWL7bYYUH3StCYySsyHPb5Gog5VC7SxWrbR3TTHspump/pool_3kSopKqpGdR7CeR5BUxUsNFL4TCDQ1ahb1bfrAWH5VKk.json` | 1.6 KB | /pools/{pool} (Māo): pool_created_at, reserve_in_usd |
| `loser/tokens/AWL7bYYUH3StCYySsyHPb5Gog5VC7SxWrbR3TTHspump/token.json` | 2.5 KB | /tokens/{mint}?include=top_pools (Māo), pool_created_at in included[] |
| `loser/tokens/BoRsyzgtFw56gHqWgqb7wL45bMr9vQMF564j1Gvtcash/info.json` | 1.5 KB | /tokens/{mint}/info (CASHTAG) |
| `loser/tokens/BoRsyzgtFw56gHqWgqb7wL45bMr9vQMF564j1Gvtcash/pool_2t1QqxZK2eooiTbibDfv6BVLxepnA7MErc24SRkkBabo.json` | 1.6 KB | /pools/{pool} (CASHTAG): pool_created_at, reserve_in_usd |
| `loser/tokens/BoRsyzgtFw56gHqWgqb7wL45bMr9vQMF564j1Gvtcash/token.json` | 2.5 KB | /tokens/{mint}?include=top_pools (CASHTAG), pool_created_at in included[] |
| `loser/tokens/CjXst5eYUaEByY7tVv6i7kC2m1sc7XCniQbpc95pump/info.json` | 1.4 KB | /tokens/{mint}/info (MIPO) |
| `loser/tokens/CjXst5eYUaEByY7tVv6i7kC2m1sc7XCniQbpc95pump/pool_Ep8Hrzy2fKn8Q1qAjA3kB4TWZhMosNLQ3FYEe2ScxG9n.json` | 1.5 KB | /pools/{pool} (MIPO): pool_created_at, reserve_in_usd |
| `loser/tokens/CjXst5eYUaEByY7tVv6i7kC2m1sc7XCniQbpc95pump/token.json` | 0.8 KB | /tokens/{mint}?include=top_pools (MIPO), pool_created_at in included[] |
| `loser/tokens/FSkyjfqB26u6c2GSgpACrjbxp9yQAR8rutxprVNppump/info.json` | 1.9 KB | /tokens/{mint}/info (:3) |
| `loser/tokens/FSkyjfqB26u6c2GSgpACrjbxp9yQAR8rutxprVNppump/pool_GxYbNxjGR9mEuVzXsGBi2Y78RGkwBMRok4RS9sMUb8hE.json` | 1.7 KB | /pools/{pool} (:3): pool_created_at, reserve_in_usd |
| `loser/tokens/FSkyjfqB26u6c2GSgpACrjbxp9yQAR8rutxprVNppump/token.json` | 2.6 KB | /tokens/{mint}?include=top_pools (:3), pool_created_at in included[] |
| `loser/tokens/HkRQ6Qcadi5yuoNpZdA1Q7yVF3r7LdEmAw1aKkSxpump/info.json` | 1.5 KB | /tokens/{mint}/info (Marvin) |
| `loser/tokens/HkRQ6Qcadi5yuoNpZdA1Q7yVF3r7LdEmAw1aKkSxpump/pool_5dEBrzrm8F8aXNGkDR4qXEwXm11h62sJgPuPJMXHxCta.json` | 1.7 KB | /pools/{pool} (Marvin): pool_created_at, reserve_in_usd |
| `loser/tokens/HkRQ6Qcadi5yuoNpZdA1Q7yVF3r7LdEmAw1aKkSxpump/token.json` | 6.1 KB | /tokens/{mint}?include=top_pools (Marvin), pool_created_at in included[] |
| `loser/tokens/SPCXxcqXj6e5dJDVNovHN8744zkbhM2bYudU45BimGb/info.json` | 1.8 KB | /tokens/{mint}/info (SPCX) |
| `loser/tokens/SPCXxcqXj6e5dJDVNovHN8744zkbhM2bYudU45BimGb/pool_5dEBrzrm8F8aXNGkDR4qXEwXm11h62sJgPuPJMXHxCta.json` | 1.7 KB | /pools/{pool} (SPCX): pool_created_at, reserve_in_usd |
| `loser/tokens/SPCXxcqXj6e5dJDVNovHN8744zkbhM2bYudU45BimGb/pool_FjuBy7jjf9DXj9d3R7cHpvcnoFW2iQxf7F7P3vqx4Jza.json` | 1.7 KB | /pools/{pool} (SPCX): pool_created_at, reserve_in_usd |
| `loser/tokens/SPCXxcqXj6e5dJDVNovHN8744zkbhM2bYudU45BimGb/token.json` | 5.8 KB | /tokens/{mint}?include=top_pools (SPCX), pool_created_at in included[] |
| `loser/tokens/Xs8S1uUs1zvS2p7iwtsG3b6fkhpvmwz4GYU3gWAmWHZ/info.json` | 1.9 KB | /tokens/{mint}/info (QQQx) |
| `loser/tokens/Xs8S1uUs1zvS2p7iwtsG3b6fkhpvmwz4GYU3gWAmWHZ/pool_Ep8Hrzy2fKn8Q1qAjA3kB4TWZhMosNLQ3FYEe2ScxG9n.json` | 1.5 KB | /pools/{pool} (QQQx): pool_created_at, reserve_in_usd |
| `loser/tokens/Xs8S1uUs1zvS2p7iwtsG3b6fkhpvmwz4GYU3gWAmWHZ/pool_GMjGLWzvK75LPetrgAmdeXnvxc4fUuQPwJxeQqTDU1aG.json` | 1.7 KB | /pools/{pool} (QQQx): pool_created_at, reserve_in_usd |
| `loser/tokens/Xs8S1uUs1zvS2p7iwtsG3b6fkhpvmwz4GYU3gWAmWHZ/token.json` | 5.7 KB | /tokens/{mint}?include=top_pools (QQQx), pool_created_at in included[] |
| `loser/tokens/Xsc9qvGR1efVDFGLrVsmkzv3qi45LTBjeUKSPmx9qEh/info.json` | 2.3 KB | /tokens/{mint}/info (NVDAx) |
| `loser/tokens/Xsc9qvGR1efVDFGLrVsmkzv3qi45LTBjeUKSPmx9qEh/pool_49iMatQtoyabsYAQc8GafVq6aeBFVDxSRH44oiatyyw6.json` | 1.8 KB | /pools/{pool} (NVDAx): pool_created_at, reserve_in_usd |
| `loser/tokens/Xsc9qvGR1efVDFGLrVsmkzv3qi45LTBjeUKSPmx9qEh/pool_6WEsHNj3pE5UzjYDfH9foHqz2yWur5vCM4PjVyWtJD58.json` | 1.7 KB | /pools/{pool} (NVDAx): pool_created_at, reserve_in_usd |
| `loser/tokens/Xsc9qvGR1efVDFGLrVsmkzv3qi45LTBjeUKSPmx9qEh/token.json` | 6.1 KB | /tokens/{mint}?include=top_pools (NVDAx), pool_created_at in included[] |
| `loser/tokens/Xsf9mBktVB9BSU5kf4nHxPq5hCBJ2j2ui3ecFGxPRGc/info.json` | 2.2 KB | /tokens/{mint}/info (GMEx) |
| `loser/tokens/Xsf9mBktVB9BSU5kf4nHxPq5hCBJ2j2ui3ecFGxPRGc/pool_3VZn4JsfCsyUCctiNjbWNhSMwHbe4pFE7VLyPdAejsyq.json` | 1.6 KB | /pools/{pool} (GMEx): pool_created_at, reserve_in_usd |
| `loser/tokens/Xsf9mBktVB9BSU5kf4nHxPq5hCBJ2j2ui3ecFGxPRGc/pool_hSQxf9L7Tpwf1PKjWWSbnew2vyTPpGrfWwNa4gq2n2x.json` | 1.7 KB | /pools/{pool} (GMEx): pool_created_at, reserve_in_usd |
| `loser/tokens/Xsf9mBktVB9BSU5kf4nHxPq5hCBJ2j2ui3ecFGxPRGc/token.json` | 5.9 KB | /tokens/{mint}?include=top_pools (GMEx), pool_created_at in included[] |
| `loser/tokens/index.json` | 3.3 KB | Top-15 token list for this wallet: mint, symbol, trade legs, traded pool, top pool |
| `loser/trades.json` | 227.4 KB | All trades, 3 x 30-day windows, cursor-paginated, merged and deduped by id, sorted ascending (include_anomalous=true) |
| `loser/trades.meta.json` | 0.3 KB | Fetch metadata: fetched_at_unix, per-window from/to/rows/pages, request count |
| `loser/transfers.json` | 799.3 KB | GET .../wallets/{addr}/transfers, 3 x 30-day windows, merged and deduped |
| `loser/transfers_probe.json` | 176.7 KB | First transfers response (single page, last 30 days): proves the endpoint works on Solana |
| `mixed/ohlcv/3AnAbajrZK7KfxYaMJPgDfYgjQ6UbrjkbzzVoUi5WM2y_day.json` | 1.9 KB | OHLCV day, limit=100, currency=usd (MI (traded pool)) |
| `mixed/ohlcv/3AnAbajrZK7KfxYaMJPgDfYgjQ6UbrjkbzzVoUi5WM2y_hour.json` | 13.4 KB | OHLCV hour, limit=1000 x up to 4 pages merged asc, currency=usd, no token param, so base-token price (MI (traded pool)) |
| `mixed/ohlcv/3AnAbajrZK7KfxYaMJPgDfYgjQ6UbrjkbzzVoUi5WM2y_hour_tokenparam.json` | 11.0 KB | OHLCV hour with token=<mint> (MI (traded pool)); correct side when the token is the pool quote |
| `mixed/ohlcv/3nLR2KnqC4ZHmPbjJgZCmfKazPjyxZEeqQv77sctcs4P_day.json` | 10.4 KB | OHLCV day, limit=100, currency=usd (WETH (traded pool)) |
| `mixed/ohlcv/3nLR2KnqC4ZHmPbjJgZCmfKazPjyxZEeqQv77sctcs4P_hour.json` | 309.9 KB | OHLCV hour, limit=1000 x up to 4 pages merged asc, currency=usd, no token param, so base-token price (WETH (traded pool)) |
| `mixed/ohlcv/4X1SAtTgzqfyRDu237HxJLtSfTosMHe9EuXNPvRfFbjc_day.json` | 1.6 KB | OHLCV day, limit=100, currency=usd (OpenIndex (traded pool)) |
| `mixed/ohlcv/4X1SAtTgzqfyRDu237HxJLtSfTosMHe9EuXNPvRfFbjc_hour.json` | 32.5 KB | OHLCV hour, limit=1000 x up to 4 pages merged asc, currency=usd, no token param, so base-token price (OpenIndex (traded pool)) |
| `mixed/ohlcv/5icqona3hcAizsKEE19eHYAPffcL9H32o5iAEwW3LbQY_day.json` | 0.5 KB | OHLCV day, limit=100, currency=usd (Fortnite2 (traded pool)) |
| `mixed/ohlcv/5icqona3hcAizsKEE19eHYAPffcL9H32o5iAEwW3LbQY_hour.json` | 3.4 KB | OHLCV hour, limit=1000 x up to 4 pages merged asc, currency=usd, no token param, so base-token price (Fortnite2 (traded pool)) |
| `mixed/ohlcv/6ZupZ88kKBbLos7SHfeehBrNQogyV5Zj1Pzh9DTP5NDa_day.json` | 1.6 KB | OHLCV day, limit=100, currency=usd (RIZZMAS3 (traded pool)) |
| `mixed/ohlcv/6ZupZ88kKBbLos7SHfeehBrNQogyV5Zj1Pzh9DTP5NDa_hour.json` | 27.4 KB | OHLCV hour, limit=1000 x up to 4 pages merged asc, currency=usd, no token param, so base-token price (RIZZMAS3 (traded pool)) |
| `mixed/ohlcv/6jozJ4s8nA3pUZbXC3AEvqcVUG9PLj4SvAdNxYTAtZHD_day.json` | 1.1 KB | OHLCV day, limit=100, currency=usd (Pinky (traded pool)) |
| `mixed/ohlcv/6jozJ4s8nA3pUZbXC3AEvqcVUG9PLj4SvAdNxYTAtZHD_hour.json` | 10.9 KB | OHLCV hour, limit=1000 x up to 4 pages merged asc, currency=usd, no token param, so base-token price (Pinky (traded pool)) |
| `mixed/ohlcv/6qUUCwD9fyRafora8XVmdApQBxCkbUiZTMkcYD47rWsS_day.json` | 7.0 KB | OHLCV day, limit=100, currency=usd (PQC (traded pool)) |
| `mixed/ohlcv/6qUUCwD9fyRafora8XVmdApQBxCkbUiZTMkcYD47rWsS_hour.json` | 144.4 KB | OHLCV hour, limit=1000 x up to 4 pages merged asc, currency=usd, no token param, so base-token price (PQC (traded pool)) |
| `mixed/ohlcv/77bGJzS6ifrusFjvoxSYAm4cRJrRivCSPU9cB7XFzeBe_day.json` | 1.9 KB | OHLCV day, limit=100, currency=usd (AMC (traded pool)) |
| `mixed/ohlcv/77bGJzS6ifrusFjvoxSYAm4cRJrRivCSPU9cB7XFzeBe_hour.json` | 32.1 KB | OHLCV hour, limit=1000 x up to 4 pages merged asc, currency=usd, no token param, so base-token price (AMC (traded pool)) |
| `mixed/ohlcv/77bGJzS6ifrusFjvoxSYAm4cRJrRivCSPU9cB7XFzeBe_hour_tokenparam.json` | 26.9 KB | OHLCV hour with token=<mint> (AMC (traded pool)); correct side when the token is the pool quote |
| `mixed/ohlcv/A4CdRzLvc1Cagvw823ZJTw5h5dvjXyBWxvsiJfoy2iV1_day.json` | 1.6 KB | OHLCV day, limit=100, currency=usd (PUMP (traded pool)) |
| `mixed/ohlcv/A4CdRzLvc1Cagvw823ZJTw5h5dvjXyBWxvsiJfoy2iV1_hour.json` | 6.8 KB | OHLCV hour, limit=1000 x up to 4 pages merged asc, currency=usd, no token param, so base-token price (PUMP (traded pool)) |
| `mixed/ohlcv/A4CdRzLvc1Cagvw823ZJTw5h5dvjXyBWxvsiJfoy2iV1_hour_tokenparam.json` | 6.3 KB | OHLCV hour with token=<mint> (PUMP (traded pool)); correct side when the token is the pool quote |
| `mixed/ohlcv/APaCfmgwzyFWtbykfWLC28FgHxkzFHt54LVucTBkKTac_day.json` | 0.7 KB | OHLCV day, limit=100, currency=usd (SOLBRO (traded pool)) |
| `mixed/ohlcv/APaCfmgwzyFWtbykfWLC28FgHxkzFHt54LVucTBkKTac_hour.json` | 11.8 KB | OHLCV hour, limit=1000 x up to 4 pages merged asc, currency=usd, no token param, so base-token price (SOLBRO (traded pool)) |
| `mixed/ohlcv/D7DPzy1DjHdHzMN57Kcu3WDu2zT37ffTUdmT7KxApRrA_day.json` | 0.4 KB | OHLCV day, limit=100, currency=usd (Jellykit (traded pool)) |
| `mixed/ohlcv/D7DPzy1DjHdHzMN57Kcu3WDu2zT37ffTUdmT7KxApRrA_hour.json` | 4.1 KB | OHLCV hour, limit=1000 x up to 4 pages merged asc, currency=usd, no token param, so base-token price (Jellykit (traded pool)) |
| `mixed/ohlcv/DjbLtX1HRGZZrJgJ7CwTX6SN3D7tBLiytkGwomBUwTVB_day.json` | 1.9 KB | OHLCV day, limit=100, currency=usd (FIONA (traded pool)) |
| `mixed/ohlcv/DjbLtX1HRGZZrJgJ7CwTX6SN3D7tBLiytkGwomBUwTVB_hour.json` | 39.0 KB | OHLCV hour, limit=1000 x up to 4 pages merged asc, currency=usd, no token param, so base-token price (FIONA (traded pool)) |
| `mixed/ohlcv/GWJ7WPjYasj187GNMtL1G3DNrPjJkvxuM3ihSNZ1wsee_day.json` | 1.8 KB | OHLCV day, limit=100, currency=usd (PENNY (traded pool)) |
| `mixed/ohlcv/GWJ7WPjYasj187GNMtL1G3DNrPjJkvxuM3ihSNZ1wsee_hour.json` | 26.1 KB | OHLCV hour, limit=1000 x up to 4 pages merged asc, currency=usd, no token param, so base-token price (PENNY (traded pool)) |
| `mixed/pnl.json` | 33.4 KB | GET /wallets/{addr}/pnl?networks=solana (all token_stats pages merged) |
| `mixed/probe_liquidity_events.json` | 0.1 KB | liquidity_events response for one pool (empty) |
| `mixed/tokens/7K52aYQW9rWGjwZmQ7o2d1P6E7bji6hSMsqaLy5EcxLh/info.json` | 1.6 KB | /tokens/{mint}/info (PQC) |
| `mixed/tokens/7K52aYQW9rWGjwZmQ7o2d1P6E7bji6hSMsqaLy5EcxLh/pool_6qUUCwD9fyRafora8XVmdApQBxCkbUiZTMkcYD47rWsS.json` | 1.8 KB | /pools/{pool} (PQC): pool_created_at, reserve_in_usd |
| `mixed/tokens/7K52aYQW9rWGjwZmQ7o2d1P6E7bji6hSMsqaLy5EcxLh/token.json` | 6.2 KB | /tokens/{mint}?include=top_pools (PQC), pool_created_at in included[] |
| `mixed/tokens/7vfCXTUXx5WJV5JADk17DUJ4ksgau7utNKj4b963voxs/info.json` | 1.4 KB | /tokens/{mint}/info (WETH) |
| `mixed/tokens/7vfCXTUXx5WJV5JADk17DUJ4ksgau7utNKj4b963voxs/pool_3nLR2KnqC4ZHmPbjJgZCmfKazPjyxZEeqQv77sctcs4P.json` | 1.7 KB | /pools/{pool} (WETH): pool_created_at, reserve_in_usd |
| `mixed/tokens/7vfCXTUXx5WJV5JADk17DUJ4ksgau7utNKj4b963voxs/pool_HktfL7iwGKT5QHjywQkcDnZXScoh811k7akrMZJkCcEF.json` | 1.7 KB | /pools/{pool} (WETH): pool_created_at, reserve_in_usd |
| `mixed/tokens/7vfCXTUXx5WJV5JADk17DUJ4ksgau7utNKj4b963voxs/token.json` | 5.8 KB | /tokens/{mint}?include=top_pools (WETH), pool_created_at in included[] |
| `mixed/tokens/8fWsV1u1SYcN358tSA6dyTjfpmaQTziftcHwKBFSpump/info.json` | 1.4 KB | /tokens/{mint}/info (PENNY) |
| `mixed/tokens/8fWsV1u1SYcN358tSA6dyTjfpmaQTziftcHwKBFSpump/pool_GWJ7WPjYasj187GNMtL1G3DNrPjJkvxuM3ihSNZ1wsee.json` | 1.7 KB | /pools/{pool} (PENNY): pool_created_at, reserve_in_usd |
| `mixed/tokens/8fWsV1u1SYcN358tSA6dyTjfpmaQTziftcHwKBFSpump/token.json` | 2.5 KB | /tokens/{mint}?include=top_pools (PENNY), pool_created_at in included[] |
| `mixed/tokens/95ETjH9xbUUqyFZjQgv3NyfHVcBDEitE5zKvHjHkyQ9M/info.json` | 1.5 KB | /tokens/{mint}/info (MI) |
| `mixed/tokens/95ETjH9xbUUqyFZjQgv3NyfHVcBDEitE5zKvHjHkyQ9M/pool_3AnAbajrZK7KfxYaMJPgDfYgjQ6UbrjkbzzVoUi5WM2y.json` | 1.6 KB | /pools/{pool} (MI): pool_created_at, reserve_in_usd |
| `mixed/tokens/95ETjH9xbUUqyFZjQgv3NyfHVcBDEitE5zKvHjHkyQ9M/token.json` | 4.1 KB | /tokens/{mint}?include=top_pools (MI), pool_created_at in included[] |
| `mixed/tokens/AMC1qwR9KhiyrQBRPrxnfo4JfMeMZqEBvt5tgTytNNoc/info.json` | 2.0 KB | /tokens/{mint}/info (AMC) |
| `mixed/tokens/AMC1qwR9KhiyrQBRPrxnfo4JfMeMZqEBvt5tgTytNNoc/pool_77bGJzS6ifrusFjvoxSYAm4cRJrRivCSPU9cB7XFzeBe.json` | 1.7 KB | /pools/{pool} (AMC): pool_created_at, reserve_in_usd |
| `mixed/tokens/AMC1qwR9KhiyrQBRPrxnfo4JfMeMZqEBvt5tgTytNNoc/pool_Crq38vJWRE7tB4iABufAATTh6QUKaidQtMDueiJkGoX4.json` | 1.7 KB | /pools/{pool} (AMC): pool_created_at, reserve_in_usd |
| `mixed/tokens/AMC1qwR9KhiyrQBRPrxnfo4JfMeMZqEBvt5tgTytNNoc/token.json` | 5.9 KB | /tokens/{mint}?include=top_pools (AMC), pool_created_at in included[] |
| `mixed/tokens/Ag6hKhaYos8a2taqpq1nrqD9B4ArtFN3Nny6tuEZpump/info.json` | 1.6 KB | /tokens/{mint}/info (Pinky) |
| `mixed/tokens/Ag6hKhaYos8a2taqpq1nrqD9B4ArtFN3Nny6tuEZpump/pool_6jozJ4s8nA3pUZbXC3AEvqcVUG9PLj4SvAdNxYTAtZHD.json` | 1.6 KB | /pools/{pool} (Pinky): pool_created_at, reserve_in_usd |
| `mixed/tokens/Ag6hKhaYos8a2taqpq1nrqD9B4ArtFN3Nny6tuEZpump/token.json` | 2.5 KB | /tokens/{mint}?include=top_pools (Pinky), pool_created_at in included[] |
| `mixed/tokens/As3rxG4S3zAfWiKfxdJmZNP2YERkif94yio9MZ7Jpump/info.json` | 1.6 KB | /tokens/{mint}/info (Jellykit) |
| `mixed/tokens/As3rxG4S3zAfWiKfxdJmZNP2YERkif94yio9MZ7Jpump/pool_D7DPzy1DjHdHzMN57Kcu3WDu2zT37ffTUdmT7KxApRrA.json` | 1.7 KB | /pools/{pool} (Jellykit): pool_created_at, reserve_in_usd |
| `mixed/tokens/As3rxG4S3zAfWiKfxdJmZNP2YERkif94yio9MZ7Jpump/pool_uGJxymSRLaYrFMk2PKM4x9Q2oCFmYt3cKaQDvtcjwBU.json` | 1.8 KB | /pools/{pool} (Jellykit): pool_created_at, reserve_in_usd |
| `mixed/tokens/As3rxG4S3zAfWiKfxdJmZNP2YERkif94yio9MZ7Jpump/token.json` | 6.2 KB | /tokens/{mint}?include=top_pools (Jellykit), pool_created_at in included[] |
| `mixed/tokens/B34nXKzCgsJb9ChLuSHPRpXLE3WFSWyeT8Cqkzzmpump/info.json` | 1.6 KB | /tokens/{mint}/info (FIONA) |
| `mixed/tokens/B34nXKzCgsJb9ChLuSHPRpXLE3WFSWyeT8Cqkzzmpump/pool_DjbLtX1HRGZZrJgJ7CwTX6SN3D7tBLiytkGwomBUwTVB.json` | 1.7 KB | /pools/{pool} (FIONA): pool_created_at, reserve_in_usd |
| `mixed/tokens/B34nXKzCgsJb9ChLuSHPRpXLE3WFSWyeT8Cqkzzmpump/token.json` | 6.2 KB | /tokens/{mint}?include=top_pools (FIONA), pool_created_at in included[] |
| `mixed/tokens/BQcV4Ryfu9bZK8egAF89AhkojdJqAaDt4xTFwUQ2pump/info.json` | 1.4 KB | /tokens/{mint}/info (RIZZMAS3) |
| `mixed/tokens/BQcV4Ryfu9bZK8egAF89AhkojdJqAaDt4xTFwUQ2pump/pool_6ZupZ88kKBbLos7SHfeehBrNQogyV5Zj1Pzh9DTP5NDa.json` | 1.6 KB | /pools/{pool} (RIZZMAS3): pool_created_at, reserve_in_usd |
| `mixed/tokens/BQcV4Ryfu9bZK8egAF89AhkojdJqAaDt4xTFwUQ2pump/token.json` | 2.5 KB | /tokens/{mint}?include=top_pools (RIZZMAS3), pool_created_at in included[] |
| `mixed/tokens/FsptCEtQKEefuPXt78Pe7L2xXLdeB2YuCeiJxWh3pump/info.json` | 1.5 KB | /tokens/{mint}/info (SOLBRO) |
| `mixed/tokens/FsptCEtQKEefuPXt78Pe7L2xXLdeB2YuCeiJxWh3pump/pool_APaCfmgwzyFWtbykfWLC28FgHxkzFHt54LVucTBkKTac.json` | 1.7 KB | /pools/{pool} (SOLBRO): pool_created_at, reserve_in_usd |
| `mixed/tokens/FsptCEtQKEefuPXt78Pe7L2xXLdeB2YuCeiJxWh3pump/token.json` | 5.9 KB | /tokens/{mint}?include=top_pools (SOLBRO), pool_created_at in included[] |
| `mixed/tokens/FuKY3dk7QmpbDdQRjzbjB3G6PiCuqKNvN4dAWDpwpump/info.json` | 1.5 KB | /tokens/{mint}/info (OpenIndex) |
| `mixed/tokens/FuKY3dk7QmpbDdQRjzbjB3G6PiCuqKNvN4dAWDpwpump/pool_4X1SAtTgzqfyRDu237HxJLtSfTosMHe9EuXNPvRfFbjc.json` | 1.7 KB | /pools/{pool} (OpenIndex): pool_created_at, reserve_in_usd |
| `mixed/tokens/FuKY3dk7QmpbDdQRjzbjB3G6PiCuqKNvN4dAWDpwpump/token.json` | 4.3 KB | /tokens/{mint}?include=top_pools (OpenIndex), pool_created_at in included[] |
| `mixed/tokens/Ht6NzHQ2fhsbV8DFBEGuQcWRoTroNcuLrhY8JdNU4wvw/info.json` | 1.5 KB | /tokens/{mint}/info (Fortnite2) |
| `mixed/tokens/Ht6NzHQ2fhsbV8DFBEGuQcWRoTroNcuLrhY8JdNU4wvw/pool_14DejFkUPjarfbKZvj6KJzpSLH2xxir8kyg6g2zn59R9.json` | 1.7 KB | /pools/{pool} (Fortnite2): pool_created_at, reserve_in_usd |
| `mixed/tokens/Ht6NzHQ2fhsbV8DFBEGuQcWRoTroNcuLrhY8JdNU4wvw/pool_5icqona3hcAizsKEE19eHYAPffcL9H32o5iAEwW3LbQY.json` | 1.5 KB | /pools/{pool} (Fortnite2): pool_created_at, reserve_in_usd |
| `mixed/tokens/Ht6NzHQ2fhsbV8DFBEGuQcWRoTroNcuLrhY8JdNU4wvw/token.json` | 6.0 KB | /tokens/{mint}?include=top_pools (Fortnite2), pool_created_at in included[] |
| `mixed/tokens/J7bLsZcpkfky92ir8k36Munz91nHKtcDNhDy8d3Qpump/info.json` | 1.6 KB | /tokens/{mint}/info (AMC) |
| `mixed/tokens/J7bLsZcpkfky92ir8k36Munz91nHKtcDNhDy8d3Qpump/pool_77bGJzS6ifrusFjvoxSYAm4cRJrRivCSPU9cB7XFzeBe.json` | 1.7 KB | /pools/{pool} (AMC): pool_created_at, reserve_in_usd |
| `mixed/tokens/J7bLsZcpkfky92ir8k36Munz91nHKtcDNhDy8d3Qpump/token.json` | 2.5 KB | /tokens/{mint}?include=top_pools (AMC), pool_created_at in included[] |
| `mixed/tokens/XsqE9cRRpzxcGKDXj1BJ7Xmg4GRhZoyY1KpmGSxAWT2/info.json` | 2.2 KB | /tokens/{mint}/info (MCDx) |
| `mixed/tokens/XsqE9cRRpzxcGKDXj1BJ7Xmg4GRhZoyY1KpmGSxAWT2/pool_3AnAbajrZK7KfxYaMJPgDfYgjQ6UbrjkbzzVoUi5WM2y.json` | 1.6 KB | /pools/{pool} (MCDx): pool_created_at, reserve_in_usd |
| `mixed/tokens/XsqE9cRRpzxcGKDXj1BJ7Xmg4GRhZoyY1KpmGSxAWT2/pool_5MGvNj9RNKNmzwp1LtZuQkZonEYtKJ3JuiyNQEUU2DsF.json` | 1.7 KB | /pools/{pool} (MCDx): pool_created_at, reserve_in_usd |
| `mixed/tokens/XsqE9cRRpzxcGKDXj1BJ7Xmg4GRhZoyY1KpmGSxAWT2/token.json` | 5.8 KB | /tokens/{mint}?include=top_pools (MCDx), pool_created_at in included[] |
| `mixed/tokens/index.json` | 3.4 KB | Top-15 token list for this wallet: mint, symbol, trade legs, traded pool, top pool |
| `mixed/tokens/pumpCmXqMfrsAkQ5r49WcJnRayYRqmXz6ae8H7H9Dfn/info.json` | 1.5 KB | /tokens/{mint}/info (PUMP) |
| `mixed/tokens/pumpCmXqMfrsAkQ5r49WcJnRayYRqmXz6ae8H7H9Dfn/pool_2uF4Xh61rDwxnG9woyxsVQP7zuA6kLFpb3NvnRQeoiSd.json` | 1.8 KB | /pools/{pool} (PUMP): pool_created_at, reserve_in_usd |
| `mixed/tokens/pumpCmXqMfrsAkQ5r49WcJnRayYRqmXz6ae8H7H9Dfn/pool_A4CdRzLvc1Cagvw823ZJTw5h5dvjXyBWxvsiJfoy2iV1.json` | 1.6 KB | /pools/{pool} (PUMP): pool_created_at, reserve_in_usd |
| `mixed/tokens/pumpCmXqMfrsAkQ5r49WcJnRayYRqmXz6ae8H7H9Dfn/token.json` | 6.1 KB | /tokens/{mint}?include=top_pools (PUMP), pool_created_at in included[] |
| `mixed/trades.json` | 287.4 KB | All trades, 3 x 30-day windows, cursor-paginated, merged and deduped by id, sorted ascending (include_anomalous=true) |
| `mixed/trades.meta.json` | 0.3 KB | Fetch metadata: fetched_at_unix, per-window from/to/rows/pages, request count |
| `mixed/transfers.json` | 1.3 MB | GET .../wallets/{addr}/transfers, 3 x 30-day windows, merged and deduped |
| `mixed/transfers_probe.json` | 180.7 KB | First transfers response (single page, last 30 days): proves the endpoint works on Solana |
| `stress/history_depth_probe.json` | 0.4 KB | Trade history depth probe: windows 90-240 days back (rows per window) |
| `stress/ohlcv/2nJjE2ba3iGtefN4UNM1KN5FdYCwssU4Bzhc8URceqh6_day.json` | 11.2 KB | OHLCV day, limit=100, currency=usd (JitoSOL (traded pool)) |
| `stress/ohlcv/2nJjE2ba3iGtefN4UNM1KN5FdYCwssU4Bzhc8URceqh6_hour.json` | 331.6 KB | OHLCV hour, limit=1000 x up to 4 pages merged asc, currency=usd, no token param, so base-token price (JitoSOL (traded pool)) |
| `stress/ohlcv/2nJjE2ba3iGtefN4UNM1KN5FdYCwssU4Bzhc8URceqh6_hour_tokenparam.json` | 308.4 KB | OHLCV hour with token=<mint> (JitoSOL (traded pool)); correct side when the token is the pool quote |
| `stress/ohlcv/3BRFxaZBNVwz5FmYCLWjEcozJws1enVzsJvtaCY1oQH5_day.json` | 6.7 KB | OHLCV day, limit=100, currency=usd (cbBTC (traded pool)) |
| `stress/ohlcv/3BRFxaZBNVwz5FmYCLWjEcozJws1enVzsJvtaCY1oQH5_hour.json` | 156.5 KB | OHLCV hour, limit=1000 x up to 4 pages merged asc, currency=usd, no token param, so base-token price (cbBTC (traded pool)) |
| `stress/ohlcv/3BRFxaZBNVwz5FmYCLWjEcozJws1enVzsJvtaCY1oQH5_hour_tokenparam.json` | 153.6 KB | OHLCV hour with token=<mint> (cbBTC (traded pool)); correct side when the token is the pool quote |
| `stress/ohlcv/3ndjN1nJVUKGrJBc1hhVpER6kWTZKHdyDrPyCJyX3CXK_day.json` | 11.2 KB | OHLCV day, limit=100, currency=usd (KMNO (traded pool)) |
| `stress/ohlcv/3ndjN1nJVUKGrJBc1hhVpER6kWTZKHdyDrPyCJyX3CXK_hour.json` | 331.8 KB | OHLCV hour, limit=1000 x up to 4 pages merged asc, currency=usd, no token param, so base-token price (KMNO (traded pool)) |
| `stress/ohlcv/4FXYufEqW2iFMLdfq5Z6PyvKHXrXT5nsNfWN92hTAbuw_day.json` | 10.5 KB | OHLCV day, limit=100, currency=usd (CASH (traded pool)) |
| `stress/ohlcv/4FXYufEqW2iFMLdfq5Z6PyvKHXrXT5nsNfWN92hTAbuw_hour.json` | 298.1 KB | OHLCV hour, limit=1000 x up to 4 pages merged asc, currency=usd, no token param, so base-token price (CASH (traded pool)) |
| `stress/ohlcv/4tgA77vUnDaTADqGJYhJYT1Qf8nnukxFGohoXR3tzPau_day.json` | 10.6 KB | OHLCV day, limit=100, currency=usd (JupUSD (traded pool)) |
| `stress/ohlcv/4tgA77vUnDaTADqGJYhJYT1Qf8nnukxFGohoXR3tzPau_hour.json` | 208.6 KB | OHLCV hour, limit=1000 x up to 4 pages merged asc, currency=usd, no token param, so base-token price (JupUSD (traded pool)) |
| `stress/ohlcv/5KqohoeGjTjyHAFJJywK4J7fkFuK82PfMyuseGgLKZu2_day.json` | 10.6 KB | OHLCV day, limit=100, currency=usd (USDG (traded pool)) |
| `stress/ohlcv/5KqohoeGjTjyHAFJJywK4J7fkFuK82PfMyuseGgLKZu2_hour.json` | 312.3 KB | OHLCV hour, limit=1000 x up to 4 pages merged asc, currency=usd, no token param, so base-token price (USDG (traded pool)) |
| `stress/ohlcv/6CcaffJkS4tCaNEgcgVeiEJ6YXiqFfMTwqW4SKtwpfpS_day.json` | 8.3 KB | OHLCV day, limit=100, currency=usd (ZEC (traded pool)) |
| `stress/ohlcv/6CcaffJkS4tCaNEgcgVeiEJ6YXiqFfMTwqW4SKtwpfpS_hour.json` | 194.5 KB | OHLCV hour, limit=1000 x up to 4 pages merged asc, currency=usd, no token param, so base-token price (ZEC (traded pool)) |
| `stress/ohlcv/8QaXeHBrShJTdtN1rWCccBxpSVvKksQ2PCu5nufb2zbk_day.json` | 12.8 KB | OHLCV day, limit=100, currency=usd (Bonk (traded pool)) |
| `stress/ohlcv/8QaXeHBrShJTdtN1rWCccBxpSVvKksQ2PCu5nufb2zbk_hour.json` | 379.6 KB | OHLCV hour, limit=1000 x up to 4 pages merged asc, currency=usd, no token param, so base-token price (Bonk (traded pool)) |
| `stress/ohlcv/9Vh6fqJjDkqSTZ8bDXseVxGb2yQEMkEhhtte2anQCHSf_day.json` | 10.6 KB | OHLCV day, limit=100, currency=usd (PYUSD (traded pool)) |
| `stress/ohlcv/9Vh6fqJjDkqSTZ8bDXseVxGb2yQEMkEhhtte2anQCHSf_hour.json` | 312.7 KB | OHLCV hour, limit=1000 x up to 4 pages merged asc, currency=usd, no token param, so base-token price (PYUSD (traded pool)) |
| `stress/ohlcv/A59MtPWamLSFb4o6fLWprNAsmJbMSxQ3yKBoZcsXDCmk_day.json` | 10.2 KB | OHLCV day, limit=100, currency=usd (WETH (traded pool)) |
| `stress/ohlcv/A59MtPWamLSFb4o6fLWprNAsmJbMSxQ3yKBoZcsXDCmk_hour.json` | 301.7 KB | OHLCV hour, limit=1000 x up to 4 pages merged asc, currency=usd, no token param, so base-token price (WETH (traded pool)) |
| `stress/ohlcv/AqJ5JYNb7ApkJwvbuXxPnTtKeuizjvC1s2fkp382y9LC_day.json` | 10.5 KB | OHLCV day, limit=100, currency=usd (mSOL (traded pool)) |
| `stress/ohlcv/AqJ5JYNb7ApkJwvbuXxPnTtKeuizjvC1s2fkp382y9LC_hour.json` | 311.1 KB | OHLCV hour, limit=1000 x up to 4 pages merged asc, currency=usd, no token param, so base-token price (mSOL (traded pool)) |
| `stress/ohlcv/DyzGYEhdgSn5EEUt4XXviavZ7v7SV2YGrYV8HX3Aw5XT_day.json` | 10.2 KB | OHLCV day, limit=100, currency=usd (USD1 (traded pool)) |
| `stress/ohlcv/DyzGYEhdgSn5EEUt4XXviavZ7v7SV2YGrYV8HX3Aw5XT_hour.json` | 176.5 KB | OHLCV hour, limit=1000 x up to 4 pages merged asc, currency=usd, no token param, so base-token price (USD1 (traded pool)) |
| `stress/ohlcv/DyzGYEhdgSn5EEUt4XXviavZ7v7SV2YGrYV8HX3Aw5XT_hour_tokenparam.json` | 183.5 KB | OHLCV hour with token=<mint> (USD1 (traded pool)); correct side when the token is the pool quote |
| `stress/ohlcv/G7ixPyiyNeggVf1VanSetFMNbVuVCPtimJmd9axfQqng_day.json` | 10.3 KB | OHLCV day, limit=100, currency=usd (JLP (traded pool)) |
| `stress/ohlcv/G7ixPyiyNeggVf1VanSetFMNbVuVCPtimJmd9axfQqng_hour.json` | 191.9 KB | OHLCV hour, limit=1000 x up to 4 pages merged asc, currency=usd, no token param, so base-token price (JLP (traded pool)) |
| `stress/ohlcv/GLfJcQZgtLV2QyEBxmNNZ75uJFG1VRiLiki8PfcTZQjW_day.json` | 10.2 KB | OHLCV day, limit=100, currency=usd (WBTC (traded pool)) |
| `stress/ohlcv/GLfJcQZgtLV2QyEBxmNNZ75uJFG1VRiLiki8PfcTZQjW_hour.json` | 300.8 KB | OHLCV hour, limit=1000 x up to 4 pages merged asc, currency=usd, no token param, so base-token price (WBTC (traded pool)) |
| `stress/ohlcv/GLfJcQZgtLV2QyEBxmNNZ75uJFG1VRiLiki8PfcTZQjW_hour_tokenparam.json` | 302.4 KB | OHLCV hour with token=<mint> (WBTC (traded pool)); correct side when the token is the pool quote |
| `stress/pnl.json` | 16.0 KB | GET /wallets/{addr}/pnl?networks=solana (all token_stats pages merged) |
| `stress/tokens/27G8MtK7VtTcCHkpASjSDdkWWYfoqT6ggEuKidVJidD4/info.json` | 1.4 KB | /tokens/{mint}/info (JLP) |
| `stress/tokens/27G8MtK7VtTcCHkpASjSDdkWWYfoqT6ggEuKidVJidD4/pool_6a3m2EgFFKfsFuQtP4LJJXPcAe3TQYXNyHUjjZpUxYgd.json` | 1.7 KB | /pools/{pool} (JLP): pool_created_at, reserve_in_usd |
| `stress/tokens/27G8MtK7VtTcCHkpASjSDdkWWYfoqT6ggEuKidVJidD4/pool_G7ixPyiyNeggVf1VanSetFMNbVuVCPtimJmd9axfQqng.json` | 1.6 KB | /pools/{pool} (JLP): pool_created_at, reserve_in_usd |
| `stress/tokens/27G8MtK7VtTcCHkpASjSDdkWWYfoqT6ggEuKidVJidD4/token.json` | 6.0 KB | /tokens/{mint}?include=top_pools (JLP), pool_created_at in included[] |
| `stress/tokens/2b1kV6DkPAnxd5ixfnxCpjxmKwqjjaYmCZfHsFu24GXo/info.json` | 1.6 KB | /tokens/{mint}/info (PYUSD) |
| `stress/tokens/2b1kV6DkPAnxd5ixfnxCpjxmKwqjjaYmCZfHsFu24GXo/pool_9Vh6fqJjDkqSTZ8bDXseVxGb2yQEMkEhhtte2anQCHSf.json` | 1.7 KB | /pools/{pool} (PYUSD): pool_created_at, reserve_in_usd |
| `stress/tokens/2b1kV6DkPAnxd5ixfnxCpjxmKwqjjaYmCZfHsFu24GXo/pool_9tXiuRRw7kbejLhZXtxDxYs2REe43uH2e7k1kocgdM9B.json` | 1.7 KB | /pools/{pool} (PYUSD): pool_created_at, reserve_in_usd |
| `stress/tokens/2b1kV6DkPAnxd5ixfnxCpjxmKwqjjaYmCZfHsFu24GXo/token.json` | 5.9 KB | /tokens/{mint}?include=top_pools (PYUSD), pool_created_at in included[] |
| `stress/tokens/2u1tszSeqZ3qBWF3uNGPFc8TzMk2tdiwknnRMWGWjGWH/info.json` | 2.9 KB | /tokens/{mint}/info (USDG) |
| `stress/tokens/2u1tszSeqZ3qBWF3uNGPFc8TzMk2tdiwknnRMWGWjGWH/pool_5KqohoeGjTjyHAFJJywK4J7fkFuK82PfMyuseGgLKZu2.json` | 1.7 KB | /pools/{pool} (USDG): pool_created_at, reserve_in_usd |
| `stress/tokens/2u1tszSeqZ3qBWF3uNGPFc8TzMk2tdiwknnRMWGWjGWH/pool_9RqDTfwCx2SgxsvKpspQHc38HUo3B6hRd3oR9JR966Ps.json` | 1.7 KB | /pools/{pool} (USDG): pool_created_at, reserve_in_usd |
| `stress/tokens/2u1tszSeqZ3qBWF3uNGPFc8TzMk2tdiwknnRMWGWjGWH/token.json` | 5.8 KB | /tokens/{mint}?include=top_pools (USDG), pool_created_at in included[] |
| `stress/tokens/3NZ9JMVBmGAqocybic2c7LQCJScmgsAZ6vQqTDzcqmJh/info.json` | 1.4 KB | /tokens/{mint}/info (WBTC) |
| `stress/tokens/3NZ9JMVBmGAqocybic2c7LQCJScmgsAZ6vQqTDzcqmJh/pool_B5EwJVDuAauzUEEdwvbuXzbFFgEYnUqqS37TUM1c4PQA.json` | 1.7 KB | /pools/{pool} (WBTC): pool_created_at, reserve_in_usd |
| `stress/tokens/3NZ9JMVBmGAqocybic2c7LQCJScmgsAZ6vQqTDzcqmJh/pool_GLfJcQZgtLV2QyEBxmNNZ75uJFG1VRiLiki8PfcTZQjW.json` | 1.7 KB | /pools/{pool} (WBTC): pool_created_at, reserve_in_usd |
| `stress/tokens/3NZ9JMVBmGAqocybic2c7LQCJScmgsAZ6vQqTDzcqmJh/token.json` | 5.9 KB | /tokens/{mint}?include=top_pools (WBTC), pool_created_at in included[] |
| `stress/tokens/7vfCXTUXx5WJV5JADk17DUJ4ksgau7utNKj4b963voxs/info.json` | 1.4 KB | /tokens/{mint}/info (WETH) |
| `stress/tokens/7vfCXTUXx5WJV5JADk17DUJ4ksgau7utNKj4b963voxs/pool_A59MtPWamLSFb4o6fLWprNAsmJbMSxQ3yKBoZcsXDCmk.json` | 1.7 KB | /pools/{pool} (WETH): pool_created_at, reserve_in_usd |
| `stress/tokens/7vfCXTUXx5WJV5JADk17DUJ4ksgau7utNKj4b963voxs/pool_HktfL7iwGKT5QHjywQkcDnZXScoh811k7akrMZJkCcEF.json` | 1.7 KB | /pools/{pool} (WETH): pool_created_at, reserve_in_usd |
| `stress/tokens/7vfCXTUXx5WJV5JADk17DUJ4ksgau7utNKj4b963voxs/token.json` | 5.9 KB | /tokens/{mint}?include=top_pools (WETH), pool_created_at in included[] |
| `stress/tokens/A7bdiYdS5GjqGFtxf17ppRHtDKPkkRqbKtR27dxvQXaS/info.json` | 1.3 KB | /tokens/{mint}/info (ZEC) |
| `stress/tokens/A7bdiYdS5GjqGFtxf17ppRHtDKPkkRqbKtR27dxvQXaS/pool_6CcaffJkS4tCaNEgcgVeiEJ6YXiqFfMTwqW4SKtwpfpS.json` | 1.7 KB | /pools/{pool} (ZEC): pool_created_at, reserve_in_usd |
| `stress/tokens/A7bdiYdS5GjqGFtxf17ppRHtDKPkkRqbKtR27dxvQXaS/pool_GTHKH8s82ZR8GTSFZ1dUu6wfdxhy59wpMShxzG5zjiPm.json` | 1.7 KB | /pools/{pool} (ZEC): pool_created_at, reserve_in_usd |
| `stress/tokens/A7bdiYdS5GjqGFtxf17ppRHtDKPkkRqbKtR27dxvQXaS/token.json` | 5.9 KB | /tokens/{mint}?include=top_pools (ZEC), pool_created_at in included[] |
| `stress/tokens/CASHx9KJUStyftLFWGvEVf59SGeG9sh5FfcnZMVPCASH/info.json` | 1.4 KB | /tokens/{mint}/info (CASH) |
| `stress/tokens/CASHx9KJUStyftLFWGvEVf59SGeG9sh5FfcnZMVPCASH/pool_3wijQvPKm6jHQrAkfPpok5o8WjCWPm1DGG17NmeW8q1w.json` | 1.7 KB | /pools/{pool} (CASH): pool_created_at, reserve_in_usd |
| `stress/tokens/CASHx9KJUStyftLFWGvEVf59SGeG9sh5FfcnZMVPCASH/pool_4FXYufEqW2iFMLdfq5Z6PyvKHXrXT5nsNfWN92hTAbuw.json` | 1.7 KB | /pools/{pool} (CASH): pool_created_at, reserve_in_usd |
| `stress/tokens/CASHx9KJUStyftLFWGvEVf59SGeG9sh5FfcnZMVPCASH/token.json` | 5.8 KB | /tokens/{mint}?include=top_pools (CASH), pool_created_at in included[] |
| `stress/tokens/DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263/info.json` | 3.8 KB | /tokens/{mint}/info (Bonk) |
| `stress/tokens/DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263/pool_31p1hptjhFo6ZD8oBqkfutNXQKGGPyi7YcEAfsyKW777.json` | 1.8 KB | /pools/{pool} (Bonk): pool_created_at, reserve_in_usd |
| `stress/tokens/DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263/pool_8QaXeHBrShJTdtN1rWCccBxpSVvKksQ2PCu5nufb2zbk.json` | 1.7 KB | /pools/{pool} (Bonk): pool_created_at, reserve_in_usd |
| `stress/tokens/DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263/token.json` | 6.0 KB | /tokens/{mint}?include=top_pools (Bonk), pool_created_at in included[] |
| `stress/tokens/J1toso1uCk3RLmjorhTtrVwY9HJ7X8V9yYac6Y7kGCPn/info.json` | 1.7 KB | /tokens/{mint}/info (JitoSOL) |
| `stress/tokens/J1toso1uCk3RLmjorhTtrVwY9HJ7X8V9yYac6Y7kGCPn/pool_2nJjE2ba3iGtefN4UNM1KN5FdYCwssU4Bzhc8URceqh6.json` | 1.7 KB | /pools/{pool} (JitoSOL): pool_created_at, reserve_in_usd |
| `stress/tokens/J1toso1uCk3RLmjorhTtrVwY9HJ7X8V9yYac6Y7kGCPn/pool_Hp53XEtt4S8SvPCXarsLSdGfZBuUr5mMmZmX2DRNXQKp.json` | 1.7 KB | /pools/{pool} (JitoSOL): pool_created_at, reserve_in_usd |
| `stress/tokens/J1toso1uCk3RLmjorhTtrVwY9HJ7X8V9yYac6Y7kGCPn/token.json` | 5.9 KB | /tokens/{mint}?include=top_pools (JitoSOL), pool_created_at in included[] |
| `stress/tokens/JuprjznTrTSp2UFa3ZBUFgwdAmtZCq4MQCwysN55USD/info.json` | 2.0 KB | /tokens/{mint}/info (JupUSD) |
| `stress/tokens/JuprjznTrTSp2UFa3ZBUFgwdAmtZCq4MQCwysN55USD/pool_4tgA77vUnDaTADqGJYhJYT1Qf8nnukxFGohoXR3tzPau.json` | 1.7 KB | /pools/{pool} (JupUSD): pool_created_at, reserve_in_usd |
| `stress/tokens/JuprjznTrTSp2UFa3ZBUFgwdAmtZCq4MQCwysN55USD/token.json` | 5.7 KB | /tokens/{mint}?include=top_pools (JupUSD), pool_created_at in included[] |
| `stress/tokens/KMNo3nJsBXfcpJTVhZcXLW7RmTwTt4GVFE7suUBo9sS/info.json` | 1.8 KB | /tokens/{mint}/info (KMNO) |
| `stress/tokens/KMNo3nJsBXfcpJTVhZcXLW7RmTwTt4GVFE7suUBo9sS/pool_3ndjN1nJVUKGrJBc1hhVpER6kWTZKHdyDrPyCJyX3CXK.json` | 1.7 KB | /pools/{pool} (KMNO): pool_created_at, reserve_in_usd |
| `stress/tokens/KMNo3nJsBXfcpJTVhZcXLW7RmTwTt4GVFE7suUBo9sS/token.json` | 6.0 KB | /tokens/{mint}?include=top_pools (KMNO), pool_created_at in included[] |
| `stress/tokens/USD1ttGY1N17NEEHLmELoaybftRBUSErhqYiQzvEmuB/info.json` | 1.4 KB | /tokens/{mint}/info (USD1) |
| `stress/tokens/USD1ttGY1N17NEEHLmELoaybftRBUSErhqYiQzvEmuB/pool_BCDdHonby65iduz3Ev3c9v5XjNkzyu5e56KRFHpBM4T9.json` | 1.7 KB | /pools/{pool} (USD1): pool_created_at, reserve_in_usd |
| `stress/tokens/USD1ttGY1N17NEEHLmELoaybftRBUSErhqYiQzvEmuB/pool_DyzGYEhdgSn5EEUt4XXviavZ7v7SV2YGrYV8HX3Aw5XT.json` | 1.7 KB | /pools/{pool} (USD1): pool_created_at, reserve_in_usd |
| `stress/tokens/USD1ttGY1N17NEEHLmELoaybftRBUSErhqYiQzvEmuB/token.json` | 6.0 KB | /tokens/{mint}?include=top_pools (USD1), pool_created_at in included[] |
| `stress/tokens/cbbtcf3aa214zXHbiAZQwf4122FBYbraNdFqgw4iMij/info.json` | 2.5 KB | /tokens/{mint}/info (cbBTC) |
| `stress/tokens/cbbtcf3aa214zXHbiAZQwf4122FBYbraNdFqgw4iMij/pool_3BRFxaZBNVwz5FmYCLWjEcozJws1enVzsJvtaCY1oQH5.json` | 1.7 KB | /pools/{pool} (cbBTC): pool_created_at, reserve_in_usd |
| `stress/tokens/cbbtcf3aa214zXHbiAZQwf4122FBYbraNdFqgw4iMij/pool_HxA6SKW5qA4o12fjVgTpXdq2YnZ5Zv1s7SB4FFomsyLM.json` | 1.8 KB | /pools/{pool} (cbBTC): pool_created_at, reserve_in_usd |
| `stress/tokens/cbbtcf3aa214zXHbiAZQwf4122FBYbraNdFqgw4iMij/token.json` | 6.0 KB | /tokens/{mint}?include=top_pools (cbBTC), pool_created_at in included[] |
| `stress/tokens/index.json` | 3.2 KB | Top-15 token list for this wallet: mint, symbol, trade legs, traded pool, top pool |
| `stress/tokens/mSoLzYCxHdYgdzU16g5QSh3i5K3z3KZK7ytfqcJm7So/info.json` | 1.7 KB | /tokens/{mint}/info (mSOL) |
| `stress/tokens/mSoLzYCxHdYgdzU16g5QSh3i5K3z3KZK7ytfqcJm7So/pool_8EzbUfvcRT1Q6RL462ekGkgqbxsPmwC5FMLQZhSPMjJ3.json` | 1.7 KB | /pools/{pool} (mSOL): pool_created_at, reserve_in_usd |
| `stress/tokens/mSoLzYCxHdYgdzU16g5QSh3i5K3z3KZK7ytfqcJm7So/pool_AqJ5JYNb7ApkJwvbuXxPnTtKeuizjvC1s2fkp382y9LC.json` | 1.7 KB | /pools/{pool} (mSOL): pool_created_at, reserve_in_usd |
| `stress/tokens/mSoLzYCxHdYgdzU16g5QSh3i5K3z3KZK7ytfqcJm7So/token.json` | 6.0 KB | /tokens/{mint}?include=top_pools (mSOL), pool_created_at in included[] |
| `stress/trades.json` | 307.6 KB | All trades, 3 x 30-day windows, cursor-paginated, merged and deduped by id, sorted ascending (include_anomalous=true) |
| `stress/trades.meta.json` | 0.3 KB | Fetch metadata: fetched_at_unix, per-window from/to/rows/pages, request count |
| `stress/transfers.json` | 2.6 MB | GET .../wallets/{addr}/transfers, 3 x 30-day windows, merged and deduped |
| `stress/transfers_probe.json` | 181.0 KB | First transfers response (single page, last 30 days): proves the endpoint works on Solana |
| `wallets.json` | 2.9 KB | The wallets, addresses and why each was chosen |
| `winner/ohlcv/3NFAncNzLTXrhhw1HxM3q9fjxCC24NSnShf8YDVpp1G1_day.json` | 0.3 KB | OHLCV day, limit=100, currency=usd (NVDAx (traded pool)) |
| `winner/ohlcv/3NFAncNzLTXrhhw1HxM3q9fjxCC24NSnShf8YDVpp1G1_hour.json` | 0.4 KB | OHLCV hour, limit=1000 x up to 4 pages merged asc, currency=usd, no token param, so base-token price (NVDAx (traded pool)) |
| `winner/ohlcv/3NFAncNzLTXrhhw1HxM3q9fjxCC24NSnShf8YDVpp1G1_hour_tokenparam.json` | 0.4 KB | OHLCV hour with token=<mint> (NVDAx (traded pool)); correct side when the token is the pool quote |
| `winner/ohlcv/6PTm7MkUmtsLU7w6dWrMHJAt8PnzoCgcZdKyTKEhUAPL_day.json` | 9.1 KB | OHLCV day, limit=100, currency=usd (TTWO (traded pool)) |
| `winner/ohlcv/6PTm7MkUmtsLU7w6dWrMHJAt8PnzoCgcZdKyTKEhUAPL_hour.json` | 214.4 KB | OHLCV hour, limit=1000 x up to 4 pages merged asc, currency=usd, no token param, so base-token price (TTWO (traded pool)) |
| `winner/ohlcv/7Egt6aaS2jR4Bgfvek5ApKAKxhKqXuvakyLSYUZEBi7e_day.json` | 0.4 KB | OHLCV day, limit=100, currency=usd (MBH (traded pool)) |
| `winner/ohlcv/7Egt6aaS2jR4Bgfvek5ApKAKxhKqXuvakyLSYUZEBi7e_hour.json` | 0.6 KB | OHLCV hour, limit=1000 x up to 4 pages merged asc, currency=usd, no token param, so base-token price (MBH (traded pool)) |
| `winner/ohlcv/8VNENajpfAnVF3kg4LgGU6UKRKAwDWwBM7PFHymtHP34_day.json` | 0.3 KB | OHLCV day, limit=100, currency=usd (PQM (traded pool)) |
| `winner/ohlcv/8VNENajpfAnVF3kg4LgGU6UKRKAwDWwBM7PFHymtHP34_hour.json` | 0.3 KB | OHLCV hour, limit=1000 x up to 4 pages merged asc, currency=usd, no token param, so base-token price (PQM (traded pool)) |
| `winner/ohlcv/8VNENajpfAnVF3kg4LgGU6UKRKAwDWwBM7PFHymtHP34_hour_tokenparam.json` | 0.3 KB | OHLCV hour with token=<mint> (PQM (traded pool)); correct side when the token is the pool quote |
| `winner/ohlcv/AzFmLSSVabxCpcZBL94KDr6EUcCNhS2KYHtwFbWHi3f8_day.json` | 1.7 KB | OHLCV day, limit=100, currency=usd (ANT (traded pool)) |
| `winner/ohlcv/AzFmLSSVabxCpcZBL94KDr6EUcCNhS2KYHtwFbWHi3f8_hour.json` | 34.3 KB | OHLCV hour, limit=1000 x up to 4 pages merged asc, currency=usd, no token param, so base-token price (ANT (traded pool)) |
| `winner/ohlcv/BPQM63JuCYmcT7TJN2ji5p96s2rEgYTXxRUvrVn6oTMf_day.json` | 1.0 KB | OHLCV day, limit=100, currency=usd (FRONTIER (traded pool)) |
| `winner/ohlcv/BPQM63JuCYmcT7TJN2ji5p96s2rEgYTXxRUvrVn6oTMf_hour.json` | 1.9 KB | OHLCV hour, limit=1000 x up to 4 pages merged asc, currency=usd, no token param, so base-token price (FRONTIER (traded pool)) |
| `winner/ohlcv/BPQM63JuCYmcT7TJN2ji5p96s2rEgYTXxRUvrVn6oTMf_hour_tokenparam.json` | 1.6 KB | OHLCV hour with token=<mint> (FRONTIER (traded pool)); correct side when the token is the pool quote |
| `winner/ohlcv/CKTAiDgcVKZBan4VFqgbzs5PRdZN981nkvjEtBkZPRQL_day.json` | 0.4 KB | OHLCV day, limit=100, currency=usd (VICTORY (traded pool)) |
| `winner/ohlcv/CKTAiDgcVKZBan4VFqgbzs5PRdZN981nkvjEtBkZPRQL_hour.json` | 0.6 KB | OHLCV hour, limit=1000 x up to 4 pages merged asc, currency=usd, no token param, so base-token price (VICTORY (traded pool)) |
| `winner/ohlcv/D3GTWxuXitVnpZaMkJzgFLaH9nLw2hTneBqh9TVLJTML_day.json` | 0.9 KB | OHLCV day, limit=100, currency=usd (WHIPLASH (traded pool)) |
| `winner/ohlcv/D3GTWxuXitVnpZaMkJzgFLaH9nLw2hTneBqh9TVLJTML_hour.json` | 11.0 KB | OHLCV hour, limit=1000 x up to 4 pages merged asc, currency=usd, no token param, so base-token price (WHIPLASH (traded pool)) |
| `winner/ohlcv/F6R8Ek5Xc8emzXPsnpggZsehHRakUGr6XMqjZLh7Rxjj_day.json` | 1.4 KB | OHLCV day, limit=100, currency=usd (CGBJ (traded pool)) |
| `winner/ohlcv/F6R8Ek5Xc8emzXPsnpggZsehHRakUGr6XMqjZLh7Rxjj_hour.json` | 14.4 KB | OHLCV hour, limit=1000 x up to 4 pages merged asc, currency=usd, no token param, so base-token price (CGBJ (traded pool)) |
| `winner/ohlcv/FQCS3VvuXbexmcXTkoKgPhUutN9S6LmLCKu5zXEesBdw_day.json` | 0.4 KB | OHLCV day, limit=100, currency=usd (NOMERO (traded pool)) |
| `winner/ohlcv/FQCS3VvuXbexmcXTkoKgPhUutN9S6LmLCKu5zXEesBdw_hour.json` | 0.4 KB | OHLCV hour, limit=1000 x up to 4 pages merged asc, currency=usd, no token param, so base-token price (NOMERO (traded pool)) |
| `winner/ohlcv/FQCS3VvuXbexmcXTkoKgPhUutN9S6LmLCKu5zXEesBdw_hour_tokenparam.json` | 0.4 KB | OHLCV hour with token=<mint> (NOMERO (traded pool)); correct side when the token is the pool quote |
| `winner/ohlcv/HUaQ19fzAgKURJtbLSQraEfNSkju5zfEk663q6jFq2xH_day.json` | 1.4 KB | OHLCV day, limit=100, currency=usd (VIctory (traded pool)) |
| `winner/ohlcv/HUaQ19fzAgKURJtbLSQraEfNSkju5zfEk663q6jFq2xH_hour.json` | 26.8 KB | OHLCV hour, limit=1000 x up to 4 pages merged asc, currency=usd, no token param, so base-token price (VIctory (traded pool)) |
| `winner/ohlcv/XaetBiqa52grrtkSyBhqaVnxpmigFDtAenp7GczxqGp_day.json` | 0.3 KB | OHLCV day, limit=100, currency=usd (Duet (traded pool)) |
| `winner/ohlcv/XaetBiqa52grrtkSyBhqaVnxpmigFDtAenp7GczxqGp_hour.json` | 0.3 KB | OHLCV hour, limit=1000 x up to 4 pages merged asc, currency=usd, no token param, so base-token price (Duet (traded pool)) |
| `winner/ohlcv/qujMJnAc8eD1WjNMYqi2wKTsk8dV2xwdvtUc7WgT5NV_day.json` | 6.7 KB | OHLCV day, limit=100, currency=usd (SUPER (traded pool)) |
| `winner/ohlcv/qujMJnAc8eD1WjNMYqi2wKTsk8dV2xwdvtUc7WgT5NV_hour.json` | 1.4 KB | OHLCV hour, limit=1000 x up to 4 pages merged asc, currency=usd, no token param, so base-token price (SUPER (traded pool)) |
| `winner/pnl.json` | 28.4 KB | GET /wallets/{addr}/pnl?networks=solana (all token_stats pages merged) |
| `winner/tokens/29xujV5iDZAs5Ek1pm76nBN6yh1y3CiQoeAPweKtdWGz/info.json` | 1.5 KB | /tokens/{mint}/info (WHIPLASH) |
| `winner/tokens/29xujV5iDZAs5Ek1pm76nBN6yh1y3CiQoeAPweKtdWGz/pool_D3GTWxuXitVnpZaMkJzgFLaH9nLw2hTneBqh9TVLJTML.json` | 1.8 KB | /pools/{pool} (WHIPLASH): pool_created_at, reserve_in_usd |
| `winner/tokens/29xujV5iDZAs5Ek1pm76nBN6yh1y3CiQoeAPweKtdWGz/token.json` | 2.4 KB | /tokens/{mint}?include=top_pools (WHIPLASH), pool_created_at in included[] |
| `winner/tokens/2rcJf8uVroqGLm7Ey8koEuNo1iY2yUF2qwFchp41pump/info.json` | 1.4 KB | /tokens/{mint}/info (MBH) |
| `winner/tokens/2rcJf8uVroqGLm7Ey8koEuNo1iY2yUF2qwFchp41pump/pool_7Egt6aaS2jR4Bgfvek5ApKAKxhKqXuvakyLSYUZEBi7e.json` | 1.6 KB | /pools/{pool} (MBH): pool_created_at, reserve_in_usd |
| `winner/tokens/2rcJf8uVroqGLm7Ey8koEuNo1iY2yUF2qwFchp41pump/token.json` | 2.3 KB | /tokens/{mint}?include=top_pools (MBH), pool_created_at in included[] |
| `winner/tokens/58QyXQ1UDgHh64EiTsCeevVM9cLPqBDNf3qZE6EdfUhZ/info.json` | 1.1 KB | /tokens/{mint}/info (FRONTIER) |
| `winner/tokens/58QyXQ1UDgHh64EiTsCeevVM9cLPqBDNf3qZE6EdfUhZ/pool_BPQM63JuCYmcT7TJN2ji5p96s2rEgYTXxRUvrVn6oTMf.json` | 1.7 KB | /pools/{pool} (FRONTIER): pool_created_at, reserve_in_usd |
| `winner/tokens/58QyXQ1UDgHh64EiTsCeevVM9cLPqBDNf3qZE6EdfUhZ/pool_FCiJLAZd28MNbSFTCqkBR1iFWcngutemqePio8wqFE44.json` | 1.7 KB | /pools/{pool} (FRONTIER): pool_created_at, reserve_in_usd |
| `winner/tokens/58QyXQ1UDgHh64EiTsCeevVM9cLPqBDNf3qZE6EdfUhZ/token.json` | 5.8 KB | /tokens/{mint}?include=top_pools (FRONTIER), pool_created_at in included[] |
| `winner/tokens/7mhtkkPGnShKndcmf6uSghBobawpzuQSxCvujkgKf1mM/info.json` | 1.4 KB | /tokens/{mint}/info (PQM) |
| `winner/tokens/7mhtkkPGnShKndcmf6uSghBobawpzuQSxCvujkgKf1mM/pool_8VNENajpfAnVF3kg4LgGU6UKRKAwDWwBM7PFHymtHP34.json` | 1.9 KB | /pools/{pool} (PQM): pool_created_at, reserve_in_usd |
| `winner/tokens/7mhtkkPGnShKndcmf6uSghBobawpzuQSxCvujkgKf1mM/token.json` | 6.0 KB | /tokens/{mint}?include=top_pools (PQM), pool_created_at in included[] |
| `winner/tokens/81F3a7CihhMQEsk4TnEs34XVQgRr8QcbghBjNAZnpump/info.json` | 1.5 KB | /tokens/{mint}/info (VIctory) |
| `winner/tokens/81F3a7CihhMQEsk4TnEs34XVQgRr8QcbghBjNAZnpump/pool_HUaQ19fzAgKURJtbLSQraEfNSkju5zfEk663q6jFq2xH.json` | 1.6 KB | /pools/{pool} (VIctory): pool_created_at, reserve_in_usd |
| `winner/tokens/81F3a7CihhMQEsk4TnEs34XVQgRr8QcbghBjNAZnpump/token.json` | 2.5 KB | /tokens/{mint}?include=top_pools (VIctory), pool_created_at in included[] |
| `winner/tokens/879bPdNJRNsZxaS6zwtG2pjr6WmfNWj9h3iwnDKapump/info.json` | 1.3 KB | /tokens/{mint}/info (Duet) |
| `winner/tokens/879bPdNJRNsZxaS6zwtG2pjr6WmfNWj9h3iwnDKapump/pool_XaetBiqa52grrtkSyBhqaVnxpmigFDtAenp7GczxqGp.json` | 1.6 KB | /pools/{pool} (Duet): pool_created_at, reserve_in_usd |
| `winner/tokens/879bPdNJRNsZxaS6zwtG2pjr6WmfNWj9h3iwnDKapump/token.json` | 0.7 KB | /tokens/{mint}?include=top_pools (Duet), pool_created_at in included[] |
| `winner/tokens/ANTBTZQ1EUuTxUs3tfeampxdqTWPHmwyJmcWj4xoAyNe/info.json` | 1.0 KB | /tokens/{mint}/info (ANT) |
| `winner/tokens/ANTBTZQ1EUuTxUs3tfeampxdqTWPHmwyJmcWj4xoAyNe/pool_4v6geaGFiFfQP9HbrxSLdwFKsda8V7jr99ADYq9NtJV1.json` | 1.7 KB | /pools/{pool} (ANT): pool_created_at, reserve_in_usd |
| `winner/tokens/ANTBTZQ1EUuTxUs3tfeampxdqTWPHmwyJmcWj4xoAyNe/pool_AzFmLSSVabxCpcZBL94KDr6EUcCNhS2KYHtwFbWHi3f8.json` | 1.6 KB | /pools/{pool} (ANT): pool_created_at, reserve_in_usd |
| `winner/tokens/ANTBTZQ1EUuTxUs3tfeampxdqTWPHmwyJmcWj4xoAyNe/token.json` | 5.8 KB | /tokens/{mint}?include=top_pools (ANT), pool_created_at in included[] |
| `winner/tokens/CaVLbz1XDB2YcUJRCMKtnv1EH1j1e2VVPFCd2FTFBAGS/info.json` | 1.5 KB | /tokens/{mint}/info (SUPER) |
| `winner/tokens/CaVLbz1XDB2YcUJRCMKtnv1EH1j1e2VVPFCd2FTFBAGS/pool_qujMJnAc8eD1WjNMYqi2wKTsk8dV2xwdvtUc7WgT5NV.json` | 1.6 KB | /pools/{pool} (SUPER): pool_created_at, reserve_in_usd |
| `winner/tokens/CaVLbz1XDB2YcUJRCMKtnv1EH1j1e2VVPFCd2FTFBAGS/token.json` | 2.4 KB | /tokens/{mint}?include=top_pools (SUPER), pool_created_at in included[] |
| `winner/tokens/CxHo3db7FP7vLr4cQGL5dD9KZqxVw2xHdt7SNsdxpump/info.json` | 1.4 KB | /tokens/{mint}/info (CGBJ) |
| `winner/tokens/CxHo3db7FP7vLr4cQGL5dD9KZqxVw2xHdt7SNsdxpump/pool_F6R8Ek5Xc8emzXPsnpggZsehHRakUGr6XMqjZLh7Rxjj.json` | 1.8 KB | /pools/{pool} (CGBJ): pool_created_at, reserve_in_usd |
| `winner/tokens/CxHo3db7FP7vLr4cQGL5dD9KZqxVw2xHdt7SNsdxpump/token.json` | 2.4 KB | /tokens/{mint}?include=top_pools (CGBJ), pool_created_at in included[] |
| `winner/tokens/Fq4BBWCbzP7VudCtkUH4PaJmf4rqpUyTxBQM1mYtyFeN/info.json` | 1.4 KB | /tokens/{mint}/info (NOMERO) |
| `winner/tokens/Fq4BBWCbzP7VudCtkUH4PaJmf4rqpUyTxBQM1mYtyFeN/pool_FQCS3VvuXbexmcXTkoKgPhUutN9S6LmLCKu5zXEesBdw.json` | 1.6 KB | /pools/{pool} (NOMERO): pool_created_at, reserve_in_usd |
| `winner/tokens/Fq4BBWCbzP7VudCtkUH4PaJmf4rqpUyTxBQM1mYtyFeN/token.json` | 2.4 KB | /tokens/{mint}?include=top_pools (NOMERO), pool_created_at in included[] |
| `winner/tokens/GSkfvtpXjMb6WLSS4HfLVXhwLRUhxA2wL9Cdwz5Fpump/info.json` | 1.5 KB | /tokens/{mint}/info (VICTORY) |
| `winner/tokens/GSkfvtpXjMb6WLSS4HfLVXhwLRUhxA2wL9Cdwz5Fpump/pool_CKTAiDgcVKZBan4VFqgbzs5PRdZN981nkvjEtBkZPRQL.json` | 1.6 KB | /pools/{pool} (VICTORY): pool_created_at, reserve_in_usd |
| `winner/tokens/GSkfvtpXjMb6WLSS4HfLVXhwLRUhxA2wL9Cdwz5Fpump/token.json` | 0.7 KB | /tokens/{mint}?include=top_pools (VICTORY), pool_created_at in included[] |
| `winner/tokens/HsRpHQn6VbyMs5b5j5SV6xQ2VvpvvCCzu19GjytVSCoz/info.json` | 1.8 KB | /tokens/{mint}/info (STRK) |
| `winner/tokens/HsRpHQn6VbyMs5b5j5SV6xQ2VvpvvCCzu19GjytVSCoz/pool_8VNENajpfAnVF3kg4LgGU6UKRKAwDWwBM7PFHymtHP34.json` | 1.9 KB | /pools/{pool} (STRK): pool_created_at, reserve_in_usd |
| `winner/tokens/HsRpHQn6VbyMs5b5j5SV6xQ2VvpvvCCzu19GjytVSCoz/pool_Eq9tFRMHQ2y7pu9Cp1J8WfQMtQWxCm6KqG3E8XqHAxUg.json` | 1.8 KB | /pools/{pool} (STRK): pool_created_at, reserve_in_usd |
| `winner/tokens/HsRpHQn6VbyMs5b5j5SV6xQ2VvpvvCCzu19GjytVSCoz/token.json` | 6.1 KB | /tokens/{mint}?include=top_pools (STRK), pool_created_at in included[] |
| `winner/tokens/TTWofwAge91oFhZs7kpQdyrVRkmevgM88xijGvQFbKo/info.json` | 2.0 KB | /tokens/{mint}/info (TTWO) |
| `winner/tokens/TTWofwAge91oFhZs7kpQdyrVRkmevgM88xijGvQFbKo/pool_6PTm7MkUmtsLU7w6dWrMHJAt8PnzoCgcZdKyTKEhUAPL.json` | 1.7 KB | /pools/{pool} (TTWO): pool_created_at, reserve_in_usd |
| `winner/tokens/TTWofwAge91oFhZs7kpQdyrVRkmevgM88xijGvQFbKo/token.json` | 5.9 KB | /tokens/{mint}?include=top_pools (TTWO), pool_created_at in included[] |
| `winner/tokens/WXMRyRZhsa19ety5erZhHg4N3xj3EVN92u94422teJp/info.json` | 1.0 KB | /tokens/{mint}/info (wXMR) |
| `winner/tokens/WXMRyRZhsa19ety5erZhHg4N3xj3EVN92u94422teJp/pool_BFKBQT4yFZPtzyttHQayNmjDJYduvFaPXuytMgnaqexV.json` | 1.7 KB | /pools/{pool} (wXMR): pool_created_at, reserve_in_usd |
| `winner/tokens/WXMRyRZhsa19ety5erZhHg4N3xj3EVN92u94422teJp/pool_FQCS3VvuXbexmcXTkoKgPhUutN9S6LmLCKu5zXEesBdw.json` | 1.6 KB | /pools/{pool} (wXMR): pool_created_at, reserve_in_usd |
| `winner/tokens/WXMRyRZhsa19ety5erZhHg4N3xj3EVN92u94422teJp/token.json` | 5.8 KB | /tokens/{mint}?include=top_pools (wXMR), pool_created_at in included[] |
| `winner/tokens/Xsc9qvGR1efVDFGLrVsmkzv3qi45LTBjeUKSPmx9qEh/info.json` | 2.3 KB | /tokens/{mint}/info (NVDAx) |
| `winner/tokens/Xsc9qvGR1efVDFGLrVsmkzv3qi45LTBjeUKSPmx9qEh/pool_3NFAncNzLTXrhhw1HxM3q9fjxCC24NSnShf8YDVpp1G1.json` | 1.6 KB | /pools/{pool} (NVDAx): pool_created_at, reserve_in_usd |
| `winner/tokens/Xsc9qvGR1efVDFGLrVsmkzv3qi45LTBjeUKSPmx9qEh/pool_49iMatQtoyabsYAQc8GafVq6aeBFVDxSRH44oiatyyw6.json` | 1.8 KB | /pools/{pool} (NVDAx): pool_created_at, reserve_in_usd |
| `winner/tokens/Xsc9qvGR1efVDFGLrVsmkzv3qi45LTBjeUKSPmx9qEh/token.json` | 6.1 KB | /tokens/{mint}?include=top_pools (NVDAx), pool_created_at in included[] |
| `winner/tokens/index.json` | 3.3 KB | Top-15 token list for this wallet: mint, symbol, trade legs, traded pool, top pool |
| `winner/trades.json` | 170.6 KB | All trades, 3 x 30-day windows, cursor-paginated, merged and deduped by id, sorted ascending (include_anomalous=true) |
| `winner/trades.meta.json` | 0.3 KB | Fetch metadata: fetched_at_unix, per-window from/to/rows/pages, request count |
| `winner/transfers.json` | 412.0 KB | GET .../wallets/{addr}/transfers, 3 x 30-day windows, merged and deduped |
| `winner/transfers_probe.json` | 180.2 KB | First transfers response (single page, last 30 days): proves the endpoint works on Solana |
