// Small drawings for the lessons: path models, loadings, scatter plots, a scree plot, moderation lines, an importance-performance map. Plain SVG in the site's colours.
import { esc } from '../core.js';

const fig = (w, h, body, label, cap = '') => `<figure class="imafig"><svg viewBox="0 0 ${w} ${h}" style="max-width:${w}px" role="img" aria-label="${esc(label)}">${body}</svg>${cap ? `<figcaption>${cap}</figcaption>` : ''}</figure>`;
let n = 0;
const R = (x) => +x.toFixed(1);
const arrowDef = (id) => `<defs><marker id="${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="fi"/></marker></defs>`;

// nodes: { key: [x, y, 'line one|line two'] }, arrows: [from, to, text?]. A target written "a>b" is the middle of that arrow (a moderator).
export function pathModel(nodes, arrows, { w = 560, h = 220, rx = 58, ry = 28, cap = '', label = '' } = {}) {
  const id = 'ima-a' + (++n);
  const edge = (a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], k = 1 / Math.sqrt((dx / rx) ** 2 + (dy / ry) ** 2); return [a[0] + dx * k, a[1] + dy * k]; };
  const mid = (s) => { const [p, q] = s.split('>').map((k) => nodes[k]); return [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; };
  const lines = arrows.map(([f, t, txt]) => {
    const a = nodes[f], toMid = t.includes('>'), b = toMid ? mid(t) : nodes[t], s = edge(a, b), e = toMid ? b : edge(b, a);
    const level = Math.abs(e[1] - s[1]) < 12, up = e[1] < s[1];
    const mx = (s[0] + e[0]) / 2 + (level ? 0 : up ? -8 : 8), my = (s[1] + e[1]) / 2 - 8;
    return `<line x1="${R(s[0])}" y1="${R(s[1])}" x2="${R(e[0])}" y2="${R(e[1])}" class="ln" marker-end="url(#${id})"/>${txt ? `<text x="${R(mx)}" y="${R(my)}" class="tx s" text-anchor="${level ? 'middle' : up ? 'end' : 'start'}">${esc(txt)}</text>` : ''}`;
  }).join('');
  const circles = Object.values(nodes).map(([x, y, t]) => { const ls = t.split('|'); return `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" class="nd"/>${ls.map((l, i) => `<text x="${x}" y="${y + 4.5 + (i - (ls.length - 1) / 2) * (ry > 30 ? 20 : 17)}" class="tx" text-anchor="middle">${esc(l)}</text>`).join('')}`; }).join('');
  // in words for a screen reader: a question may ask what the arrows show
  const nm = (k) => nodes[k][2].replace('|', ' '), says = arrows.map(([f, t, txt]) => `${nm(f)} to ${t.includes('>') ? `the arrow from ${t.split('>').map(nm).join(' to ')}` : nm(t)}${txt ? ` (${txt})` : ''}`).join('; ');
  return fig(w, h, arrowDef(id) + lines + circles, label || `Path model with these arrows: ${says}`, cap);
}

// reflective (arrows from the circle to the boxes) next to formative (arrows from the boxes to the circle). On a phone one under the other
export function measureFig() {
  const one = (form, name, boxes, cap, label) => {
    const id = 'ima-a' + (++n), rows = boxes.map((b, i) => {
      const y = 24 + i * 56, cx = 122, cy = 80 + (i - 1) * 10, ex = 176;
      const ends = form ? `x1="${ex}" y1="${y}" x2="${cx}" y2="${cy}"` : `x1="${cx}" y1="${cy}" x2="${ex}" y2="${y}"`;
      return `<rect x="${ex}" y="${y - 18}" width="112" height="36" rx="7" class="bx"/><text x="${ex + 56}" y="${y + 5}" class="tx s" text-anchor="middle">${b}</text><line ${ends} class="ln" marker-end="url(#${id})"/>`;
    }).join('');
    return fig(290, 162, `${arrowDef(id)}<ellipse cx="64" cy="80" rx="61" ry="30" class="nd"/><text x="64" y="85" class="tx" text-anchor="middle">${name}</text>${rows}`, label, cap);
  };
  return `<div class="imafigs">${one(false, 'Satisfaction', ['I am happy', 'I enjoy it', 'Good choice'], '<b>Reflective:</b> arrows go out', 'Reflective: arrows go from the construct Satisfaction to three questions')}${one(true, 'Service', ['Fast delivery', 'Easy returns', 'Kind staff'], '<b>Formative:</b> arrows go in', 'Formative: arrows go from three parts to the construct Service')}</div>`;
}

