// Find parts of a formula that do NOT follow certain characters (cls, as inside [ ]).
// The normal way to write that, a "lookbehind", makes Safari before 16.4 refuse the whole file, so it is not used in js/.
// body: a regular expression without its own ( ) groups; use (?: ) instead.
const made = new Map();
const rx = (cls, body) => { const k = `${cls}|${body}`; if (!made.has(k)) made.set(k, new RegExp(`(^|[^${cls}])(${body})`, 'g')); return made.get(k); };
export const findAfter = (text, cls, body) => [...String(text ?? '').matchAll(rx(cls, body))].map((m) => m[2]);
export const swapAfter = (text, cls, body, fn) => String(text ?? '').replace(rx(cls, body), (m, pre, t, at) => pre + (typeof fn === 'function' ? fn(t, at + pre.length) : fn));
