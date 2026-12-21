// Works out a calculation that is written in a text, such as "272,000 × 0.0065 / (1 + 0.0065)^180".
// The solution steps use it to see if the rounded numbers on the page really give the result next to them.
export function arith(text) {
  const t = String(text).replace(/<sup>(.*?)<\/sup>/g, '^($1)').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/[−–]/g, '-').replace(/×/g, '*').replace(/÷/g, '/').replace(/\[/g, '(').replace(/\]/g, ')').replace(/(\d),(?=\d{3}(?!\d))/g, '$1');
  const toks = t.match(/\d*\.?\d+%?|ln|√|e(?=\^)|[-+*/^()]|\S/g) || [];
  let i = 0;
  const eat = (x) => (toks[i] === x ? (i++, true) : false);
  const atom = () => {
    const k = toks[i++];
    if (k === undefined) throw new Error('end');
    if (/^[\d.]/.test(k)) return k.endsWith('%') ? parseFloat(k) / 100 : parseFloat(k);
    if (k === 'e') return Math.E;
    if (k === '√') return Math.sqrt(atom());
    if (k === 'ln') return Math.log(atom());
    if (k === '(') { const v = sum(); if (!eat(')')) throw new Error('bracket'); return v; }
    throw new Error('word');
  };
  const power = () => { const b = atom(); return eat('^') ? Math.pow(b, signed()) : b; };
  const signed = () => (eat('-') ? -signed() : power());
  const prod = () => { let v = signed(); for (;;) { if (eat('*')) v *= signed(); else if (eat('/')) v /= signed(); else return v; } };
  const sum = () => { let v = prod(); for (;;) { if (eat('+')) v += prod(); else if (eat('-')) v -= prod(); else return v; } };
  try { const v = sum(); return i === toks.length && Number.isFinite(v) ? v : null; } catch (_) { return null; }
}
const ROUNDED = ' <span class="muted small">(The numbers shown here are rounded. The result uses all their decimals, so keep them all in your sheet.)</span>';
// Adds a short note to a solution step when its rounded numbers do not give exactly the result that is shown.
export function noteRounding(st) {
  if (!st.v || String(st.t).includes(ROUNDED)) return st;
  const v = String(st.v).replace(/<[^>]+>/g, '').replace(/−/g, '-').match(/^-?[\d,]*\.?\d+%?/);
  if (!v) return st;
  const digits = v[0].replace(/[,%]/g, ''), scale = v[0].endsWith('%') ? 0.01 : 1;
  const unit = 10 ** -(digits.split('.')[1] || '').length * scale;
  const text = String(st.t).trim().replace(/[.:]$/, ''), from = Math.max(text.lastIndexOf('= '), text.lastIndexOf(': ')) + 1;
  const got = arith(text.slice(from));
  if (got === null || !/[^\d.,%\s−-]/.test(text.slice(from)) || Math.abs(got - parseFloat(digits) * scale) <= unit * 0.51) return st;
  return { ...st, t: st.t + ROUNDED };
}
