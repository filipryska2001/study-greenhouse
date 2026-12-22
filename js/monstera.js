// The leaf of the monstera, the site's main plant. Used by the greenhouse, the podium and (as a copy) the small plants.
// Drawn from photos of Monstera deliciosa (iNaturalist 250986941, 68225715, 15871179, 273062399, 18497511):
// - The leaf is a broad heart. Its side veins leave the midrib and bend towards the tip.
// - Between two side veins the leaf is open: a long slot with a round inner end, widest near that inner end and NARROWER at
//   the leaf edge, so the lobes come closer out there. It is not a wedge that is widest at the edge.
// - The slots stop well before the midrib. Between slot and midrib sits a small oval hole.
// - Some slots never reach the edge and stay long holes. Left and right are not mirror images.
const n = (v) => +v.toFixed(3);
const bez = (P, t) => { const u = 1 - t; return [0, 1].map((i) => u ** 3 * P[0][i] + 3 * u * u * t * P[1][i] + 3 * u * t * t * P[2][i] + t ** 3 * P[3][i]); };
// one half of the leaf edge, from the notch at the stalk (0, 0), round the back lobe, to the tip at (1.1, 0)
const EDGE = [[[0, 0], [-.05, .03], [-.2, .04], [-.22, .22]], [[-.22, .22], [-.23, .42], [-.02, .55], [.26, .56]], [[.26, .56], [.7, .57], [.88, .2], [1.14, 0]]];
const RIM = EDGE.flatMap((b, k) => Array.from({ length: 40 }, (_, i) => bez(b, (i + (k ? 1 : 0)) / 40)));
const near = (x) => { let b = 45; RIM.forEach((p, i) => { if (i > 45 && Math.abs(p[0] - x) < Math.abs(RIM[b][0] - x)) b = i; }); return b; };

// where the slots leave the midrib, where they reach the edge, where they start (0 = midrib, 1 = edge), half width
const HALF = [
  { slots: [[.03, -.02, .27, .024], [.14, .19, .22, .034], [.28, .42, .21, .036], [.43, .64, .22, .034], [.58, .83, .24, .029], [.75, .98, .32, .02]], shut: 2 },
  { slots: [[.06, .07, .25, .029], [.2, .3, .21, .036], [.35, .53, .21, .036], [.5, .74, .23, .032], [.66, .91, .27, .024]], shut: 1 },
];
// the same leaf with fewer and wider slots: for the logo and the icons, which are tiny
const BOLD = [
  { slots: [[.09, .08, .26, .046], [.29, .4, .23, .05], [.49, .73, .27, .043], [.7, .95, .36, .026]], shut: -1 },
  { slots: [[.17, .22, .25, .05], [.39, .57, .24, .048], [.6, .85, .3, .036]], shut: -1 },
];

// Gives the leaf as path data. The leaf is about 1.3 long and 1.06 wide, the stalk joins at 0, 0 and the tip points to +x.
// flip = mirror it, fine = false leaves out the small holes (for tiny drawings), bold = the leaf of the logo
export function monsteraLeaf({ flip = false, fine = true, bold = false } = {}) {
  let holes = '', veins = 'M0 0Q.6 .015 1.13 0';
  const halves = (bold ? BOLD : HALF).map(({ slots, shut }, h) => {
    const sg = (h ? -1 : 1) * (flip ? -1 : 1), P = ([x, y]) => `${n(x)} ${n(sg * y)}`;
    const way = (m, e) => { const [ex, ey] = RIM[near(e)]; return (u) => { const v = 1 - u, cx = m + (ex - m) * .16, cy = ey * .62; return [v * v * m + 2 * v * u * cx + u * u * ex, 2 * v * u * cy + u * u * ey]; }; };
    const beside = (f, u, w) => { const [a, b] = f(u - .01), [c, d] = f(u + .01), l = Math.hypot(c - a, d - b), [x, y] = f(u); return [x + (d - b) / l * w, y - (c - a) / l * w]; };
    // the slot, down one side, round the inner end and back along the other side (top = towards the tip)
    const slot = (f, u0, w, u1, round) => {
      const L = u1 - u0, end = w * (round ? .3 : bold ? .62 : .42), s = (k) => [beside(f, u1, k * end), beside(f, u0 + L * .66, k * w * .62), beside(f, u0 + L * .3, k * w * 1.05), beside(f, u0 + .015, k * w * 1.1)];
      const A = s(-1), B = s(1), q = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], i = f(u0 - .035);
      return `${P(A[0])}Q${P(A[1])} ${P(q(A[1], A[2]))}T${P(q(A[2], A[3]))}Q${P(A[3])} ${P(i)}Q${P(B[3])} ${P(q(B[3], B[2]))}Q${P(B[2])} ${P(q(B[2], B[1]))}Q${P(B[1])} ${P(B[0])}${round ? `Q${P(f(u1 + .05))} ${P(A[0])}` : ''}`;
    };
    const ends = [];
    slots.forEach(([m, e, u0, w], i) => {
      const f = way(m, e);
      if (i === shut) holes += `M${slot(f, u0, w, .84, true)}Z`; else ends.push([near(e), slot(f, u0, w, .985)]);
      if (fine) { const h0 = .055 + (i % 2) * .015, h1 = u0 - .075, a = f(h0), b = f(h1), k = (z) => beside(f, (h0 + h1) / 2, z * w * 1.1); if (bold ? m > .1 && m < .55 : i && i < 5) holes += `M${P(a)}Q${P(k(1))} ${P(b)}Q${P(k(-1))} ${P(a)}Z`; }
      // a side vein runs through the middle of every lobe
      const next = slots[i + 1]; if (next) { const g = way((m + next[0]) / 2, (e + next[1]) / 2); veins += `M${P(g(0))}Q${P([2 * g(.4)[0] - (g(0)[0] + g(.8)[0]) / 2, 2 * g(.4)[1] - (g(0)[1] + g(.8)[1]) / 2])} ${P(g(.8))}`; }
    });
    const top = (a) => { const g = (u) => [a[0] * u, a[1] * u * (1.15 - .15 * u)]; veins += `M0 0Q${P(g(.45))} ${P(g(.78))}`; }; top(RIM[36]); if (!h) top(RIM[62]);
    // walk along the edge; every lobe bulges a little and has round corners beside the slot
    let d = '', from = 0; const stops = [...ends, [RIM.length - 1, '']];
    for (const [to, cut] of stops) {
      const a = from ? from + 3 : 0, b = cut ? to - 3 : to, step = (b - a) / Math.max(2, Math.round((b - a) / 7));
      const at = (i, o = 1) => { const p = RIM[Math.round(i)]; return [p[0] * o, p[1] * o]; }, pts = [at(a)];
      for (let i = a + step; i < b - .5; i += step) pts.push(at(i, from && cut ? 1.006 : 1)); pts.push(at(b));
      d += d ? `Q${P(at(from + 1))} ${P(pts[0])}` : '';
      for (let i = 1; i < pts.length - 1; i++) { const m = i < pts.length - 2 ? [(pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2] : pts[i + 1]; d += `Q${P(pts[i])} ${P(m)}`; }
      if (cut) d += `Q${P(RIM[to - 1])} ${cut}`;
      from = to;
    }
    return d;
  });
  return { leaf: halves.map((d) => `M0 0${d}L0 0Z`).join('') + holes, veins };
}
