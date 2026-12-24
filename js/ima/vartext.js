// Reads the texts of js/ima/vars/uN.js: ten and more other versions of the questions of one unit. How to write them:
//   %Term = text                      why this option is wrong. Used where a wrong option with exactly this text has no reason of its own
//   @question-id ! hint               the versions of this question follow. They share the hint
//   Q question                        one version: a question, one right option (+) and three wrong ones (-)
//   + right option | why it is right
//   - wrong option | why it is wrong
//   @table-id                         a question with lines to judge: more lines for it. They have the same options as in the unit
//   * line | number of the right option (from 0) | why | why wrong option 1 is wrong | why wrong option 2 is wrong ...
// Every version needs exactly ONE right answer that nobody can argue about. tests/check.mjs checks the rest.
// Do not change the number of versions of a question without raising VER in bank.js: an open mock exam would show other questions.
export function parse(src) {
  const terms = {}, out = {}; let cur = null, q = null;
  src.trim().split('\n').forEach((line) => {
    const l = line.trim(), stop = (m) => { throw new Error(`${m}: ${l.slice(0, 90)}`); }; if (!l) return;
    const rest = l.slice(1).trim(), part = rest.split('|').map((x) => x.trim());
    if (l[0] === '%') { const i = rest.indexOf(' = '); if (i < 0) stop('no " = "'); terms[rest.slice(0, i)] = rest.slice(i + 3); }
    else if (l[0] === '@') { const [id, ...h] = rest.split(' ! '); if (out[id]) stop('id twice'); cur = out[id] = { hint: h.join(' ! '), list: [], lines: [] }; q = null; }
    else if (!cur) stop('no @id before this line');
    else if (l.startsWith('Q ')) cur.list.push(q = { q: rest, right: null, wrong: [] });
    else if (l[0] === '+') { if (!q || q.right || part.length !== 2) stop('bad right option'); [q.right, q.why] = part; }
    else if (l[0] === '-') { if (!q || part.length !== 2) stop('bad wrong option'); q.wrong.push([part[0], part[1] || terms[part[0]] || stop('no reason')]); }
    else if (l[0] === '*') { if (part.length < 3) stop('bad line'); const [label, a, why, ...no] = part; cur.lines.push({ label, a: +a, why, no }); }
    else stop('cannot read');
  });
  for (const x of Object.values(out)) x.terms = terms;
  return out;
}
// one more line for a question with lines to judge. o = its options
export function toPart({ label, a, why, no }, o, terms) {
  const wrong = o.map((_, i) => i).filter((i) => i !== a);
  return { label, o, a, why, no: Object.fromEntries(wrong.map((i, k) => [i, no[k] || terms[o[i]]])) };
}
