// Paraglide's compiled messages are Vite virtual modules, so under `node --test` they are replaced by a stub built from
// messages/{en,es}.json with plain {param} substitution. Import this file first, then import the modules that use messages
// dynamically (static imports are linked before this file runs).
import { readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';

const ROOT = new URL('../../messages/', import.meta.url);

registerHooks({
	resolve(specifier, context, next) {
		const r = next(specifier, context);
		if (r.url.endsWith('/src/lib/paraglide/messages.js')) return { url: 'pgstub:messages', shortCircuit: true };
		if (r.url.endsWith('/src/lib/paraglide/runtime.js')) return { url: 'pgstub:runtime', shortCircuit: true };
		return r;
	},
	load(url, context, next) {
		if (url === 'pgstub:runtime') {
			return { format: 'module', shortCircuit: true, source: "export const getLocale = () => globalThis.__pgLocale ?? 'en'; export const locales = ['en', 'es']; export const baseLocale = 'en';" };
		}
		if (url === 'pgstub:messages') {
			const en = JSON.parse(readFileSync(new URL('en.json', ROOT), 'utf8'));
			const es = JSON.parse(readFileSync(new URL('es.json', ROOT), 'utf8'));
			const keys = Object.keys(en).filter((k) => !k.startsWith('$'));
			const source = [
				`const T = ${JSON.stringify({ en, es })};`,
				"const f = (k, p = {}) => T[globalThis.__pgLocale ?? 'en'][k].replace(/\\{(\\w+)\\}/g, (_, x) => (p[x] === undefined ? `{${x}}` : String(p[x])));",
				...keys.map((k) => `export const ${k} = (p) => f(${JSON.stringify(k)}, p);`),
				`export const m = { ${keys.join(', ')} };`
			].join('\n');
			return { format: 'module', shortCircuit: true, source };
		}
		return next(url, context);
	}
});

/** @param {'en' | 'es'} l */
export const setLocale = (l) => ((/** @type {any} */ (globalThis)).__pgLocale = l);
