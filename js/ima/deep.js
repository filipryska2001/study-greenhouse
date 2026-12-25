// The longer explanation of the idea behind a question, shown after the answer (units 4 to 14, in deep/uN.js).
// deep/uN.js = { texts: { key: [title, text] }, of: { 'question id': 'key key' } }
//   of: the first key is the idea of the question and stands open. The others are close ideas, folded.
//   Every question of these units needs a line in "of" (tests/check.mjs looks). A question with new numbers or
//   new wording keeps its explanation: so a text never names the numbers or the answers of its question.
// The text: an empty line starts a new paragraph, "- " a list line, "> " an example box, a block that starts with <div stays as it is (pictures). <b> for important words.
export const FROM = 4;

function block(t) {
  if (/^\s*<div /.test(t)) return t; // pictures
  const lines = t.split('\n').map((x) => x.trim()).filter(Boolean);
  if (lines.every((x) => x.startsWith('- '))) return `<ul>${lines.map((x) => `<li>${x.slice(2)}</li>`).join('')}</ul>`;
  if (lines.every((x) => x.startsWith('> '))) return `<div class="imaex">${lines.map((x) => `<p>${x.slice(2)}</p>`).join('')}</div>`;
  return `<p>${lines.join(' ')}</p>`;
}
export const deepText = (t) => t.replace(/ > (?=\()/g, ' &gt; ').replace(/ < (?=0)/g, ' &lt; ').trim().split(/\n\s*\n/).map(block).join('');
const load = (n) => import(`./deep/u${n}.js`).then((m) => m.default);

// all explanations of one question: [{ title, html }], or none (units 1 to 3)
export async function deepOf(id, unit) {
  if (unit < FROM) return [];
  const D = await load(unit);
  return (D.of[id] || '').split(' ').filter(Boolean).map((k) => ({ title: D.texts[k][0], html: deepText(D.texts[k][1]) }));
}
