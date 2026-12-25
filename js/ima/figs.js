// Small drawings for the lessons: path models, scatter plots, a scree plot, moderation lines. Plain SVG in the site's colours.
import { esc } from '../core.js';

const fig = (w, h, body, label, cap = '') => `<figure class="imafig"><svg viewBox="0 0 ${w} ${h}" style="max-width:${w}px" role="img" aria-label="${esc(label)}">${body}</svg>${cap ? `<figcaption>${cap}</figcaption>` : ''}</figure>`;
let n = 0;
const R = (x) => +x.toFixed(1);
const arrowDef = (id) => `<defs><marker id="${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="fi"/></marker></defs>`;

// nodes: { key: [x, y, 'line one|line two'] }, arrows: [from, to, text?]. A target written "a>b" is the middle of that arrow (a moderator).
export function pathModel(nodes, arrows, { w = 560, h = 220, cap = '', label = '' } = {}) {
  const id = 'ima-a' + (++n), rx = 58, ry = 28;
  const edge = (a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], k = 1 / Math.sqrt((dx / rx) ** 2 + (dy / ry) ** 2); return [a[0] + dx * k, a[1] + dy * k]; };
  const mid = (s) => { const [p, q] = s.split('>').map((k) => nodes[k]); return [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; };
  const lines = arrows.map(([f, t, txt]) => {
    const a = nodes[f], toMid = t.includes('>'), b = toMid ? mid(t) : nodes[t], s = edge(a, b), e = toMid ? b : edge(b, a);
    const level = Math.abs(e[1] - s[1]) < 12, up = e[1] < s[1];
    const mx = (s[0] + e[0]) / 2 + (level ? 0 : up ? -8 : 8), my = (s[1] + e[1]) / 2 - 8;
    return `<line x1="${R(s[0])}" y1="${R(s[1])}" x2="${R(e[0])}" y2="${R(e[1])}" class="ln" marker-end="url(#${id})"/>${txt ? `<text x="${R(mx)}" y="${R(my)}" class="tx s" text-anchor="${level ? 'middle' : up ? 'end' : 'start'}">${esc(txt)}</text>` : ''}`;
  }).join('');
  const circles = Object.values(nodes).map(([x, y, t]) => { const ls = t.split('|'); return `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" class="nd"/>${ls.map((l, i) => `<text x="${x}" y="${y + 4.5 + (i - (ls.length - 1) / 2) * 15}" class="tx" text-anchor="middle">${esc(l)}</text>`).join('')}`; }).join('');
  // in words for a screen reader: a question may ask what the arrows show
  const nm = (k) => nodes[k][2].replace('|', ' '), says = arrows.map(([f, t, txt]) => `${nm(f)} to ${t.includes('>') ? `the arrow from ${t.split('>').map(nm).join(' to ')}` : nm(t)}${txt ? ` (${txt})` : ''}`).join('; ');
  return fig(w, h, arrowDef(id) + lines + circles, label || `Path model with these arrows: ${says}`, cap);
}

// reflective (arrows from the circle to the boxes) next to formative (arrows from the boxes to the circle)
export function measureFig() {
  const id = 'ima-a' + (++n);
  const one = (ox, form, name, boxes, sub) => {
    const rows = boxes.map((b, i) => {
      const y = 40 + i * 60, cx = ox + 120, cy = 100 + (i - 1) * 10, ex = ox + 172;
      const ends = form ? `x1="${ex}" y1="${y}" x2="${cx}" y2="${cy}"` : `x1="${cx}" y1="${cy}" x2="${ex}" y2="${y}"`;
      return `<rect x="${ex}" y="${y - 17}" width="98" height="34" rx="7" class="bx"/><text x="${ex + 49}" y="${y + 4.5}" class="tx s" text-anchor="middle">${b}</text><line ${ends} class="ln" marker-end="url(#${id})"/>`;
    }).join('');
    return `<ellipse cx="${ox + 62}" cy="100" rx="60" ry="30" class="nd"/><text x="${ox + 62}" y="104.5" class="tx" text-anchor="middle">${name}</text>${rows}<text x="${ox + 135}" y="208" class="tx b" text-anchor="middle">${sub}</text>`;
  };
  return fig(600, 220, arrowDef(id) + one(10, false, 'Satisfaction', ['I am happy', 'I enjoy it', 'Good choice'], 'Reflective: arrows go out') + one(320, true, 'Service', ['Fast delivery', 'Easy returns', 'Kind staff'], 'Formative: arrows go in'), 'Left: arrows go from the construct Satisfaction to three questions. Right: arrows go from three parts to the construct Service.');
}