// one reflective construct: the loadings on the arrows, the squared loadings (what the construct explains) in the boxes
export function loadsFig(loads, { name = 'Trust', cap = '' } = {}) {
  const id = 'ima-a' + (++n), H = 62, h = loads.length * H, m = h / 2;
  const rows = loads.map((l, i) => {
    const y = H / 2 + i * H, d = i - (loads.length - 1) / 2, x1 = 124, y1 = m + d * 10, x2 = 252, mx = (x1 + x2) / 2, my = (y1 + y) / 2 - (d ? 13 : 7);
    return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y}" class="ln" marker-end="url(#${id})"/><text x="${mx}" y="${R(my)}" class="tx b" text-anchor="${d < 0 ? 'end' : d ? 'start' : 'middle'}">${l.toFixed(2)}</text><rect x="${x2}" y="${y - 24}" width="160" height="48" rx="7" class="bx"/><text x="${x2 + 80}" y="${y - 4}" class="tx" text-anchor="middle">${name} ${i + 1}</text><text x="${x2 + 80}" y="${y + 15}" class="tx s" text-anchor="middle">${l.toFixed(2)}² = ${(l * l).toFixed(2)}</text>`;
  }).join('');
  return fig(420, h, `${arrowDef(id)}<ellipse cx="64" cy="${m}" rx="60" ry="30" class="nd"/><text x="64" y="${m + 5}" class="tx" text-anchor="middle">${name}</text>${rows}`, `The construct ${name} points at ${loads.length} questions. ${loads.map((l, i) => `Question ${i + 1}: loading ${l.toFixed(2)}, squared ${(l * l).toFixed(2)}`).join('. ')}`, cap);
}

// importance-performance map (IPMA). points: [name, importance (0 to 0.5), performance (0 to 100)]. The dashed lines are the two averages.
// start = the corner at the bottom right is coloured and says "Start here"
export function ipma(points, { cap = '', start = false } = {}) {
  const w = 440, h = 320, L = 62, X = (x) => L + x * 2 * (w - L - 14), Y = (y) => h - 56 - y / 100 * (h - 70), avg = (k) => points.reduce((s, p) => s + p[k], 0) / points.length, mx = avg(1), my = avg(2);
  const tick = (x, y, t, a) => `<text x="${R(x)}" y="${R(y)}" class="tx s" text-anchor="${a}">${t}</text>`;
  const b = (start ? `<rect x="${R(X(mx))}" y="${R(Y(my))}" width="${R(X(0.5) - X(mx))}" height="${R(Y(0) - Y(my))}" class="zone"/><text x="${R((X(mx) + X(0.5)) / 2)}" y="${R(Y(0) - 14)}" class="tx b" text-anchor="middle">Start here</text>` : '')
    + `<path d="M${L} ${Y(100)}V${Y(0)}H${w - 14}" class="ax"/><text x="${(w + L - 14) / 2}" y="${h - 10}" class="tx s" text-anchor="middle">Importance (total effect)</text><text transform="translate(17 ${R(Y(50))}) rotate(-90)" class="tx s" text-anchor="middle">Performance (0 to 100)</text>`
    + [0, 0.1, 0.2, 0.3, 0.4, 0.5].map((v) => tick(X(v), Y(0) + 20, v || '0', 'middle')).join('') + [0, 50, 100].map((v) => tick(L - 6, Y(v) + 5, v, 'end')).join('')
    + `<line x1="${R(X(mx))}" x2="${R(X(mx))}" y1="${Y(100)}" y2="${Y(0)}" class="dash"/><line x1="${L}" x2="${w - 14}" y1="${R(Y(my))}" y2="${R(Y(my))}" class="dash"/>`
    // a name on the left side starts near its dot, so that also a long name stays inside of the frame
    + points.map(([t, x, y]) => `<circle cx="${R(X(x))}" cy="${R(Y(y))}" r="6" class="pt"/><text x="${R(X(x) - (x < mx ? 14 : 0))}" y="${R(Y(y) - 13)}" class="tx hal" text-anchor="${x < mx ? 'start' : 'middle'}">${esc(t)}</text>`).join('');
  return fig(w, h, b, `Importance-performance map. ${points.map(([t, x, y]) => `${t}: importance ${x.toFixed(2)}, performance ${y}`).join('. ')}. The average importance is ${mx.toFixed(2)}, the average performance is ${my.toFixed(0)}`, cap);
}

// bar chart of the paths from many bootstrap samples. counts = bars from the value `from` on, each 0.05 wide. lo and hi = the 95% interval (the coloured part)
export function bootFig(counts, from, lo, hi, cap = '') {
  const w = 300, h = 200, A = -0.15, X = (x) => 12 + (x - A) / 0.75 * (w - 24), base = h - 46, top = Math.max(...counts), H = (c) => c / top * (base - 14);
  const b = `<rect x="${R(X(lo))}" y="8" width="${R(X(hi) - X(lo))}" height="${base - 8}" class="zone"/>` + counts.map((c, i) => `<rect x="${R(X(from + i * 0.05) + 1)}" y="${R(base - H(c))}" width="${R(X(0.05) - X(0) - 2)}" height="${R(H(c))}" class="nd"/>`).join('')
    + `<path d="M12 ${base}H${w - 12}" class="ax"/><line x1="${R(X(0))}" x2="${R(X(0))}" y1="8" y2="${base}" class="ln" stroke-dasharray="5 4"/>` + [0, 0.2, 0.4, 0.6].map((v) => `<text x="${R(X(v) - (v === 0.6 ? 8 : 0))}" y="${base + 18}" class="tx s" text-anchor="middle">${v}</text>`).join('') + `<text x="${w / 2}" y="${h - 8}" class="tx s" text-anchor="middle">Path in each new sample</text>`;
  return fig(w, h, b, `Bar chart of the paths from ${counts.reduce((s, c) => s + c, 0).toLocaleString('en-US')} bootstrap samples. The middle 95% goes from ${lo.toFixed(3)} to ${hi.toFixed(3)}. Zero is ${lo > 0 || hi < 0 ? 'outside' : 'inside'} of it`.replace(/-(?=\d)/g, '−'), cap);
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
