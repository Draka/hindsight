// The app's CoinGecko client (server only). The key comes from the validated env (src/env.js).
import { COINGECKO_API_KEY } from '$app/env/private';
import { createGet } from './client.js';

export const get = createGet({ key: COINGECKO_API_KEY });