const frame = (w, h, xl, yl, lx = 24) => `<path d="M44 14V${h - 40}H${w - 14}" class="ax"/><text x="${(w + 30) / 2}" y="${h - 10}" class="tx s" text-anchor="middle">${esc(xl)}</text><text transform="translate(${lx} ${(h - 26) / 2}) rotate(-90)" class="tx s" text-anchor="middle">${esc(yl)}</text>`;

// scatter plot with the empty corner (NCA) or a trend line (regression). Made-up points, 0 to 1 on both axes, all under y = 0.12 + 0.95x.
const PTS = [[.06, .1], [.1, .2], [.14, .08], [.18, .27], [.22, .16], [.26, .34], [.3, .22], [.33, .42], [.36, .12], [.4, .49], [.43, .3], [.47, .55], [.5, .44], [.53, .2], [.56, .63], [.6, .52], [.62, .35], [.66, .73], [.7, .6], [.73, .42], [.77, .82], [.8, .7], [.84, .55], [.87, .92], [.91, .78], [.95, .98], [.97, .66]];
// distances from a line, for the pictures of a regression: the same spread from left to right
const DEV = [.35, -.7, .85, -.3, .6, -.9, .1, .95, -.55, .45, -.15, .75, -.8, .25, -.45, .9, -.95, .55, -.25, .7, -.65, .15, .8, -.85, .4, -.5, 1, -.1, -.75, .5];
const CLOUD = DEV.map((d, i) => { const x = .04 + (i / (DEV.length - 1)) * .92; return [x, .15 + .65 * x + d * .14]; });
export function scatter(mode, cap = 'Every dot is one customer. Made-up data.') {
  const w = 420, h = 290, X = (x) => 44 + x * (w - 66), Y = (y) => h - 40 - y * (h - 62), top = (1 - .12) / .95, line = mode === 'line', pts = line ? CLOUD : PTS;
  let b = frame(w, h, line ? 'Trust (the predictor)' : 'Trust (the condition)', 'Loyalty (the outcome)');
  if (mode === 'nca') b += `<path d="M${X(0)} ${Y(.12)}L${X(top)} ${Y(1)}H${X(0)}Z" class="zone"/><line x1="${X(0)}" y1="${Y(.12)}" x2="${X(top)}" y2="${Y(1)}" class="ln2"/><text x="${X(.05)}" y="${Y(.86)}" class="tx b">Empty corner</text><text x="${X(.05)}" y="${Y(.79)}" class="tx s">nobody is here</text>`;
  if (line) { // the real regression line of these dots
    const mean = (k) => pts.reduce((s, p) => s + p[k], 0) / pts.length, mx = mean(0), my = mean(1), sl = pts.reduce((s, [x, y]) => s + (x - mx) * (y - my), 0) / pts.reduce((s, [x]) => s + (x - mx) ** 2, 0), at = (x) => R(Y(my + sl * (x - mx)));
    b += `<line x1="${R(X(.02))}" y1="${at(.02)}" x2="${R(X(.99))}" y2="${at(.99)}" class="ln2"/>`;
  }
  b += pts.map(([x, y]) => `<circle cx="${X(x)}" cy="${Y(y)}" r="4.5" class="pt"/>`).join('');
  return fig(w, h, b, mode === 'nca' ? 'Scatter plot with an empty top left corner above the ceiling line' : 'Scatter plot with a regression line through the middle of the dots', cap);
}

// what is left over (residuals) at every predicted value: 'even' = a flat cloud, 'fan' = wider and wider, 'curve' = a U shape.
// Three of them in <div class="imafigs">...</div> stand side by side, on a phone under each other. Made-up points.
export function residuals(shape = 'even', cap = '') {
  const w = 300, h = 210, X = (x) => 44 + x * (w - 62), m = (h - 26) / 2, Y = (e) => m - e * (m - 22);
  const dots = DEV.map((d, i) => { const x = .04 + (i / (DEV.length - 1)) * .92; return [x, shape === 'fan' ? d * (.08 + .92 * x) : shape === 'curve' ? 5.4 * (x - .5) ** 2 - .55 + d * .16 : d * .72]; });
  const b = frame(w, h, 'Predicted value', 'Residual', 17) + `<line x1="44" x2="${w - 14}" y1="${R(Y(0))}" y2="${R(Y(0))}" class="dash"/><text x="38" y="${R(Y(0) + 4.5)}" class="tx s" text-anchor="end">0</text>` + dots.map(([x, e]) => `<circle cx="${R(X(x))}" cy="${R(Y(e))}" r="4" class="pt"/>`).join('');
  const say = { even: 'The dots lie above and below 0 with the same distance from left to right', fan: 'On the left the dots are close to 0. To the right they spread out more and more', curve: 'The dots are above 0 on the left, below 0 in the middle and above 0 again on the right' }[shape];
  return fig(w, h, b, `Plot of the residuals against the predicted values. ${say}`, cap);
}

export function scree(vals, cap = '') {
  const w = 420, h = 260, mx = Math.ceil(Math.max(...vals)), X = (i) => 80 + i * ((w - 120) / (vals.length - 1)), Y = (v) => h - 52 - (v / mx) * (h - 80), low = (v) => v < 1 && Y(v) - Y(1) < 27 && Y(0) - Y(v) > 24; // low: under the dot, because above it the number would stand on the dashed line
  const b = `<path d="M44 14V${h - 52}H${w - 14}" class="ax"/><text x="${(w + 30) / 2}" y="${h - 10}" class="tx s" text-anchor="middle">Factor number</text><text transform="translate(17 ${(h - 26) / 2}) rotate(-90)" class="tx s" text-anchor="middle">Eigenvalue</text>`
    + `<line x1="44" x2="${w - 14}" y1="${Y(1)}" y2="${Y(1)}" class="dash"/><text x="38" y="${R(Y(1) + 4.5)}" class="tx s" text-anchor="end">1</text><path d="M${vals.map((v, i) => `${X(i)} ${Y(v)}`).join('L')}" class="ln2"/>`
    + vals.map((v, i) => `<circle cx="${X(i)}" cy="${Y(v)}" r="5" class="pt"/>${low(v) ? `<text x="${X(i) - 4}" y="${Y(v) + 19}" class="tx s hal" text-anchor="end">` : `<text x="${X(i) + 7}" y="${Y(v) - (v < 1 ? 7 : 9)}" class="tx s hal">`}${v.toFixed(1)}</text><text x="${X(i)}" y="${h - 34}" class="tx s" text-anchor="middle">${i + 1}</text>`).join('');
  return fig(w, h, b, `Scree plot with the eigenvalues ${vals.map((v) => v.toFixed(1)).join(', ')} and a dashed line at 1`, cap);
}

// two lines: the effect for customers with a low and a high value of the moderator
export function slopes(lo, hi, cap = '') {
  const w = 440, h = 250, X = (x) => 70 + x * (w - 200), Y = (y) => h - 40 - y * (h - 62);
  const line = (a, c, t1, t2) => `<line x1="${X(0)}" y1="${Y(a[0])}" x2="${X(1)}" y2="${Y(a[1])}" class="${c}"/><text x="${X(1) + 8}" y="${Y(a[1])}" class="tx s">${t1}</text><text x="${X(1) + 8}" y="${Y(a[1]) + 15}" class="tx s">${t2}</text>`;
  return fig(w, h, frame(w, h, 'Satisfaction, from low to high', 'Loyalty') + line(lo, 'ln2 alt', 'Low switching', 'costs') + line(hi, 'ln2', 'High switching', 'costs'), `Slope plot, from low to high satisfaction. 0 is the bottom, 1 is the top. The line for low switching costs goes from ${lo[0]} to ${lo[1]}, the line for high switching costs from ${hi[0]} to ${hi[1]}`, cap);
}
