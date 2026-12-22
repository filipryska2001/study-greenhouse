// The greenhouse behind the page: a glass roof, a path and lots of plants, drawn as one SVG.
// There are 20 layouts (mostly jungle, plus desert, carnivorous plants, a fern grotto, a Mediterranean
// corner and a lily pond). Every page load picks a different one than last time.
// Colours come from CSS variables (--gh-*), so light and dark mode both work.

// Buildings are inspired by real glasshouses: Kew's Victorian palm house (tiers), the Eden Project
// biomes (geodesic), the Cloud Forest in Gardens by the Bay (cloud + mountain), the Barbican conservatory
// (brutal), the Copenhagen palm house with its spiral stair (dome + spiral), plus modern boxes and gables.
// Some layouts have animals (butterflies, a hummingbird, a parrot, koi, a frog, a gecko, bees, a dragonfly,
// a lizard). They live in a second small SVG so their gentle movement never repaints the big scene.
// Every layout has its own light and colours (mood), building (roof), extra effects (fx) and
// how thick the leaves in front are (front). Two reloads in a row never share a mood or a building.
const LAYOUTS = [
  // 13 jungle houses
  { theme: 'jungle', seed: 11, roof: 'geodesic', vp: 0.5, hz: 0.5, feature: 'fountain', mood: 'noon', fx: 'beams', front: .9, animals: ['butterflies', 'hummingbird'], name: 'Bubble biome at noon (after the Eden Project)' },
  { theme: 'jungle', seed: 23, roof: 'tiers', vp: 0.42, hz: 0.48, feature: 'pond', mood: 'golden', fx: 'rays', front: 1, animals: ['parrot', 'koi'], name: 'Victorian palm house, golden hour (after Kew)' },
  { theme: 'jungle', seed: 37, roof: 'cloud', vp: 0.56, hz: 0.5, feature: 'mountain', mood: 'mist', fx: 'mist', front: .9, name: 'Cloud forest mountain in the mist (after Gardens by the Bay)' },
  { theme: 'jungle', seed: 41, roof: 'gable', vp: 0.5, hz: 0.48, feature: 'fountain', mood: 'dawn', fx: 'sun', front: .8, animals: ['butterflies'], name: 'Banana grove at dawn' },
  { theme: 'jungle', seed: 53, roof: 'brutal', vp: 0.44, hz: 0.47, feature: 'pond', mood: 'rain', fx: 'rain', front: .9, animals: ['frog'], name: 'Concrete jungle in the rain (after the Barbican)' },
  { theme: 'jungle', seed: 67, roof: 'dome', vp: 0.56, hz: 0.45, feature: 'spiral', mood: 'twilight', fx: 'lanterns', front: 1, name: 'Spiral stair dome at dusk (after the Copenhagen palm house)' },
  { theme: 'jungle', seed: 71, roof: 'cube', vp: 0.44, hz: 0.44, feature: 'none', mood: 'emerald', fx: 'beams', front: .7, animals: ['parrot', 'butterflies'], parrots: 2, name: 'Emerald glass box' },
  { theme: 'jungle', seed: 83, roof: 'arch', vp: 0.66, hz: 0.47, feature: 'fountain', mood: 'sunset', fx: 'sun', front: 1, animals: ['hummingbird'], name: 'Tropical hall at sunset' },
  { theme: 'jungle', seed: 97, roof: 'tiers', vp: 0.52, hz: 0.46, feature: 'pond', mood: 'night', fx: 'lanterns', front: 1.1, name: 'Night palm house with lanterns' },
  { theme: 'jungle', seed: 101, roof: 'arch', vp: 0.5, hz: 0.42, feature: 'none', mood: 'calathea', fx: 'petals', front: 1.4, animals: ['butterflies'], name: 'Red leaf tunnel' },
  { theme: 'jungle', seed: 113, roof: 'geodesic', vp: 0.4, hz: 0.48, feature: 'pond', mood: 'lagoon', fx: 'rays', front: .8, animals: ['koi', 'dragonfly'], name: 'Blue lagoon biome' },
  { theme: 'jungle', seed: 127, roof: 'panes', vp: 0.58, hz: 0.44, feature: 'fountain', mood: 'noon', fx: 'petals', front: 1, animals: ['gecko', 'bees'], name: 'Botanic court' },
  { theme: 'jungle', seed: 131, roof: 'cloud', vp: 0.44, hz: 0.5, feature: 'mountain', mood: 'emerald', fx: 'beams', front: 1, animals: ['hummingbird', 'parrot'], name: 'Emerald waterfall mountain' },
  // 3 desert houses
  { theme: 'desert', seed: 211, roof: 'cube', vp: 0.5, hz: 0.5, feature: 'none', mood: 'desertnoon', fx: 'sun', front: 1, animals: ['lizard', 'bees'], name: 'Cactus house at noon' },
  { theme: 'desert', seed: 223, roof: 'dome', vp: 0.4, hz: 0.48, feature: 'rocks', mood: 'desertdusk', fx: 'rays', front: 1, name: 'Desert dome at sunset' },
  { theme: 'desert', seed: 239, roof: 'panes', vp: 0.62, hz: 0.5, feature: 'rocks', mood: 'dawn', fx: 'petals', front: .9, animals: ['bees'], name: 'Succulent garden at dawn' },
  // 2 carnivorous houses
  { theme: 'carnivore', seed: 307, roof: 'gable', vp: 0.46, hz: 0.45, feature: 'pond', mood: 'bog', fx: 'mist', front: 1.1, animals: ['dragonfly', 'frog'], name: 'Foggy bog garden' },
  { theme: 'carnivore', seed: 311, roof: 'brutal', vp: 0.54, hz: 0.47, feature: 'none', mood: 'twilight', fx: 'lanterns', front: 1, name: 'Pitcher plants on concrete terraces' },
  // fern grotto, Mediterranean
  { theme: 'grotto', seed: 401, roof: 'tiers', vp: 0.4, hz: 0.45, feature: 'fountain', mood: 'rain', fx: 'beams', front: 1.1, animals: ['gecko'], name: 'Fern house' },
  { theme: 'med', seed: 503, roof: 'gable', vp: 0.6, hz: 0.49, feature: 'fountain', mood: 'golden', fx: 'sun', front: .8, animals: ['bees', 'butterflies'], name: 'Olive court' },
];
// (20 in total: 13 jungle, 3 desert, 2 carnivorous, 1 grotto, 1 Mediterranean)

// Light and colour for each mood. Missing colours fall back to the --gh-* defaults in style.css.
const MOODS = {
  noon: { sky1: '#bfe3f5', sky2: '#eaf6ee', air: '#ecf5ef', frame: '#6f8f9c', floor: '#d6dfc6', path: '#d6cdb2', stone: '#ece7d6', stoneb: '#cfc9b6', water: '#7fc3d6', l1: '#8fd47a', l2: '#59b457', l3: '#3a9446', l4: '#25793a', stem: '#4f9a55', flower: '#ff8a3d', beak: '#ff6a2a' },
  golden: { sky1: '#ffc879', sky2: '#fde7c2', air: '#f9ead2', frame: '#a8875a', floor: '#e6d1a6', path: '#dcc092', stone: '#f1dcb0', stoneb: '#d9c094', water: '#d4c48a', l1: '#c9d27a', l2: '#9cb052', l3: '#779244', l4: '#5b7636', stem: '#87954a', flower: '#ec5b32', beak: '#d8431f', trunk: '#8a6a44' },
  mist: { sky1: '#d9e3e3', sky2: '#e8eeec', air: '#e6ecea', frame: '#93a8a8', floor: '#d2dad6', path: '#c8d0cc', stone: '#dde3e0', stoneb: '#c5ceca', water: '#adc6c4', l1: '#a3c1b3', l2: '#7ea797', l3: '#62897b', l4: '#4c7264', stem: '#6f9486', flower: '#d8907e' },
  dawn: { sky1: '#f9c6c0', sky2: '#f8e6da', air: '#f8ebe3', frame: '#b294a0', floor: '#ead9cc', path: '#e2cbbb', stone: '#f2e1d4', stoneb: '#dcc6b8', water: '#b6cbe2', l1: '#a3c8a8', l2: '#77aa8c', l3: '#578c74', l4: '#3f735f', stem: '#6c9a82', flower: '#f07d8a', beak: '#e85d6e', cactus: '#8fb59a', sand: '#f1dccb', sandpath: '#f7e8dc' },
  rain: { sky1: '#b9c9d2', sky2: '#d7e1e2', air: '#dbe3e3', frame: '#627f88', floor: '#c6d1cd', path: '#bcc6c2', stone: '#d1d9d5', stoneb: '#b6c1bd', water: '#86aab6', l1: '#77b48c', l2: '#46946c', l3: '#2f7756', l4: '#1f5f45', stem: '#3f8462', flower: '#ec7446' },
  twilight: { sky1: '#a9a1dc', sky2: '#e0d2e9', air: '#e4dceb', frame: '#7f7aab', floor: '#d1cadb', path: '#c7bfd3', stone: '#dbd3e3', stoneb: '#c1b8cc', water: '#9cadde', l1: '#88b6a6', l2: '#5f978b', l3: '#447b73', l4: '#31625d', stem: '#56877d', flower: '#f39f52', pitcher: '#b0506a', dew: '#ff7fa0' },
  emerald: { sky1: '#e1f3cf', sky2: '#cfe8c6', air: '#dfeed6', frame: '#3f6e50', floor: '#c4d8b8', path: '#c2cca8', stone: '#dce5cc', stoneb: '#bfcbad', water: '#6fbfac', l1: '#66c472', l2: '#36a352', l3: '#1c8444', l4: '#0f6835', stem: '#2d8a4a', flower: '#ffb02e', beak: '#ff8a1e' },
  sunset: { sky1: '#f4917a', sky2: '#f9d2b0', air: '#f8e0cf', frame: '#9e767a', floor: '#e9cdb8', path: '#dfbaa1', stone: '#efd4bf', stoneb: '#d6b8a2', water: '#c8a2b6', l1: '#a7bf82', l2: '#7c9f60', l3: '#5d834e', l4: '#45683e', stem: '#6e8e58', flower: '#dc3f6a', beak: '#c42d55', trunk: '#7a5a4a' },
  night: { sky1: '#2f3f62', sky2: '#6d7d9a', air: '#56677f', frame: '#a3b2cc', floor: '#4c5b6d', path: '#5f6d7c', stone: '#728090', stoneb: '#65727f', water: '#5f80a6', l1: '#4f8f7a', l2: '#3a7565', l3: '#2b5e52', l4: '#1f4a42', stem: '#3f7565', vein: '#7fb0a0', flower: '#ffc25a', beak: '#ff9a3a', pot: '#8e6a5a', trunk: '#5e5446', lily: '#f2d6e4' },
  calathea: { sky1: '#fde0d2', sky2: '#f4e9dc', air: '#f5e9df', frame: '#a07f78', floor: '#e5d5c6', path: '#dccab8', stone: '#efe0d0', stoneb: '#d7c4b2', water: '#a9c6c0', l1: '#b5ca88', l2: '#cf6f63', l3: '#5d895c', l4: '#8a3c4f', stem: '#8a6a5a', flower: '#ffc94a', beak: '#ffa82a', vein: '#ffd9d0' },
  lagoon: { sky1: '#a9e0ea', sky2: '#dff3ef', air: '#e0f1ee', frame: '#4f8f9a', floor: '#cfe2d8', path: '#e7dcc0', stone: '#f2ead4', stoneb: '#d7cdb2', water: '#4fb6c8', l1: '#7fd0a0', l2: '#3fb07e', l3: '#1f9068', l4: '#137254', stem: '#2f9070', flower: '#ff7a8a', lily: '#ffd1dc' },
  desertnoon: { sky1: '#b9dff2', sky2: '#fbefd6', air: '#f8efdc', frame: '#8f9fa6', sand: '#f1d6a0', sandpath: '#f8e7bf', rock: '#d0a77a', cactus: '#6faa5e', agave: '#86b3a4', l1: '#b7cc8a', l2: '#93b46e', l3: '#76985a', flower: '#ff5f8f' },
  desertdusk: { sky1: '#f39a62', sky2: '#fbd6a2', air: '#f8e2c4', frame: '#a07a5a', sand: '#ebbf86', sandpath: '#f4d9a8', rock: '#c48a62', cactus: '#5f9050', agave: '#7c9f8c', l1: '#b2bf78', l2: '#8ea25c', l3: '#6e844a', flower: '#ffd13a' },
  bog: { sky1: '#e2dcc0', sky2: '#ebe9d6', air: '#e8e5d2', frame: '#8f8f6e', floor: '#c6c19e', path: '#bdb894', stone: '#d8d3b6', stoneb: '#c2bc9c', water: '#95a88f', l1: '#a9ba66', l2: '#7e954c', l3: '#5d783e', l4: '#465f30', stem: '#6e8648', pitcher: '#b8405a', trap: '#a9c656', tooth: '#d2485a', dew: '#ff5f86', flower: '#c93f6a' },
};
const VARS = (m) => Object.entries(MOODS[m] || {}).map(([k, v]) => `--gh-${k}:${v}`).join(';');

const W = 1600, H = 1000;
function mulberry(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const f = (n) => Math.round(n * 10) / 10;
const P = (pts) => 'M' + pts.map(([x, y]) => `${f(x)} ${f(y)}`).join(' L');
// one ellipse as a piece of a path, so many small leaves or drops of one colour can share a single <path> (much lighter for the browser)
const EL = (cx, cy, rx, ry = rx, rot = 0) => { const a = rot * Math.PI / 180, dx = rx * Math.cos(a), dy = rx * Math.sin(a); return `M${f(cx - dx)} ${f(cy - dy)}a${f(rx)} ${f(ry)} ${f(rot)} 1 0 ${f(2 * dx)} ${f(2 * dy)}a${f(rx)} ${f(ry)} ${f(rot)} 1 0 ${f(-2 * dx)} ${f(-2 * dy)}Z`; };

export function makeScene(L) {
  const r = mulberry(L.seed);
  const R = (a, b) => a + r() * (b - a);
  const pick = (arr) => arr[Math.floor(r() * arr.length)];
  const vx = L.vp * W, vy = L.hz * H;
  const out = [];
  const g = (s) => out.push(s);

  // ---------- plant parts (all return SVG text) ----------
  // Every plant is drawn from photos of the real species and a short fact card (how many petals, how the leaf joins
  // the stem, which way things grow). Parts of one colour share one path, so a scene stays light.
  const leafPath = (len, wid) => `M0 0 C${f(len * .25)} ${f(-wid)} ${f(len * .75)} ${f(-wid)} ${f(len)} 0 C${f(len * .75)} ${f(wid)} ${f(len * .25)} ${f(wid)} 0 0Z`;
  // a point at angle a (degrees) and distance d from x, y
  const at = (x, y, a, d) => [x + Math.cos(a * Math.PI / 180) * d, y + Math.sin(a * Math.PI / 180) * d];
  // a pointed leaf or petal as a piece of a path: from x, y, len long in direction a, widest at `belly`
  const LF = (x, y, len, wid, a, belly = .45) => {
    const c = Math.cos(a * Math.PI / 180), s = Math.sin(a * Math.PI / 180), q = (u, v) => `${f(x + u * c - v * s)} ${f(y + u * s + v * c)}`;
    return `M${f(x)} ${f(y)}C${q(len * belly * .5, -wid)} ${q(len * (belly + .25), -wid)} ${q(len, 0)}C${q(len * (belly + .25), wid)} ${q(len * belly * .5, wid)} ${f(x)} ${f(y)}Z`;
  };
  // a heart-shaped leaf (pothos): the stalk joins in the notch of the heart, the other end is a sharp tip
  const HEART = (x, y, len, a) => {
    const c = Math.cos(a * Math.PI / 180), s = Math.sin(a * Math.PI / 180), q = (u, v) => `${f(x + u * len * c - v * len * s)} ${f(y + u * len * s + v * len * c)}`;
    return `M${f(x)} ${f(y)}C${q(-.22, -.12)} ${q(-.1, -.5)} ${q(.28, -.42)}C${q(.6, -.34)} ${q(.8, -.12)} ${q(1, 0)}C${q(.8, .12)} ${q(.6, .34)} ${q(.28, .42)}C${q(-.1, .5)} ${q(-.22, .12)} ${f(x)} ${f(y)}Z`;
  };
  // Monstera leaf: a broad heart, cut from the edge towards the midrib. The stem grows in direction a, bends over at its
  // end, and the leaf hangs down and outwards from there. A real leaf never points straight up.
  function monstera(x, y, s, a, c = 'l2') {
    const right = Math.cos(a * Math.PI / 180) >= 0, tilt = Math.abs(Math.cos(a * Math.PI / 180));
    const [jx, jy] = at(x, y, a, s * .62), b = right ? 68 - 46 * tilt : 112 + 46 * tilt;
    const [kx, ky] = at(x, y, a, s * .5);
    let p = `<path d="M${f(x)} ${f(y)} Q${f(kx)} ${f(ky)} ${f(jx)} ${f(jy)}" class="gh-stem" stroke-width="${f(s * .03)}"/>`;
    p += `<g transform="translate(${f(jx)} ${f(jy)}) rotate(${f(b)})">`;
    const len = s * .72, lobes = 6;
    // the leaf edge: t runs from the back lobe beside the stem (0) to the tip (1)
    const edge = (t, side, k = 1) => { const th = (162 - 162 * Math.pow(t, .85)) * Math.PI / 180, ro = s * (.25 + .24 * Math.sin(Math.PI * Math.min(1, t * 1.05 + .06)) - .08 * t) * k, m = len * t * t * .35 + len * t * .65; return `${f(m + Math.cos(th) * ro)} ${f(side * Math.sin(th) * ro)}`; };
    let d = '', vn = `M0 0 L${f(len * 1.12)} 0`;
    for (const side of [-1, 1]) {
      let o = `M0 0`;
      for (let i = 0; i < lobes; i++) {
        const t0 = i / lobes + (i ? .015 : 0), t1 = (i + 1) / lobes - (i === lobes - 1 ? .06 : .015);
        vn += `M${edge((t0 + t1) / 2, side, .03)} L${edge((t0 + t1) / 2, side, .7)}`;
        if (i) o += `L${edge(t0 - .015, side, .2)}`;
        for (let q = 0; q <= 5; q++) o += `L${edge(t0 + (t1 - t0) * q / 5, side, q === 0 || (q === 5 && i < lobes - 1) ? .95 : 1)}`;
        if (i < lobes - 1) o += `L${edge(t1 + .012, side, .2)}`;
      }
      d += o + `L${f(len + s * .24)} 0Z`;
    }
    p += `<path d="${d}" class="gh-${c} gh-mleaf" stroke-width="${f(Math.max(1, s * .008))}"/>`;
    p += `<path d="${vn}" class="gh-vein" stroke-width="${f(s * .01)}"/></g>`;
    return p;
  }
  // a small monstera plant: stems fan out of one point and the leaves hang to all sides
  const monsteraPlant = (x, y, s, a) => [[-98, .8, 'l3'], [-158, .8, 'l3'], [-24, .8, 'l3'], [-128, .95, 'l2'], [-54, .95, 'l2']].map(([b, k, c]) => monstera(x, y, s * .62 * k, b + (a + 90) * .2, c)).join('');
  // Banana leaf: a long paddle with almost parallel edges, a thick pale midrib, and tears that run from the edge
  // along the side veins to the midrib.
  function banana(x, y, s, a, c = 'l3') {
    let p = `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(a)})"><path d="M0 0 L${f(s * .36)} 0" class="gh-stem" stroke-width="${f(s * .04)}"/>`;
    const x0 = s * .33, len = s, w = (t) => s * .19 * Math.pow(Math.sin(Math.PI * Math.min(1, .08 + t * .92)), .38);
    const tears = { '-1': [.24, .47, .71], 1: [.35, .58, .82] };
    let d = `M${f(x0)} 0`;
    for (const side of [-1, 1]) {
      const ts = tears[side], pts = []; for (let k = 0; k <= 12; k++) pts.push([k / 12, 0]); for (const t of ts) pts.push([t, 1]);
      pts.sort((m, n) => m[0] - n[0]);
      const line = pts.map(([t, cut]) => cut ? `L${f(x0 + len * (t - .01))} ${f(side * w(t))}L${f(x0 + len * (t - .035))} ${f(side * w(t) * .12)}L${f(x0 + len * (t + .018))} ${f(side * w(t) * .97)}` : `L${f(x0 + len * t)} ${f(side * (t === 1 ? 0 : w(t)))}`).join('');
      d += side < 0 ? line : `M${f(x0)} 0${line}`;
      d += 'Z';
    }
    p += `<path d="${d}" class="gh-${c}"/><path d="M${f(x0)} 0 L${f(x0 + len * .97)} 0" class="gh-vein" stroke-width="${f(s * .018)}"/></g>`;
    return p;
  }
  // Feather palm: fronds arch up and out, the outer ones hang; leaflets on both sides of each frond
  function palm(x, y, s, n = 9, c = 'l2', low = 0) {
    let p = '';
    for (let i = 0; i < n; i++) {
      const a = -180 - low + (i + .5) * (180 + 2 * low) / n + R(-8, 8), rad = a * Math.PI / 180, len = s * R(.75, 1), side = Math.cos(rad);
      const pts = []; for (let k = 0; k <= 16; k++) { const t = k / 16; pts.push([x + Math.cos(rad) * len * t + (side < 0 ? -1 : 1) * len * .3 * (1 - Math.abs(side)) * t * t, y + Math.sin(rad) * len * t + len * (.2 + .3 * Math.abs(side)) * t * t]); }
      p += `<path d="${P(pts)}" class="gh-stem" stroke-width="${f(s * .012)}"/>`;
      // all the leaflets of one frond are one path (same look, far fewer elements)
      let fr = '';
      for (let k = 2; k < 16; k++) {
        const [px, py] = pts[k], [qx, qy] = pts[k + 1], d = Math.atan2(qy - py, qx - px), ll = s * .2 * (1 - k / 20);
        for (const sd of [-1, 1]) fr += `M${f(px)} ${f(py)}l${f(Math.cos(d + sd * .95) * ll)} ${f(Math.sin(d + sd * .95) * ll + ll * .3)}`;
      }
      p += `<path d="${fr}" class="gh-frond gh-s${c}" stroke-width="${f(s * .018)}"/>`;
    }
    return p;
  }
  function palmTree(x, y, s) {
    const lean = R(-.25, .25), tx = x + s * lean, ty = y - s;
    let p = `<path d="M${f(x)} ${f(y)} Q${f(x + s * lean * .2)} ${f(y - s * .5)} ${f(tx)} ${f(ty)}" class="gh-trunk" stroke-width="${f(s * .045)}"/>`;
    // leaf scars: rings that follow the trunk
    let rg = ''; for (let k = 1; k < 12; k++) { const t = k / 12, px = x + 2 * t * (1 - t) * s * lean * .2 + t * t * s * lean, py = y - s * t; rg += `M${f(px - s * .02)} ${f(py)}l${f(s * .04)} 0`; }
    p += `<path d="${rg}" class="gh-ring"/>`;
    return p + palm(tx, ty, s * .55, 11, 'l3', 28);
  }
  // Sword fern: fronds from one point arch over to the sides, small leaflets in pairs, shorter towards the tip
  function fern(x, y, s, c = 'l1') {
    let p = '';
    for (let i = 0; i < 9; i++) {
      const a = (-170 + i * 20 + R(-6, 6)) * Math.PI / 180, len = s * R(.7, 1), side = Math.cos(a), pts = [];
      for (let k = 0; k <= 14; k++) { const t = k / 14; pts.push([x + side * len * t + (side < 0 ? -1 : 1) * len * .34 * (1 - Math.abs(side)) * t * t, y + Math.sin(a) * len * t * .95 + len * (.2 + .4 * Math.abs(side)) * t * t]); }
      p += `<path d="${P(pts)}" class="gh-stem" stroke-width="${f(s * .012)}"/>`;
      let fr = '';
      for (let k = 1; k < 14; k++) {
        const [px, py] = pts[k], [qx, qy] = pts[k + 1], d = Math.atan2(qy - py, qx - px), ll = s * .12 * Math.sin(Math.PI * Math.min(1, .28 + k / 18)) + s * .01;
        for (const sd of [-1, 1]) fr += `M${f(px)} ${f(py)}l${f(Math.cos(d + sd * 1.2) * ll)} ${f(Math.sin(d + sd * 1.2) * ll)}`;
      }
      p += `<path d="${fr}" class="gh-frond gh-s${c}" stroke-width="${f(s * .028)}"/>`;
    }
    return p;
  }
  // Bird of paradise: paddle leaves on long stalks in a fan. Each flower sits on its own stalk from the ground: a beak
  // (spathe) that points sideways, and out of it 3 orange sepals standing up and one blue arrow.
  function bird(x, y, s) {
    let p = '';
    for (let i = 0; i < 5; i++) { const a = -90 + (i - 2) * 16 + R(-5, 5); p += `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(a)})"><path d="M0 0 L${f(s * .5)} 0" class="gh-stem" stroke-width="${f(s * .02)}"/><path d="${LF(s * .46, 0, s * .56, s * .12, 0, .4)}" class="gh-l3"/><path d="M${f(s * .48)} 0 L${f(s * .98)} 0" class="gh-vein" stroke-width="${f(s * .009)}"/></g>`; }
    for (let i = 0; i < 2; i++) {
      const d = i ? 1 : -1, fx = x + (i ? s * .2 : -s * .16), fy = y - s * (.78 + i * .12), w = (u, v) => `${f(fx + d * u * s)} ${f(fy + v * s)}`;
      p += `<path d="M${f(x)} ${f(y)} Q${f(x + d * s * .05)} ${f(y - s * .5)} ${f(fx)} ${f(fy)}" class="gh-stem" stroke-width="${f(s * .02)}"/>`;
      const ang = (v) => (d > 0 ? v : 180 - v), [bx, by] = [fx + d * s * .035, fy - s * .02];
      p += `<path d="${LF(bx, by, s * .24, s * .034, ang(-118), .5)}${LF(bx, by, s * .27, s * .036, ang(-88), .5)}${LF(bx, by, s * .23, s * .034, ang(-60), .5)}" class="gh-flower"/>`;
      p += `<path d="${LF(bx, by, s * .25, s * .016, ang(-36), .75)}" class="gh-bluepetal"/>`;
      p += `<path d="M${w(-.025, .015)} C${w(0, -.045)} ${w(.1, -.045)} ${w(.29, -.035)} C${w(.18, .01)} ${w(.06, .05)} ${w(-.025, .015)}Z" class="gh-spathe"/>`;
    }
    return p;
  }
  // Guzmania bromeliad: a rosette of arching strap leaves, and in the middle a stalk with a star of coloured bracts
  function bromeliad(x, y, s) {
    const lv = { l1: '', l2: '' };
    for (let i = 0; i < 9; i++) {
      const a = -170 + i * 20 + R(-6, 6), sd = Math.cos(a * Math.PI / 180), len = s * .58, w = s * .045;
      const [mx, my] = at(x, y, a, len * .62), ex = x + sd * len * 1.05 + (sd < 0 ? -1 : 1) * len * .22 * (1 - Math.abs(sd)), ey = y + Math.sin(a * Math.PI / 180) * len * .95 + len * .26 * (.35 + Math.abs(sd));
      const [n1, n2] = [-Math.sin(a * Math.PI / 180) * w, Math.cos(a * Math.PI / 180) * w];
      lv[i % 2 ? 'l2' : 'l1'] += `M${f(x + n1)} ${f(y + n2)}Q${f(mx + n1 * 1.5)} ${f(my + n2 * 1.5)} ${f(ex)} ${f(ey)}Q${f(mx - n1 * 1.5)} ${f(my - n2 * 1.5)} ${f(x - n1)} ${f(y - n2)}Z`;
    }
    const cy = y - s * .3; let br = '';
    for (const a of [-168, -146, -122, -90, -58, -34, -12]) br += LF(x, cy, s * (a === -90 ? .22 : .19), s * .034, a, .4);
    for (const a of [-140, -90, -40]) br += LF(x, cy + s * .09, s * .13, s * .03, a, .4);
    return `<path d="${lv.l2}" class="gh-l2"/><path d="${lv.l1}" class="gh-l1"/><path d="M${f(x)} ${f(y)} V${f(cy)}" class="gh-stem" stroke-width="${f(s * .035)}"/><path d="${br}" class="gh-flower"/><path d="${EL(x, cy - s * .02, s * .028, s * .035)}" class="gh-pollen"/>`;
  }
  // Pothos in a hanging pot: long stems, heart-shaped leaves one by one on alternating sides, tips pointing down
  function hanging(x, y0, len, s) {
    const y = y0 + len;
    let p = `<path d="M${f(x)} ${f(y0)} L${f(x - s * .4)} ${f(y)} M${f(x)} ${f(y0)} L${f(x + s * .4)} ${f(y)}" class="gh-rope"/>`;
    let st = '', la = '', lb = '';
    for (let v = 0; v < 5; v++) {
      const vx0 = x + R(-s * .4, s * .4), vl = s * R(1.5, 3.5), pts = [];
      for (let k = 0; k <= 12; k++) { const t = k / 12; pts.push([vx0 + Math.sin(t * 5 + v) * s * .1, y + s * .02 + (s * .18 + vl) * t]); }
      st += P(pts);
      for (let k = 0; k <= 12; k++) { const [px, py] = pts[k], h = HEART(px, py, s * (k === 12 ? .2 : .27), k === 12 ? 90 : k % 2 ? 52 : 128); if (k % 3) la += h; else lb += h; }
    }
    p += `<path d="M${f(x - s * .45)} ${f(y)} L${f(x + s * .45)} ${f(y)} L${f(x + s * .32)} ${f(y + s * .4)} L${f(x - s * .32)} ${f(y + s * .4)}Z" class="gh-pot"/>`;
    return p + `<path d="${st}" class="gh-stem" stroke-width="1.6"/><path d="${lb}" class="gh-l2"/><path d="${la}" class="gh-l1"/>`;
  }
  // Saguaro: a ribbed column; the arms leave it sideways, bend and grow straight up. White flowers at the very tips.
  function cactus(x, y, s) {
    const w = s * .2, tips = [[x, y - s]]; let arms = '', ribs = '';
    const arm = (d, out, y0, top, aw) => {
      const ax = x + d * w * out, bend = w * .75, m = `M${f(x)} ${f(y0)} H${f(ax - d * bend)} Q${f(ax)} ${f(y0)} ${f(ax)} ${f(y0 - bend)} V${f(top + aw / 2)}`;
      arms += `<path d="${m}" class="gh-arm" stroke-width="${f(aw)}"/>`;
      for (const o of [-.26, 0, .26]) ribs += `M${f(ax - d * bend)} ${f(y0 + o * aw)} Q${f(ax + d * o * aw)} ${f(y0 + o * aw)} ${f(ax + d * o * aw)} ${f(y0 - bend)} V${f(top + aw * .25)}`;
      tips.push([ax, top]);
    };
    if (r() < .8) arm(-1, 1.45, y - s * .42, y - s * .84, w * .74);
    if (r() < .7) arm(1, 1.5, y - s * .3, y - s * .7, w * .7);
    let p = arms + `<path d="M${f(x - w * .46)} ${f(y)} L${f(x - w / 2)} ${f(y - s + w / 2)} a${f(w / 2)} ${f(w / 2)} 0 0 1 ${f(w)} 0 L${f(x + w * .46)} ${f(y)} Q${f(x)} ${f(y + w * .16)} ${f(x - w * .46)} ${f(y)}Z" class="gh-cactus"/>`;
    for (const dx of [-.36, -.22, -.08, .08, .22, .36]) ribs += `M${f(x + dx * w)} ${f(y - s + w * (.1 + dx * dx * 2.6))} V${f(y)}`;
    p += `<path d="${ribs}" class="gh-rib"/><path d="${ribs}" class="gh-spine"/>`;
    if (r() < .5) p += tips.map(([tx, ty]) => bloom(tx - w * .16, ty + w * .06, w * .17, -110) + bloom(tx + w * .16, ty + w * .06, w * .17, -70)).join('');
    return p;
  }
  // an open cactus flower seen from the side: a cup of many petals with a yellow middle
  const bloom = (x, y, q, a = -90, cls = 'gh-white') => { let d = ''; for (const o of [-70, -46, -23, 0, 23, 46, 70]) d += LF(x, y, q * 1.5, q * .42, a + o, .6); const [mx, my] = at(x, y, a, q * .75); return `<path d="${d}" class="${cls}"/><path d="${EL(mx, my, q * .38)}" class="gh-pollen"/>`; };
  // Barrel cactus: a ball with many ribs that meet at the crown, spines along the ribs, a ring of small yellow flowers on top
  function barrel(x, y, s) {
    const cy = y - s * .4, rx = s * .45, ry = s * .42; let rb = '', fl = '';
    for (const k of [.18, .5, .78]) for (const d of [0, 1]) rb += `M${f(x)} ${f(cy - ry * .97)}A${f(rx * k)} ${f(ry * .97)} 0 0 ${d} ${f(x)} ${f(cy + ry * .97)}`;
    for (const u of [-.2, -.1, 0, .1, .2]) fl += LF(x + u * s, cy - ry * (.97 - Math.abs(u) * .4), s * .085, s * .03, -90 + u * 130, .5) + LF(x + u * s, cy - ry * (.97 - Math.abs(u) * .4), s * .07, s * .03, -120 + u * 130, .5) + LF(x + u * s, cy - ry * (.97 - Math.abs(u) * .4), s * .07, s * .03, -60 + u * 130, .5);
    return `<ellipse cx="${f(x)}" cy="${f(cy)}" rx="${f(rx)}" ry="${f(ry)}" class="gh-cactus"/><path d="${rb}" class="gh-rib"/><path d="${rb}" class="gh-spine"/><path d="${fl}" class="gh-pollen"/>`;
  }
  // Prickly pear: flat pads, each one growing out of the top edge of the pad below; dots with fine spines; flowers on the rim
  function pear(x, y, s) {
    const pads = [[0, 0, .62, 0], [-.13, -.53, .5, -34], [.12, -.55, .52, 26], [-.36, -.86, .36, -8], [.33, -.93, .36, 4]];
    let d = '', dots = '', fl = '';
    pads.forEach(([px, py, l, a], i) => {
      const bx = x + px * s, by = y + py * s, L1 = l * s, q = (u, v) => { const t = (a - 90) * Math.PI / 180; return [bx + (u * Math.cos(t) - v * Math.sin(t)) * L1, by + (u * Math.sin(t) + v * Math.cos(t)) * L1]; }, S = (u, v) => q(u, v).map(f).join(' ');
      d += `M${S(-.02, -.1)}C${S(.2, -.34)} ${S(.95, -.52)} ${S(1, 0)}C${S(.95, .52)} ${S(.2, .34)} ${S(-.02, .1)}Z`;
      for (const [u, v] of [[.25, 0], [.45, -.17], [.45, .17], [.65, 0], [.7, -.25], [.7, .25], [.87, 0]]) { const [cx, cy] = q(u, v); dots += `M${f(cx)} ${f(cy)}h.1`; }
      if (i > 2) for (const v of [-.16, .16]) { const [cx, cy] = q(.95, v); fl += bloom(cx, cy, s * .035, a - 90 + v * 160, 'gh-flower'); }
    });
    return `<path d="${d}" class="gh-cactus gh-padedge"/><path d="${dots}" class="gh-areole" stroke-width="${f(Math.max(1.6, s * .016))}"/>${fl}`;
  }
  // Agave: a rosette of thick grey-blue leaves, broad in the middle, small teeth on the edges and one dark spine at each tip
  function agave(x, y, s) {
    const lv = [];
    for (let i = 0; i < 11; i++) {
      const a = -175 + i * 17 + R(-5, 5), len = s * R(.5, .7), d = LF(x, y, len, s * .1, a, .5);
      let tip = ''; const [ex, ey] = at(x, y, a, len * .93), [zx, zy] = at(x, y, a, len * 1.04); tip = `M${f(ex)} ${f(ey)}L${f(zx)} ${f(zy)}`;
      for (const v of [-1, 1]) for (const t of [.33, .43, .53, .63, .73, .83]) { const w = s * .1 * 3 * t * (1 - t), u = .75 * t * (1 - t) ** 2 + 2.25 * t * t * (1 - t) + t ** 3, [px, py] = at(x, y, a, len * u), /* a point on the edge of the leaf */ [qx, qy] = at(px, py, a + 90 * v, w), [tx, ty] = at(qx, qy, a + 50 * v, s * .016); tip += `M${f(qx)} ${f(qy)}L${f(tx)} ${f(ty)}`; }
      lv.push([Math.abs(a + 90), d, tip]);
    }
    lv.sort((m, n) => m[0] - n[0]); // the upright leaves are in the middle, the outer ones lie in front
    return lv.map(([, d, tip], i) => `<path d="${d}" class="gh-agave gh-leafedge${i % 2 ? ' gh-agave2' : ''}"/><path d="${tip}" class="gh-thorn" stroke-width="${f(s * .009)}"/>`).join('');
  }
  // White-topped pitcher plant (Sarracenia), a bog plant like the flytrap: tubes grow straight out of the ground, narrow
  // at the foot and wide at the mouth, with a rolled lip, red veins and an upright wavy lid behind the opening.
  function pitcher(x, y, s) {
    let p = '';
    for (const [dx, h, lean] of [[-.2, .74, -9], [.21, .8, 9], [.02, 1.1, 1]]) {
      const q = h * s;
      p += `<g transform="translate(${f(x + dx * s * .25)} ${f(y)}) rotate(${lean})"><path d="M${f(-q * .06)} ${f(-q * .84)} C${f(-q * .16)} ${f(-q * .95)} ${f(-q * .15)} ${f(-q * 1.02)} ${f(-q * .07)} ${f(-q)} Q0 ${f(-q * 1.07)} ${f(q * .07)} ${f(-q)} C${f(q * .15)} ${f(-q * 1.02)} ${f(q * .16)} ${f(-q * .95)} ${f(q * .06)} ${f(-q * .84)}Z" class="gh-lid"/>`;
      p += `<path d="M${f(-q * .02)} 0 C${f(-q * .025)} ${f(-q * .4)} ${f(-q * .06)} ${f(-q * .6)} ${f(-q * .09)} ${f(-q * .83)} L${f(q * .09)} ${f(-q * .83)} C${f(q * .06)} ${f(-q * .6)} ${f(q * .025)} ${f(-q * .4)} ${f(q * .02)} 0Z" class="gh-tube"/>`;
      p += `<path d="M${f(-q * .083)} ${f(-q * .8)} C${f(-q * .062)} ${f(-q * .62)} ${f(-q * .05)} ${f(-q * .55)} ${f(-q * .044)} ${f(-q * .48)} L0 ${f(-q * .3)} L${f(q * .044)} ${f(-q * .48)} C${f(q * .05)} ${f(-q * .55)} ${f(q * .062)} ${f(-q * .62)} ${f(q * .083)} ${f(-q * .8)}Z" class="gh-pitcher"/>`;
      p += `<path d="M${f(-q * .045)} ${f(-q * .8)} L${f(-q * .015)} ${f(-q * .4)} M0 ${f(-q * .79)} V${f(-q * .35)} M${f(q * .045)} ${f(-q * .8)} L${f(q * .015)} ${f(-q * .4)} M0 ${f(-q * .88)} V${f(-q * 1.01)} M${f(-q * .03)} ${f(-q * .88)} L${f(-q * .08)} ${f(-q * .97)} M${f(q * .03)} ${f(-q * .88)} L${f(q * .08)} ${f(-q * .97)}" class="gh-pveins" stroke-width="${f(q * .009)}"/>`;
      p += `<ellipse cx="0" cy="${f(-q * .83)}" rx="${f(q * .088)}" ry="${f(q * .034)}" class="gh-mouth" stroke-width="${f(q * .018)}"/></g>`;
    }
    return p;
  }
  // Venus flytrap: a rosette of leaves. Each leaf is a flat winged stalk with a trap at its end: two lobes hinged along
  // the middle, red inside, with a comb of long teeth on the outer edges (about 15 on each lobe).
  function flytrap(x, y, s) {
    const as = []; for (let i = 0; i < 4; i++) as.push(-150 + i * 40 + R(-8, 8));
    let st = '', lobes = ['', ''], red = ['', ''], teeth = '', hinge = '';
    const leaf = (a, k) => {
      const t = a * Math.PI / 180, S = s * k, q = (u, v) => `${f(x + (u * Math.cos(t) - v * Math.sin(t)) * S)} ${f(y + (u * Math.sin(t) + v * Math.cos(t)) * S)}`;
      st += `M${q(0, -.012)}C${q(.15, -.02)} ${q(.3, -.075)} ${q(.41, -.015)}L${q(.41, .015)}C${q(.3, .075)} ${q(.15, .02)} ${q(0, .012)}Z`;
      for (const v of [-1, 1]) {
        lobes[v > 0 ? 1 : 0] += `M${q(.4, 0)}C${q(.36, v * .17)} ${q(.76, v * .2)} ${q(.72, 0)}Z`;
        red[v > 0 ? 1 : 0] += `M${q(.43, v * .012)}C${q(.41, v * .125)} ${q(.7, v * .15)} ${q(.69, v * .012)}Z`;
        for (let j = 0; j < 15; j++) { const m = j / 14, b = (1 - m), cx = b * b * b * .4 + 3 * b * b * m * .36 + 3 * b * m * m * .76 + m * m * m * .72, cy = 3 * b * b * m * .17 + 3 * b * m * m * .2; teeth += `M${q(cx, v * cy)}L${q(cx + (m - .5) * .07, v * (cy + .06))}`; }
      }
      hinge += `M${q(.41, 0)}L${q(.71, 0)}`;
    };
    leaf(-186, .84); leaf(6, .84); leaf(-90, .72); as.forEach((a) => leaf(a, 1));
    return `<path d="${st}" class="gh-l2"/><path d="${teeth}" class="gh-tooth" stroke-width="${f(Math.max(.8, s * .009))}"/>${lobes.map((d) => `<path d="${d}" class="gh-trap"/>`).join('')}${red.map((d) => `<path d="${d}" class="gh-trapin"/>`).join('')}<path d="${hinge}" class="gh-tooth" stroke-width="${f(Math.max(1, s * .012))}"/>`;
  }
  // Cape sundew: a rosette of narrow leaves. The lower half is a bare stalk, the upper half a strap covered with red
  // hairs, each with a drop of sticky dew at its end.
  function sundew(x, y, s) {
    let stalk = '', blade = '', hair = '', dew = '';
    for (let i = 0; i < 7; i++) {
      const a = (-150 + i * 20) * Math.PI / 180, j = [R(-4, 4), R(-4, 4), R(-4, 4), R(-4, 4), R(-4, 4), R(-4, 4), R(-4, 4), R(-4, 4)];
      const ex = x + Math.cos(a) * s * .52, ey = y + Math.sin(a) * s * .62, mx = x + (ex - x) * .45, my = y + (ey - y) * .5, d = Math.atan2(ey - my, ex - mx);
      stalk += `M${f(x)} ${f(y)}L${f(mx)} ${f(my)}`; blade += `M${f(mx)} ${f(my)}L${f(ex)} ${f(ey)}`;
      for (let k = 0; k < 8; k++) for (const v of [-1, 1]) { const t = (k + .5) / 8, px = mx + (ex - mx) * t, py = my + (ey - my) * t, h = s * .055 + j[k] * s * .003, tx = px + Math.cos(d + v * 1.15) * h, ty = py + Math.sin(d + v * 1.15) * h; hair += `M${f(px)} ${f(py)}L${f(tx)} ${f(ty)}`; dew += `M${f(tx)} ${f(ty)}h.1`; }
    }
    const w = Math.max(1, s * .012);
    return `<path d="${stalk}" class="gh-sundew" stroke-width="${f(w * 1.3)}"/><path d="${hair}" class="gh-dewhair" stroke-width="${f(w * .5)}"/><path d="${blade}" class="gh-sundew" stroke-width="${f(w * 2.6)}"/><path d="${dew}" class="gh-dewdrop" stroke-width="${f(w * 1.7)}"/>`;
  }
  // Olive tree: a short, thick, twisted trunk that forks, a rounded grey-green crown of narrow leaves, small dark olives
  function olive(x, y, s) {
    const T0 = (u, v) => `${f(x + u * s)} ${f(y + v * s)}`;
    let p = `<path d="M${T0(-.075, 0)} C${T0(-.03, -.12)} ${T0(-.06, -.26)} ${T0(-.05, -.36)} C${T0(-.08, -.5)} ${T0(-.18, -.56)} ${T0(-.24, -.68)} L${T0(-.2, -.7)} C${T0(-.13, -.6)} ${T0(-.05, -.55)} ${T0(-.01, -.46)} C${T0(.01, -.55)} ${T0(0, -.65)} ${T0(.01, -.76)} L${T0(.04, -.76)} C${T0(.05, -.65)} ${T0(.04, -.56)} ${T0(.05, -.47)} C${T0(.1, -.54)} ${T0(.17, -.58)} ${T0(.23, -.68)} L${T0(.26, -.66)} C${T0(.2, -.52)} ${T0(.09, -.46)} ${T0(.06, -.34)} C${T0(.03, -.2)} ${T0(.06, -.1)} ${T0(.08, 0)}Z" class="gh-bark"/>`;
    p += `<path d="${EL(x, y - s * .82, s * .34, s * .2)}${EL(x - s * .24, y - s * .73, s * .2, s * .15)}${EL(x + s * .24, y - s * .73, s * .2, s * .15)}" class="gh-olive gh-crown"/>`;
    let lv = '', lv2 = '', ol = '', tw = '';
    for (let i = 0; i < 22; i++) {
      const ux = R(-s * .4, s * .4), uy = R(-s * .25, s * .2), rot = R(-40, 40);
      const cx = x + ux * .8, cy = y - s * .75 + uy * .6 * Math.sqrt(Math.max(.1, 1 - Math.pow(ux / (s * .46), 2)));
      const dir = -90 + ux / s * 150 + rot * .6; let d = LF(...at(cx, cy, dir, s * .13), s * .07, s * .012, dir, .5); // a twig: narrow leaves in pairs
      for (const k of [0, .045, .09]) for (const v of [-1, 1]) { const [px, py] = at(cx, cy, dir, s * k); d += LF(px, py, s * .075, s * .012, dir + v * 42, .5); }
      const [bx, by] = ux < -s * .13 ? [-.22, -.69] : ux > s * .13 ? [.245, -.67] : [.025, -.755]; // every twig grows out of the nearest branch
      tw += `M${f(x + bx * s)} ${f(y + by * s)}Q${at(cx, cy, dir, -s * .06).map(f).join(' ')} ${f(cx)} ${f(cy)}L${at(cx, cy, dir, s * .14).map(f).join(' ')}`; if (i % 2) lv += d; else lv2 += d;
      if (i % 3 === 0) ol += EL(cx, cy + s * .018, s * .011, s * .015);
    }
    return p + `<path d="${tw}" class="gh-trunk" stroke-width="${f(s * .005)}"/><path d="${lv}" class="gh-olive"/><path d="${lv2}" class="gh-olive2"/><path d="${ol}" class="gh-olivefruit"/>`;
  }
  // Lavender: a low bush of narrow grey-green leaves, thin bare stalks above it, each with a dense spike of small flowers
  // in rings that get smaller to the tip (and often one ring a little lower down)
  function lavender(x, y, s) {
    let st = '', fl = '', lf = '';
    for (let i = 0; i < 9; i++) {
      const ex = x + R(-s * .3, s * .3), ey = y - s * R(.5, .8), ux = ex - x, uy = ey - y;
      st += `M${f(x + ux * .1)} ${f(y)} L${f(ex)} ${f(ey)}`;
      for (let k = 0; k < 7; k++) { const t = k === 6 ? -.62 : -k * .085, w = s * (k === 6 ? .014 : .019 - .0022 * (5 - k) - .002), px = ex + ux * t * .35, py = ey + uy * t * .35 + s * .01; fl += EL(px - w * .8, py, w, w * .8, 25) + EL(px + w * .8, py, w, w * .8, -25); }
      const a = Math.atan2(uy, ux) * 180 / Math.PI;
      for (const [t, o] of [[.02, -24], [.05, 22], [.16, -30], [.2, 30]]) lf += LF(x + ux * t * 1.3, y + uy * t * .8, s * .2, s * .009, a + o, .5);
    }
    return `<path d="${st}" class="gh-stem" stroke-width="${f(Math.max(1, s * .008))}"/><path d="${lf}" class="gh-olive"/><path d="${fl}" class="gh-lav"/>`;
  }
  function pot(x, y, s, cls = 'gh-pot') { return `<path d="M${f(x - s * .5)} ${f(y - s * .6)} L${f(x + s * .5)} ${f(y - s * .6)} L${f(x + s * .38)} ${f(y)} L${f(x - s * .38)} ${f(y)}Z" class="${cls}"/><rect x="${f(x - s * .56)}" y="${f(y - s * .68)}" width="${f(s * 1.12)}" height="${f(s * .14)}" rx="3" class="${cls}"/>`; }
  // Moth orchid: broad leaves at the foot, one arching stalk. Each flower has 3 narrow sepals (one up, two down), 2 wide
  // petals left and right, and a small darker lip in the middle.
  function orchid(x, y, s) {
    const q = s * .056; let fl = '', lip = '', ped = '';
    const B = (t) => [x + 2 * t * (1 - t) * s * .1 + t * t * s * .46, y - 2 * t * (1 - t) * s * .85 - t * t * s * .66];
    for (const t of [.42, .6, .79, .97]) {
      const [sx, sy] = B(t), fx = sx + q * .2, fy = sy + q * 1.05; ped += `M${f(sx)} ${f(sy)}L${f(fx)} ${f(fy)}`;
      fl += LF(fx, fy, q * 1.15, q * .42, -90, .6) + LF(fx, fy, q * 1.1, q * .38, 126, .6) + LF(fx, fy, q * 1.1, q * .38, 54, .6);
      fl += EL(fx - q * .68, fy - q * .18, q * .62, q * .5, 12) + EL(fx + q * .68, fy - q * .18, q * .62, q * .5, -12);
      lip += LF(fx, fy - q * .05, q * .62, q * .3, 90, .7) + EL(fx, fy, q * .2, q * .2);
    }
    return `<path d="${LF(x, y, s * .36, s * .075, -158, .6)}${LF(x, y, s * .36, s * .075, -20, .6)}${LF(x, y, s * .26, s * .065, -128, .6)}" class="gh-l3"/><path d="M${f(x)} ${f(y)} Q${f(x + s * .1)} ${f(y - s * .85)} ${f(x + s * .46)} ${f(y - s * .66)}${ped}" class="gh-stem" stroke-width="${f(Math.max(1.2, s * .01))}"/><path d="${fl}" class="gh-orchid"/><path d="${lip}" class="gh-lip"/>`;
  }
  // Water lily: a round floating leaf with one narrow cut to its middle, where the stalk joins. The flower is a star of
  // many pointed petals in rows around yellow stamens.
  function lily(x, y, s) {
    const e = (a) => `${f(x + Math.cos(a * Math.PI / 180) * s)} ${f(y + Math.sin(a * Math.PI / 180) * s * .38)}`;
    let p = `<path d="M${f(x)} ${f(y)} L${e(-14)} A${f(s)} ${f(s * .38)} 0 1 1 ${e(-38)}Z" class="gh-l1"/>`;
    if (r() < .4) {
      const fx = x - s * .12, fy = y - s * .02; let a1 = '', a2 = '', a3 = '';
      const row = (n, len, w, up, off) => { let d = ''; for (let k = 0; k < n; k++) { const a = off + k * 360 / n, c = Math.cos(a * Math.PI / 180), z = Math.sin(a * Math.PI / 180), tx = c * len, ty = z * len * .45 - up; d += LF(fx, fy - up * .2, Math.hypot(tx, ty) || 1, w, Math.atan2(ty, tx) * 180 / Math.PI, .55); } return d; };
      a1 = row(10, s * .42, s * .062, s * .06, 0); a2 = row(9, s * .3, s * .055, s * .14, 20); for (let k = 0; k < 7; k++) a3 += LF(fx, fy - s * .06, s * .12, s * .018, -150 + k * 20, .6);
      p += `<path d="${a1}" class="gh-lily gh-lily2"/><path d="${a2}" class="gh-lily"/><path d="${a3}" class="gh-pollen"/>`;
    }
    return p;
  }

  // ---------- species per theme ----------
  const T = L.theme;
  const big = { jungle: [monstera, banana, monstera, banana], desert: [cactus, pear, agave], carnivore: [pitcher, banana, fern], grotto: [fern, fern, monstera], med: [olive, agave, lavender] }[T];
  const mid = { jungle: [palm, fern, bird, bromeliad, monsteraPlant], desert: [cactus, barrel, pear, agave], carnivore: [pitcher, flytrap, sundew, fern], grotto: [fern, bromeliad, orchid], med: [olive, lavender, agave] }[T];

  // ---------- sky, glass and frame ----------
  g(`<rect width="${W}" height="${H}" class="gh-air"/>`);
  g(`<rect width="${W}" height="${f(vy + 40)}" fill="url(#ghsky)"/>`);
  if (L.fx === 'sun' || L.fx === 'rays') g(`<circle cx="${f(vx + (L.vp < .5 ? 260 : -260))}" cy="${f(vy * .45)}" r="${L.fx === 'sun' ? 120 : 80}" class="gh-sun"/>`);
  if (L.fx === 'lanterns' && (L.mood === 'night' || L.mood === 'twilight')) { let st = ''; for (let k = 0; k < 40; k++) st += `<circle cx="${f(R(0, W))}" cy="${f(R(0, vy * .8))}" r="${f(R(1, 2.4))}" class="gh-star"/>`; g(st); }
  const frame = [];
  if (L.roof === 'tiers') {
    // Victorian palm house: a tall middle nave with lower curved aisles on both sides and a gallery
    const gal = [];
    for (let k = 0; k < 7; k++) {
      const t = k / 7, rx = (W * .78) * (1 - t * .85), ry = (vy + 70) * (1 - t * .8), base = vy + 50 - t * 4;
      const nw = rx * .52, aw = rx * .48, ah = ry * .42, nh = ry * .62;
      frame.push(`<path d="M${f(vx - nw - aw)} ${f(base)} Q${f(vx - nw - aw)} ${f(base - ah)} ${f(vx - nw)} ${f(base - ah)} A${f(nw)} ${f(nh)} 0 0 1 ${f(vx + nw)} ${f(base - ah)} Q${f(vx + nw + aw)} ${f(base - ah)} ${f(vx + nw + aw)} ${f(base)}" class="gh-frame" stroke-width="${f(5.5 - t * 4)}"/>`);
      frame.push(`<path d="M${f(vx - nw)} ${f(base - ah)} V${f(base)} M${f(vx + nw)} ${f(base - ah)} V${f(base)}" class="gh-frame" stroke-width="${f(3 - t * 2)}"/>`);
      gal.push([nw, base - ah]);
    }
    for (const side of [-1, 1]) { frame.push(`<path d="${P(gal.map(([nw, y]) => [vx + side * nw, y]))}" class="gh-frame" stroke-width="5"/><path d="${P(gal.map(([nw, y]) => [vx + side * nw, y + 22]))}" class="gh-frame" stroke-width="2"/>`); for (const [nw, y] of gal) frame.push(`<path d="M${f(vx + side * nw)} ${f(y)} v22" class="gh-frame" stroke-width="1.4"/>`); }
    for (let k = 1; k < 16; k++) { const a = Math.PI * k / 16; frame.push(`<path d="M${f(vx + Math.cos(a) * W * .1)} ${f(vy + 30 - Math.sin(a) * vy * .25)} L${f(vx + Math.cos(a) * W * .4)} ${f(vy - Math.sin(a) * (vy + 40))}" class="gh-frame" stroke-width="1.3"/>`); }
  } else if (L.roof === 'geodesic') {
    // Eden Project style biomes: bubbles made of hexagons
    const bubbles = [[vx, vy + 90, W * .62, vy + 160], [vx + (L.vp < .5 ? 1 : -1) * W * .52, vy + 120, W * .36, vy * .8]];
    let defs = '', hex = '';
    bubbles.forEach(([cx, cy, rx, ry], b) => {
      defs += `<clipPath id="ghb${b}"><ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(rx)}" ry="${f(ry)}"/></clipPath>`;
      const hs = b ? 54 : 74, hw = hs * Math.sqrt(3); let d = '';
      for (let row = -1; row * hs * 1.5 < ry * 2 + hs; row++) for (let col = -1; col * hw < rx * 2 + hw; col++) {
        const x = cx - rx + col * hw + (row % 2 ? hw / 2 : 0), y = cy - ry + row * hs * 1.5;
        d += 'M' + [0, 1, 2, 3, 4, 5, 0].map((q) => { const a = Math.PI / 3 * q + Math.PI / 6; return `${f(x + Math.cos(a) * hs)} ${f(y + Math.sin(a) * hs)}`; }).join(' L');
      }
      hex += `<g clip-path="url(#ghb${b})"><path d="${d}" class="gh-frame" stroke-width="${b ? 2 : 2.6}"/></g><ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(rx)}" ry="${f(ry)}" class="gh-frame" stroke-width="7"/>`;
    });
    frame.push(`<defs>${defs}</defs>${hex}`);
  } else if (L.roof === 'cloud') {
    // a huge curved glass shell like the Cloud Forest: long ribs sweeping over, a lens-shaped outline
    for (let k = 0; k < 13; k++) { const t = k / 12, x0 = -200 + t * (W + 400), top = 20 + Math.pow(Math.abs(t - .45), 2) * 500; frame.push(`<path d="M${f(x0)} ${f(H)} Q${f(x0 + (vx - x0) * .35)} ${f(top - 120)} ${f(vx + (x0 - vx) * .25)} ${f(vy - 40)}" class="gh-frame" stroke-width="${f(2 + (1 - Math.abs(t - .5)) * 3)}"/>`); }
    for (let j = 0; j < 6; j++) { const y = 30 + j * (vy - 40) / 6; frame.push(`<path d="M-50 ${f(y + 160)} Q${f(vx)} ${f(y - 80)} ${W + 50} ${f(y + 160)}" class="gh-frame" stroke-width="1.6"/>`); }
  } else if (L.roof === 'brutal') {
    // a concrete conservatory: stepped concrete balconies on both sides, a flat glass grid above
    for (let k = 0; k < 14; k++) { const x = vx + (k - 6.5) * 140; frame.push(`<path d="M${f(vx + (k - 6.5) * 26)} ${f(vy - 200)} L${f(x)} -20" class="gh-frame" stroke-width="2"/>`); }
    for (let j = 0; j < 5; j++) { const y = vy - 200 - j * j * 30; frame.push(`<path d="M-20 ${f(y - j * 30)} L${f(vx - 200)} ${f(vy - 200)} L${f(vx + 200)} ${f(vy - 200)} L${W + 20} ${f(y - j * 30)}" class="gh-frame" stroke-width="1.6"/>`); }
  } else if (L.roof === 'dome') {
    // a big round Victorian dome: meridians and rings of a half sphere, with a small lantern on top
    const base = vy + 70, Rx = W * .64, Ry = base + 30;
    const pt = (th, ph) => [vx + Rx * Math.cos(th) * Math.sin(ph), base - Ry * Math.sin(th) + Ry * .1 * Math.cos(th) * Math.cos(ph)];
    for (let i = -9; i <= 9; i++) { const ph = i * Math.PI / 20, pts = []; for (let k = 0; k <= 16; k++) pts.push(pt(k / 16 * Math.PI / 2, ph)); frame.push(`<path d="${P(pts)}" class="gh-frame" stroke-width="${i ? 2 : 3.4}"/>`); }
    for (let j = 0; j < 7; j++) { const th = j / 7 * Math.PI / 2, pts = []; for (let k = 0; k <= 24; k++) pts.push(pt(th, -Math.PI / 2 + k / 24 * Math.PI)); frame.push(`<path d="${P(pts)}" class="gh-frame" stroke-width="${f(4 - j * .4)}"/>`); }
  } else if (L.roof === 'cube') {
    // a modern glass box: a straight back wall, a flat ceiling grid and side walls in perspective
    const bw = 300, top = vy - 170, bot = vy + 14, bl = vx - bw, br = vx + bw;
    frame.push(`<path d="M${f(bl)} ${f(top)} H${f(br)} V${f(bot)} H${f(bl)}Z" class="gh-frame" stroke-width="3"/>`);
    for (const [x0, y0, x1, y1] of [[bl, top, -60, -60], [br, top, W + 60, -60], [bl, bot, -60, H * 1.4], [br, bot, W + 60, H * 1.4]]) frame.push(`<path d="M${f(x0)} ${f(y0)} L${f(x1)} ${f(y1)}" class="gh-frame" stroke-width="5"/>`);
    for (let k = 1; k < 12; k++) { const x = bl + 2 * bw * k / 12; frame.push(`<path d="M${f(x)} ${f(top)} L${f(vx + (x - vx) * 6)} ${f(top - (top + 60) * 1.02)}" class="gh-frame" stroke-width="1.6"/><path d="M${f(x)} ${f(top)} V${f(bot)}" class="gh-frame" stroke-width="1.2"/>`); }
    for (let k = 1; k < 8; k++) { const t = Math.pow(k / 8, 1.5), y = top - (top + 60) * t, half = bw + (W * .5 + 60 - bw + Math.abs(vx - W / 2)) * t; frame.push(`<path d="M${f(vx - half)} ${f(y)} H${f(vx + half)}" class="gh-frame" stroke-width="${f(1.2 + t * 3)}"/>`); }
    for (const side of [-1, 1]) for (let k = 1; k < 6; k++) { const t = Math.pow(k / 6, 1.4), x = (side < 0 ? bl : br) + side * (W * .55) * t; frame.push(`<path d="M${f(x)} ${f(top - (top + 60) * t)} V${f(bot + (H * 1.4 - bot) * t * .55)}" class="gh-frame" stroke-width="${f(1.4 + t * 4)}"/>`); }
  } else if (L.roof === 'arch') {
    for (let k = 0; k < 7; k++) {
      const t = k / 7, rx = (W * .75) * (1 - t * .85), ry = (vy + 60) * (1 - t * .8), cy = vy - 10 + t * 10;
      frame.push(`<path d="M${f(vx - rx)} ${f(cy + 60)} A${f(rx)} ${f(ry)} 0 0 1 ${f(vx + rx)} ${f(cy + 60)}" class="gh-frame" stroke-width="${f(5 - t * 3.5)}"/>`);
    }
    for (let k = 1; k < 14; k++) { const a = Math.PI * k / 14; frame.push(`<path d="M${f(vx + Math.cos(a) * W * .12)} ${f(vy + 50 - Math.sin(a) * vy * .2)} L${f(vx + Math.cos(a) * W * .75)} ${f(vy + 60 - Math.sin(a) * (vy + 60))}" class="gh-frame" stroke-width="1.6"/>`); }
  } else {
    // gable / panes: rafters converge on the vanishing point
    const ridgeY = L.roof === 'panes' ? -40 : vy * .15;
    for (let k = -10; k <= 10; k++) { const x = vx + k * W * .09; frame.push(`<path d="M${f(vx + k * 18)} ${f(vy - 30)} L${f(x)} ${f(k ? Math.max(-20, ridgeY + Math.abs(k) * vy * .08) : -20)}" class="gh-frame" stroke-width="${k ? 1.6 : 3}"/>`); }
    for (let k = 1; k < 7; k++) { const t = Math.pow(k / 7, 1.6), y = vy - 30 - (vy + 10) * t, half = 40 + t * W * .9; frame.push(`<path d="M${f(vx - half)} ${f(y + (L.roof === 'gable' ? t * 120 : 0))} L${f(vx)} ${f(y)} L${f(vx + half)} ${f(y + (L.roof === 'gable' ? t * 120 : 0))}" class="gh-frame" stroke-width="${f(1 + t * 2)}"/>`); }
  }
  // far glass wall
  if (!['cube', 'geodesic', 'cloud', 'brutal'].includes(L.roof)) for (let k = -8; k <= 8; k++) frame.push(`<path d="M${f(vx + k * 28)} ${f(vy - 34)} V${f(vy + 14)}" class="gh-frame" stroke-width="1"/>`);
  if (!['cube', 'geodesic', 'cloud', 'brutal'].includes(L.roof)) frame.push(`<path d="M${f(vx - 240)} ${f(vy - 34)} H${f(vx + 240)} M${f(vx - 240)} ${f(vy - 10)} H${f(vx + 240)}" class="gh-frame" stroke-width="1"/>`);
  // side walls
  if (['gable', 'panes', 'arch'].includes(L.roof)) for (const side of [-1, 1]) for (let k = 0; k < 5; k++) { const x = vx + side * (260 + k * k * 46); frame.push(`<path d="M${f(x)} ${f(vy - 34 - k * k * 14)} V${f(vy + 20 + k * k * 30)}" class="gh-frame" stroke-width="${f(1 + k * .6)}"/>`); }
  g(`<g class="gh-glass">${frame.join('')}</g>`);

  // concrete terraces with plants pouring over the edges (brutal)
  const vine = (x, y, len, c) => { const pts = []; for (let k = 0; k <= 14; k++) { const t = k / 14; pts.push([x + Math.sin(t * 6 + x) * 6, y + len * t]); } let v = `<path d="${P(pts)}" class="gh-stem" stroke-width="1.4"/>`; let lv = ''; for (let k = 1; k <= 14; k++) { const [px, py] = pts[k]; lv += HEART(px, py, 15, k === 14 ? 90 : k % 2 ? 50 : 130); } return v + `<path d="${lv}" class="gh-${c}"/>`; };
  if (L.roof === 'brutal') {
    let cb = '', vn = '';
    for (const side of [-1, 1]) for (let j = 0; j < 4; j++) {
      const ey = vy - 150 + j * 70, sy = ey - 260 + j * 230, ex = vx + side * (230 + j * 10), sx = side < 0 ? -30 : W + 30, th0 = 14, th1 = 70;
      cb += `<path d="M${f(sx)} ${f(sy)} L${f(ex)} ${f(ey)} L${f(ex)} ${f(ey + th0)} L${f(sx)} ${f(sy + th1)}Z" class="gh-concrete"/><path d="M${f(sx)} ${f(sy + th1)} L${f(ex)} ${f(ey + th0)}" class="gh-concrete2" stroke-width="3"/>`;
      for (let q = 0; q < 16; q++) { const t = Math.pow(r(), .7), x = ex + (sx - ex) * t, y = ey + th0 + (sy + th1 - ey - th0) * t; vn += vine(x, y - 4, (40 + 260 * t) * R(.5, 1.2), pick(['l1', 'l2', 'l3'])); }
    }
    g(cb); g(`<g class="gh-mid">${vn}</g>`);
  }

  // ---------- floor and path ----------
  const ground = { desert: 'gh-sand', med: 'gh-gravel' }[T] || 'gh-floor';
  g(`<path d="M0 ${f(vy + 10)} L${W} ${f(vy + 10)} L${W} ${H} L0 ${H}Z" class="${ground}"/>`);
  const pw = R(.22, .32) * W, bend = R(-120, 120);
  const pathD = `M${f(vx - 18)} ${f(vy + 12)} Q${f(vx + bend - pw * .3)} ${f(vy + (H - vy) * .55)} ${f(W * .5 - pw)} ${H} L${f(W * .5 + pw)} ${H} Q${f(vx + bend + pw * .3)} ${f(vy + (H - vy) * .55)} ${f(vx + 18)} ${f(vy + 12)}Z`;
  g(`<path d="${pathD}" class="${T === 'desert' ? 'gh-sandpath' : 'gh-path'}"/>`);
  if (T !== 'desert') {
    // stones get bigger towards the viewer
    let st = '';
    for (let k = 0; k < 26; k++) {
      const t = Math.pow((k + 1) / 27, 1.7), y = vy + 14 + (H - vy) * t, half = 18 + (pw - 18) * t, cx = vx + (W * .5 - vx) * t + bend * Math.sin(Math.PI * t) * .5;
      for (let q = 0; q < 3; q++) { const x = cx - half + (q + .5) * (2 * half / 3) + R(-8, 8) * t; const ww = half * .55, hh = 6 + 34 * t; st += `<rect x="${f(x - ww / 2)}" y="${f(y - hh / 2)}" width="${f(ww)}" height="${f(hh * .8)}" rx="${f(3 + 6 * t)}" class="gh-stone"/>`; }
    }
    g(`<g>${st}</g>`);
  }

  // ---------- low plants along both edges of the path ----------
  if (T !== 'desert') {
    let edge = '';
    const low = { jungle: [fern, bromeliad, fern], carnivore: [sundew, flytrap, fern], grotto: [fern, fern, orchid], med: [lavender, lavender, agave] }[T];
    for (let k = 0; k < 22; k++) {
      const t = Math.pow((k % 11 + 1) / 12, 1.4), side = k < 11 ? -1 : 1, y = vy + 20 + (H - vy) * t, half = 18 + (pw - 18) * t;
      const cx = vx + (W * .5 - vx) * t + bend * Math.sin(Math.PI * t) * .5;
      edge += pick(low)(cx + side * (half + 20 + 40 * t), y, 40 + 140 * t, -90);
    }
    g(`<g class="gh-mid">${edge}</g>`);
  }

  // ---------- far plants along the back wall ----------
  let far = '';
  const nFar = { jungle: 54, grotto: 44, carnivore: 40 }[T] || 30;
  for (let k = 0; k < nFar; k++) {
    const side = k % 2 ? 1 : -1, x = vx + side * R(40, 760), y = vy + R(0, 40), s = R(50, 110) * (1 + Math.abs(x - vx) / 900);
    far += pick(mid)(x, y, s, R(-140, -40));
  }
  g(`<g class="gh-far">${far}</g>`);
  if (L.fx === 'mist') for (let k = 0; k < 4; k++) g(`<ellipse cx="${f(vx + R(-300, 300))}" cy="${f(vy + 20 + k * 70)}" rx="${f(W * R(.5, .8))}" ry="${f(R(40, 80))}" class="gh-mist"/>`);

  // ---------- feature in the middle of the path ----------
  const fx = vx + bend * .45, fy = vy + (H - vy) * .42;
  let pondPads = ''; // the lily pads again, as holes in the fish layer, so the fish swim under them
  let pondEnd = -1, koiLayer = ''; // everything drawn after the pond goes above the fish (see the end of makeScene)
  if (L.feature === 'mountain') {
    // a green mountain covered in ferns and orchids, with a waterfall and a walkway around it
    const mx = vx + bend * .2, top = Math.max(40, vy - 330), base = vy + 150, mw = 330;
    g(`<path d="M${f(mx - mw)} ${f(base)} C${f(mx - mw * .8)} ${f(top + 140)} ${f(mx - mw * .35)} ${f(top)} ${f(mx)} ${f(top)} C${f(mx + mw * .4)} ${f(top)} ${f(mx + mw * .85)} ${f(top + 160)} ${f(mx + mw)} ${f(base)}Z" class="gh-l4"/>`);
    let mt = ''; for (let k = 0; k < 70; k++) { const u = r(), hgt = Math.pow(r(), .8), y = base - (base - top) * hgt * .95, half = mw * (1 - hgt * .8) * .95, x = mx + (u * 2 - 1) * half; mt += pick([fern, bromeliad, orchid, fern])(x, y, R(40, 80), R(-150, -30)); }
    g(`<g class="gh-mid">${mt}</g>`);
    let wf = `<path d="M${f(mx + 20)} ${f(top + 30)} C${f(mx + 30)} ${f(top + 160)} ${f(mx + 4)} ${f(base - 120)} ${f(mx + 24)} ${f(base)}" class="gh-fall" stroke-width="34"/>`;
    for (let k = 0; k < 6; k++) wf += `<path d="M${f(mx + 10 + k * 4)} ${f(top + 40 + k * 20)} C${f(mx + 22 + k * 3)} ${f(top + 170)} ${f(mx + k * 4)} ${f(base - 120)} ${f(mx + 16 + k * 4)} ${f(base)}" class="gh-spray"/>`;
    g(wf + `<ellipse cx="${f(mx + 24)}" cy="${f(base + 10)}" rx="120" ry="22" class="gh-water"/>`);
    g(`<path d="M${f(mx - mw * .85)} ${f(top + 200)} Q${f(mx)} ${f(top + 290)} ${f(mx + mw * .9)} ${f(top + 190)}" class="gh-frame" stroke-width="8"/><path d="M${f(mx - mw * .85)} ${f(top + 186)} Q${f(mx)} ${f(top + 276)} ${f(mx + mw * .9)} ${f(top + 176)}" class="gh-frame" stroke-width="2"/>`);
  } else if (L.feature === 'spiral') {
    // a white iron spiral staircase climbing into the dome
    const sx = vx + bend * .3, sb = vy + 120, st = Math.max(10, vy - 330); let sp = `<path d="M${f(sx)} ${f(sb)} V${f(st)}" class="gh-frame" stroke-width="5"/>`;
    const pts = [], pts2 = []; for (let k = 0; k <= 120; k++) { const t = k / 120, a = t * Math.PI * 9, y = sb - (sb - st) * t; pts.push([sx + Math.cos(a) * 46, y + Math.sin(a) * 9]); pts2.push([sx + Math.cos(a) * 46, y + Math.sin(a) * 9 - 26]); }
    sp += `<path d="${P(pts)}" class="gh-frame" stroke-width="3"/><path d="${P(pts2)}" class="gh-frame" stroke-width="1.6"/>`;
    for (let k = 0; k <= 120; k += 4) sp += `<path d="M${f(pts[k][0])} ${f(pts[k][1])} V${f(pts2[k][1])}" class="gh-frame" stroke-width="1"/>`;
    g(sp + `<path d="M${f(sx - 140)} ${f(st + 20)} H${f(sx + 140)}" class="gh-frame" stroke-width="6"/>`);
  } else if (L.feature === 'pond' || T === 'carnivore') {
    g(`<ellipse cx="${f(fx)}" cy="${f(fy + 30)}" rx="${f(pw * .95)}" ry="${f(pw * .22)}" class="gh-water"/>`);
    let pads = ''; for (let k = 0; k < 9; k++) pads += lily(fx + R(-pw * .8, pw * .8), fy + 30 + R(-pw * .15, pw * .15), R(14, 26));
    g(pads); pondPads = pads; pondEnd = out.length;
  } else if (L.feature === 'fountain') {
    g(`<ellipse cx="${f(fx)}" cy="${f(fy + 40)}" rx="${f(pw * .55)}" ry="${f(pw * .13)}" class="gh-stoneb"/><ellipse cx="${f(fx)}" cy="${f(fy + 34)}" rx="${f(pw * .48)}" ry="${f(pw * .1)}" class="gh-water"/>`);
    g(`<rect x="${f(fx - 9)}" y="${f(fy - 50)}" width="18" height="86" class="gh-stoneb"/><ellipse cx="${f(fx)}" cy="${f(fy - 50)}" rx="${f(pw * .22)}" ry="${f(pw * .05)}" class="gh-stoneb"/>`);
    let w = ''; for (const d of [-1, 1]) for (let k = 0; k < 3; k++) w += `<path d="M${f(fx + d * (8 + k * 10))} ${f(fy - 54)} q${f(d * (30 + k * 12))} ${f(-10)} ${f(d * (40 + k * 16))} ${f(80 - k * 6)}" class="gh-spray"/>`;
    g(w);
  } else if (L.feature === 'rocks') {
    let rk = ''; for (let k = 0; k < 6; k++) { const x = fx + R(-pw, pw), y = fy + R(0, 120), s = R(20, 50); rk += `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(s)}" ry="${f(s * .55)}" class="gh-rock"/>`; }
    g(rk);
  }

  // ---------- hanging baskets (jungle, grotto) ----------
  if (T === 'jungle' || T === 'grotto') {
    let hb = ''; const n = 2 + Math.floor(r() * 3);
    for (let k = 0; k < n; k++) { const side = k % 2 ? 1 : -1, x = vx + side * R(260, 650); hb += hanging(x, -10, R(80, 200), R(36, 56)); }
    g(`<g class="gh-mid">${hb}</g>`);
  }

  // ---------- tall palms reaching into the roof (jungle) ----------
  if (T === 'jungle' || T === 'med') {
    let tp = '';
    const n = T === 'jungle' ? 4 + Math.floor(r() * 3) : 2;
    for (let k = 0; k < n; k++) { const side = k % 2 ? 1 : -1; tp += T === 'med' ? olive(vx + side * R(320, 700), vy + R(40, 140), R(260, 360)) : palmTree(vx + side * R(260, 720), vy + R(30, 160), R(380, 560)); }
    g(`<g class="gh-mid">${tp}</g>`);
  }

  // ---------- middle plants on both sides ----------
  let md = '';
  const nMid = { jungle: 34, grotto: 28, carnivore: 26 }[T] || 18;
  for (let k = 0; k < nMid; k++) {
    const side = k % 2 ? 1 : -1, t = r(), y = vy + 60 + (H - vy) * .55 * t, x = W * .5 + side * (pw * .6 + R(120, 650) + t * 120), s = R(130, 230) * (.7 + t * .6);
    const fn = pick(mid);
    if (T === 'med' && r() < .4) md += pot(x, y + 10, s * .35);
    md += fn(x, y, s, side < 0 ? R(-120, -60) : R(-120, -60));
  }
  if (T === 'carnivore') for (let k = 0; k < 8; k++) {
    const x = vx + R(-500, 500), y = vy + R(60, 260), s = R(40, 80);
    if (((x - fx) / pw) ** 2 + ((y - fy - 30) / (pw * .26)) ** 2 > 1) md += sundew(x, y, s); // a sundew grows in wet soil, not in the pond
  }
  g(`<g class="gh-mid">${md}</g>`);

  // ---------- big leaves in front, from the bottom corners and sides ----------
  let fg = '';
  for (const side of [-1, 1]) {
    const bx = side < 0 ? R(-40, 60) : W - R(-40, 60);
    for (let k = 0; k < Math.round((T === 'jungle' ? 9 : 6) * (L.front || 1)); k++) {
      const fn = pick(big), s = R(260, 440);
      const y = H - R(0, 380), x = bx + side * -R(0, 160);
      const a = side < 0 ? R(-80, -20) : R(-160, -100);
      if (fn === monstera || fn === banana) fg += fn(x, y, s, a, pick(['l2', 'l3', 'l4']));
      else fg += fn(x, y, s * .8, a);
    }
    if (T === 'jungle') fg += bird(side < 0 ? R(160, 320) : W - R(160, 320), H - R(20, 120), R(200, 280));
    if (T === 'carnivore') { fg += pitcher(side < 0 ? 200 : W - 200, H - 30, 300); fg += flytrap(side < 0 ? 380 : W - 380, H - 20, 160); }
    if (T === 'desert') fg += cactus(side < 0 ? R(140, 260) : W - R(140, 260), H - 10, R(380, 520));
  }
  g(`<g class="gh-front">${fg}</g>`);

  // ---------- light and weather on top ----------
  let fxs = '';
  if (L.fx === 'beams' || L.fx === 'rays') {
    const sx = L.fx === 'rays' ? vx + (L.vp < .5 ? 260 : -260) : R(W * .3, W * .7), sy = L.fx === 'rays' ? vy * .45 : -60;
    for (let k = 0; k < 7; k++) { const a = (L.fx === 'rays' ? R(30, 150) : R(60, 120)) * Math.PI / 180, len = 1400, wdt = R(.03, .07); fxs += `<path d="M${f(sx)} ${f(sy)} L${f(sx + Math.cos(a - wdt) * len)} ${f(sy + Math.sin(a - wdt) * len)} L${f(sx + Math.cos(a + wdt) * len)} ${f(sy + Math.sin(a + wdt) * len)}Z" class="gh-beam"/>`; }
  }
  if (L.fx === 'rain') { for (let k = 0; k < 160; k++) { const x = R(-100, W), y = R(-50, H), l = R(30, 70); fxs += `<path d="M${f(x)} ${f(y)} l${f(l * .25)} ${f(l)}" class="gh-raindrop"/>`; } for (let k = 0; k < 10; k++) { const x = vx + R(-600, 600), y = vy + R(-120, -10); fxs += `<path d="M${f(x)} ${f(y)} q8 30 0 50" class="gh-drip"/>`; } }
  if (L.fx === 'lanterns') {
    for (let k = 0; k < 10; k++) { const x = k % 2 ? R(60, W * .27) : R(W * .73, W - 60), len = R(20, 120), s0 = R(14, 26); fxs += `<path d="M${f(x)} -10 V${f(len)}" class="gh-rope"/><circle cx="${f(x)}" cy="${f(len + s0)}" r="${f(s0 * 3)}" class="gh-glow"/><rect x="${f(x - s0 * .6)}" y="${f(len)}" width="${f(s0 * 1.2)}" height="${f(s0 * 1.7)}" rx="${f(s0 * .4)}" class="gh-lantern"/>`; }
    for (let k = 0; k < 30; k++) fxs += `<circle cx="${f(R(0, W))}" cy="${f(R(vy, H))}" r="${f(R(2, 4))}" class="gh-firefly"/>`;
  }
  if (L.fx === 'petals') for (let k = 0; k < 46; k++) { const x = R(0, W), y = R(0, H); fxs += `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(R(5, 9))}" ry="${f(R(2.5, 4))}" transform="rotate(${f(R(0, 180))} ${f(x)} ${f(y)})" class="gh-petal"/>`; }
  if (fxs) g(`<g class="gh-fx">${fxs}</g>`);


  // ---------- animals (only in some layouts) ----------
  const an = L.animals || [];
  const cr = [];
  // every animal sits in its own .gh-pet group, so a click can make it react (see playWithAnimal below)
  const pet = (kind, x, y, html, extra = '') => `<g class="gh-pet" data-kind="${kind}" data-x="${f(x)}" data-y="${f(y)}"${extra} style="transform-origin:${f(x)}px ${f(y)}px">${html}</g>`;
  const BF = ['#f29b38', '#4aa3e0', '#f5d040', '#f7f3ea', '#e86f8a'];
  const hasPond = L.feature === 'pond' || T === 'carnivore';
  const pondY = fy + 30;
  // butterflies drawn after real ones: blue morpho (blue, black edge, white dots at the tip),
  // monarch (orange, black veins, two rows of white dots in the black edge), cloudless sulphur (plain yellow, a small
  // brown ring on each wing) and postman (black, a red band on the front wing, a pale stripe on the back wing)
  const wingPair = (sp, w, h) => {
    const C = { morpho: ['#2f8fe0', '#1b1f2a', '#7fd0ff'], monarch: ['#f08a24', '#1d1a18', '#ffc36a'], sulphur: ['#f2dc3e', '#d9bd2c', '#fff2a6'], postman: ['#1c1a1d', '#141216', '#1c1a1d'] }[sp];
    const up = (sx) => `<path d="M0 0 C${f(sx * w * .3)} ${f(-h * 1.1)} ${f(sx * w * 1.25)} ${f(-h * 1.05)} ${f(sx * w * 1.1)} ${f(-h * .2)} C${f(sx * w * .9)} ${f(h * .1)} ${f(sx * w * .4)} ${f(h * .05)} 0 0Z"`;
    const lo = (sx) => `<path d="M0 0 C${f(sx * w * .7)} ${f(h * .05)} ${f(sx * w * .95)} ${f(h * .55)} ${f(sx * w * .55)} ${f(h * .85)} C${f(sx * w * .3)} ${f(h * .95)} ${f(sx * w * .05)} ${f(h * .5)} 0 0Z"`;
    // each wing turns on its hinge at the body: a slow upstroke that closes the wings above the back,
    // a quick downstroke that opens them, then a short glide (seen in slow-motion photos of flying butterflies)
    // one beat about 0.6 s, as in Filip's reference video; each butterfly is seen from one of four slight side angles
    const d = R(.55, .75), view = Math.floor(r() * 4);
    let g = `<g class="gh-bfb gh-pivot" style="--wd:${f(d)}s">`;
    for (const sx of [-1, 1]) {
      let fore = `${up(sx)} fill="${C[1]}"/><g transform="scale(.8) translate(${f(sx * w * .05)} ${f(-h * .05)})">${up(sx)} fill="${C[0]}"/></g>`;
      if (sp === 'morpho') fore += `<path d="M${f(sx * w * .34)} ${f(-h * .5)} Q${f(sx * w * .62)} ${f(-h * .66)} ${f(sx * w * .88)} ${f(-h * .35)}" stroke="${C[2]}" stroke-width="${f(w * .08)}" fill="none" opacity=".7"/>`;
      if (sp === 'monarch') fore += `<path d="M0 0 L${f(sx * w * 1.02)} ${f(-h * .3)} M0 0 L${f(sx * w * .92)} ${f(-h * .6)} M0 0 L${f(sx * w * .58)} ${f(-h * .72)}" stroke="${C[1]}" stroke-width="${f(w * .05)}"/>`;
      if (sp === 'monarch' || sp === 'morpho') { let dots = ''; for (let q = 0; q < (sp === 'monarch' ? 6 : 3); q++) dots += EL(sx * w * (.99 - q * .08), -h * (.24 + q * .108), w * .036); fore += `<path d="${dots}" fill="#fff"/>`; }
      if (sp === 'sulphur') fore += `<circle cx="${f(sx * w * .62)}" cy="${f(-h * .48)}" r="${f(w * .055)}" fill="none" stroke="#a5672c" stroke-width="${f(w * .035)}"/>`;
      if (sp === 'postman') fore += `<path d="M${f(sx * w * .52)} ${f(-h * .72)} C${f(sx * w * .62)} ${f(-h * .5)} ${f(sx * w * .7)} ${f(-h * .3)} ${f(sx * w * .74)} ${f(-h * .1)} L${f(sx * w * .95)} ${f(-h * .2)} C${f(sx * w * .9)} ${f(-h * .45)} ${f(sx * w * .84)} ${f(-h * .62)} ${f(sx * w * .72)} ${f(-h * .78)}Z" fill="#e0343f"/>`;
      let hind = `${lo(sx)} fill="${C[1]}"/><g transform="scale(.78) translate(0 ${f(h * .04)})">${lo(sx)} fill="${C[0]}"/></g>`;
      if (sp === 'monarch') { let dots = ''; for (const [u, v] of [[.78, .42], [.74, .58], [.64, .72], [.5, .8]]) dots += EL(sx * w * u * .92, h * v * .94, w * .034); hind += `<path d="M0 0 L${f(sx * w * .72)} ${f(h * .34)} M0 0 L${f(sx * w * .62)} ${f(h * .62)} M0 0 L${f(sx * w * .36)} ${f(h * .78)}" stroke="${C[1]}" stroke-width="${f(w * .05)}"/><path d="${dots}" fill="#fff"/>`; }
      if (sp === 'postman') hind += `<path d="M${f(sx * w * .1)} ${f(h * .12)} L${f(sx * w * .56)} ${f(h * .26)}" stroke="#f3e9a8" stroke-width="${f(w * .09)}" stroke-linecap="round"/>`;
      const cls = `gh-bfw gh-pivot bv${view}${sx > 0 ? 'r' : 'l'}`;
      g += `<g class="${cls}" style="animation-delay:-${f(d * .97)}s">${hind}</g><g class="${cls}">${fore}</g>`;
    }
    return g;
  };
  // drifting animals sway side to side and up and down on two different rhythms, so they never stop at a corner
  // (bees and dragonflies turn round at both ends of their sway: @FACE@ in the drawing gets the matching rhythm)
  const mover = (x, y, inner, dur, dx, dy, cls = 'gh-drift', tilt = 0) => {
    if (cls !== 'gh-drift' && cls !== 'gh-zip') return `<g transform="translate(${f(x)} ${f(y)})"><g class="${cls}" style="--dx:${f(dx)}px;--dy:${f(dy)}px;animation-duration:${f(dur)}s;animation-delay:${f(-R(0, dur))}s">${inner}</g></g>`;
    const dl = R(0, dur), from = dx < 0 ? dur : 0; // starts by moving forwards; half a round later it comes back
    return `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(tilt)})"><g class="gh-fx" style="--dx:${f(Math.abs(dx) * 1.4)}px;animation-duration:${f(dur)}s;animation-delay:${f(-dl - from)}s"><g class="gh-fy" style="--dy:${f(dy * 1.4)}px;animation-duration:${f(dur * R(.33, .45))}s;animation-delay:${f(-R(0, dur))}s">${inner.replace('@FACE@', `style="animation-duration:${f(dur * 2)}s;animation-delay:${f(-dl - from)}s"`)}</g></g></g>`;
  };
  if (an.includes('butterflies')) for (let k = 0; k < 4 + Math.floor(r() * 3); k++) {
    const side = k % 2 ? 1 : -1, x = W / 2 + side * R(520, 760), y = R(vy * .5, H * .85), c = pick(['morpho', 'morpho', 'monarch', 'sulphur', 'postman']), s = R(12, 18);
    // head, chest and a thin hind body that ends before the wings do; two long feelers with a small knob at the end
    const body = `<path d="M0 ${f(-s * .3)} V${f(s * .5)}" stroke="#2c241f" stroke-width="${f(s * .1)}" stroke-linecap="round"/><ellipse cx="0" cy="${f(-s * .1)}" rx="${f(s * .085)}" ry="${f(s * .2)}" fill="#2c241f"/><circle cx="0" cy="${f(-s * .36)}" r="${f(s * .08)}" fill="#2c241f"/><path d="M0 ${f(-s * .4)} Q${f(-s * .08)} ${f(-s * .7)} ${f(-s * .28)} ${f(-s * .9)} M0 ${f(-s * .4)} Q${f(s * .08)} ${f(-s * .7)} ${f(s * .28)} ${f(-s * .9)}" stroke="#2c241f" stroke-width=".8" fill="none"/><circle cx="${f(-s * .28)}" cy="${f(-s * .9)}" r=".75" fill="#2c241f"/><circle cx="${f(s * .28)}" cy="${f(-s * .9)}" r=".75" fill="#2c241f"/>`;
    // smooth flight: a slow sway side to side, a faster rise and fall and a gentle lean, each on its own rhythm,
    // so the path keeps flowing and never stops at a corner
    const fd = R(16, 26), fd2 = fd * R(.33, .45);
    const fly = `<g class="gh-fx" style="--dx:${f(R(140, 300) * (r() < .5 ? -1 : 1))}px;animation-duration:${f(fd)}s;animation-delay:${f(-R(0, fd))}s"><g class="gh-fy" style="--dy:${f(R(50, 110))}px;animation-duration:${f(fd2)}s;animation-delay:${f(-R(0, fd2))}s"><g class="gh-ft gh-pivot" style="animation-duration:${f(fd2 * 1.7)}s;animation-delay:${f(-R(0, fd2))}s"><g transform="rotate(${f(R(-35, 35))}) scale(1 .86)">${wingPair(c, s, s)}${body}</g></g></g></g></g>`;
    cr.push(pet('butterfly', x, y, `<g transform="translate(${f(x)} ${f(y)})">${fly}</g>`));
  }
  if (an.includes('hummingbird')) {
    const x = W / 2 + (r() < .5 ? -1 : 1) * R(560, 720), y = R(vy + 80, vy + 260);
    // hovering like in photos: body tilted up, tail down, wings a fast blur beating forward and back from the shoulder
    const wing = `<path d="M0 0 C-6 -10 -10 -24 -8 -36 C-4 -30 2 -16 3 -2Z" fill="#cfe9e0"/>`;
    const wingAt = (o, dl) => `<g transform="translate(2 -4)"><g class="gh-hum gh-pivot" opacity="${o}"${dl}>${wing}</g></g>`;
    const bird = `<g transform="scale(${L.vp < .5 ? 1 : -1} 1) rotate(-38)"><g transform="rotate(17 2 -4)">${wingAt('.5', ' style="animation-delay:-.012s"')}</g><path d="M-9 -4 L-31 -5 L-29 0 L-32 3 L-28 5 L-29 9 L-9 5Z" fill="#256b5a"/><path d="M19 -4 C17 -10 9 -10 6 -6 C-2 -8 -11 -6 -16 0 C-11 7 2 8 8 5 C14 4 19 0 19 -4Z" fill="#2fa38a"/><path d="M12 3 C6 8 -6 8 -14 2 C-6 4 4 3 11 -1Z" fill="#e9f2df"/><path d="M17.5 -2.5 C16 3 10 5 7 3 C9 0 13 -2 17.5 -2.5Z" fill="#d9465a"/><circle cx="14" cy="-5.2" r="1.3" fill="#1d2a26"/><path d="M18.4 -4.4 L40 -6" stroke="#2b2b2b" stroke-width="1.4" stroke-linecap="round"/>
      <path d="M2 -4 L-20 -34 Q4 -46 24 -30Z" fill="#e6f5ef" opacity=".28"/>
      ${wingAt('.75', '')}</g>`;
    cr.push(pet('hummingbird', x, y, mover(x, y, bird, 3.2, 8, -10, 'gh-hover'), ` data-dir="${L.vp < .5 ? 1 : -1}"`));
  }
  // Parrots sit where the whole bird is on screen: the scene is cut to fill the window (wide screens lose the top and
  // bottom, narrow ones the sides), so the spot is worked out from the window's shape, just outside the text column.
  const vw = (typeof innerWidth === 'number' && innerWidth) || 1600, vh = (typeof innerHeight === 'number' && innerHeight) || 1000;
  const sc = Math.max(vw / W, vh / H), halfW = vw / 2 / sc, topY = (H - vh / sc) / 2, seenH = vh / sc;
  let side0 = 1;
  if (an.includes('parrot')) for (let pi = 0; pi < (L.parrots || 1); pi++) {
    const side = pi ? -side0 : (side0 = r() < .5 ? -1 : 1);
    const out = Math.min(Math.max(850 / sc, halfW * .62), halfW - 70); // past the text column, at least 70 from the edge
    const x = W / 2 + side * R(out, Math.max(out, Math.min(out + 60, halfW - 70))), y = topY + R(seenH * .16, seenH * .4);
    // scarlet macaw on a perch; the perch is two pieces so it can snap, and the open wings (red, yellow band,
    // blue flight feathers, like photos of macaws in flight) only show when the bird flies off
    // flight wings drawn from a slow-motion film of a scarlet macaw flying past (side view): the arm (red coverts,
    // yellow band, green tips) beats from high above the back to far below the body, and the blue hand folds back at
    // the wrist on the way up and stretches out for the long downstroke. The wings sit upright while the body flies level.
    const wing = (k) => `<g transform="translate(4 -24) scale(1.35)"><g transform="rotate(76)"><g class="gh-parm gh-pivot${k ? ' far' : ''}"${k ? ' opacity=".8"' : ''}><g transform="translate(0 -22)"><g class="gh-phand gh-pivot${k ? ' far' : ''}"><path d="M-2 1 C-5 -12 -3 -27 2 -40 C7 -29 11 -14 9 1Z" fill="#3a6fd0"/><path d="M1 -2 C1 -14 2 -24 3 -32" stroke="#2c56a8" stroke-width="1" fill="none"/></g></g><path d="M-4 0 C-8 -8 -6 -18 -2 -23 L8 -22 C9 -14 8 -6 6 0Z" fill="#e0412f"/><path d="M-3 -12 C-4 -16 -3 -20 -2 -23 L8 -22 C8.5 -19 8.5 -15 8 -12Z" fill="#f2c335"/><path d="M-2 -20 L8 -19.5 L8 -23 L-2 -23Z" fill="#5aa04a"/></g></g></g>`;
    const pr = `<g transform="scale(${-side} 1)"><g class="gh-perch" data-p="l"><path d="M-30 -4 H3" stroke="#7a5a3a" stroke-width="5" stroke-linecap="round"/></g><g class="gh-perch" data-p="r"><path d="M3 -4 H34" stroke="#7a5a3a" stroke-width="5" stroke-linecap="round"/></g><g class="gh-bird"><g class="gh-pwings" opacity="0">${wing(1)}</g><path d="M7 0 C9 26 7 46 3 60 C1 44 1 20 2 0Z" fill="#3a6fd0"/><path d="M-1 0 C-2 30 -1 54 1 74 C5 54 6 30 5 0Z" fill="#d93a2f"/><ellipse cx="4" cy="-22" rx="12" ry="22" fill="#e0412f"/><g class="gh-pfold"><path d="M3 -36 C-9 -34 -13 -16 -10 0 C-8 8 -6 14 -5 20 C2 12 7 2 8 -12 C9 -24 8 -32 3 -36Z" fill="#2f62c4"/><path d="M3 -36 C-9 -34 -13 -18 -11 -6 C-4 -2 4 -4 8 -11 C9 -24 8 -32 3 -36Z" fill="#f2c335"/><path d="M-11 -9 C-4 -5 4 -7 8 -13 L8 -10 C4 -3 -4 -1 -10.6 -4Z" fill="#5aa04a"/><path d="M3 -36 C-7 -34 -11.5 -26 -11.5 -18 C-5 -15 4 -17 8.6 -22 C8.6 -30 7 -34 3 -36Z" fill="#e0412f"/><path d="M-7 1 L-5 15 M-2 0 L-3.4 12" stroke="#1f468f" stroke-width="1" fill="none"/></g><path class="gh-pfeet" d="M-1.5 -7.5 V-2 M2.2 -7.5 V-2 M8 -7.5 V-2 M11.6 -7.5 V-2" stroke="#4a4644" stroke-width="2.6" stroke-linecap="round" fill="none"/><circle cx="8" cy="-42" r="10" fill="#e0412f"/><ellipse cx="11" cy="-42" rx="5" ry="6" fill="#f7f0ea"/><circle cx="11" cy="-44" r="1.7" fill="#1d1d1d"/><path d="M15 -46 C26 -46 26 -34 19 -31 C19 -36 17 -39 15 -39Z" fill="#efe6d6"/><path d="M15 -39 C18 -38 19 -35 18 -33 L15 -35Z" fill="#2a2a2a"/><g class="gh-pwings" opacity="0">${wing(0)}</g></g></g>`;
    cr.push(pet('parrot', x, y, `<g transform="translate(${f(x)} ${f(y)})"><g class="gh-bob">${pr}</g></g>`));
  }
  if (an.includes('koi') && hasPond) {
    // koi seen from above, drawn after photos and a slow-motion film: a torpedo body with two round paddle fins behind the
    // head and two smaller ones further back, a low fin along the back and a thin tail (it stands upright, so from above
    // you see its edge). The head stays almost still, the back half swings from side to side and the tail follows a
    // little later. Each fish swims a long loop, so it always goes head first. They are under water: a little
    // see-through, never outside the pond's edge, and hidden where a lily pad floats above them.
    const koi = [];
    for (let k = 0; k < 5; k++) { const dir = r() < .5 ? 1 : -1; const [c, c2] = pick([['#f7f3ea', '#e2452a'], ['#f08a2a', '#f7f3ea'], ['#f7f3ea', '#1d1d1d'], ['#f6b04a', '#e2452a']]);
      const kx = fx + R(-pw * .5, pw * .5), ky = pondY + R(-pw * .1, pw * .1), dur = R(16, 28) * 1.3, half = R(30, 70), dl = R(-4, 4);
      const beat = (d) => ` style="animation-delay:${f(d - k * .37)}s"`;
      // head to the right, 0,0 in the middle of the body
      const fin = (cls, x0, y0, a, l, w) => `<g transform="translate(${x0} ${y0}) rotate(${a})"><g class="gh-kfin gh-pivot"${beat(0)}><path d="M0 -1.6 C${l * .4} ${-w} ${l} ${-w} ${l} 0 C${l} ${w} ${l * .4} ${w} 0 1.6Z" fill="${c}" opacity=".75"/></g></g>`;
      const fish = `<g transform="scale(1.35)">${fin('p', 9, 5, 125, 11, 4.4)}${fin('p', 9, -5, -125, 11, 4.4)}${fin('v', -4, 4.4, 138, 7, 2.6)}${fin('v', -4, -4.4, -138, 7, 2.6)}
        <g transform="translate(-4 0)"><g class="gh-kback gh-pivot"${beat(0)}><g transform="translate(-15 0)"><g class="gh-ktail gh-pivot"${beat(.22)}><path d="M2 -1.8 C-4 -1.8 -9 -3.4 -16 -2.6 C-12 -.8 -12 .8 -16 2.6 C-9 3.4 -4 1.8 2 1.8Z" fill="${c}" opacity=".85"/></g></g><path d="M3 -6.6 C-5 -6.4 -12 -3.4 -17 -1.7 L-17 1.7 C-12 3.4 -5 6.4 3 6.6Z" fill="${c}"/><path d="M-5 -4.6 C-1 -5 0 0 -4 2 C-8 2.4 -9 -3 -5 -4.6Z" fill="${c2}"/></g></g>
        <path d="M22 0 C21 -4.6 13 -7.4 4 -7.1 C0 -7 -3 -6.8 -5 -6.4 C-7 -3 -7 3 -5 6.4 C-3 6.8 0 7 4 7.1 C13 7.4 21 4.6 22 0Z" fill="${c}"/><path d="M17 -4.4 C12 -7 7 -5 7 -1 C8 3 14 4 17 2 C19 0 19 -3 17 -4.4Z M1 1 C5 1 5 5.6 1 6 C-3 6 -3 2 1 1Z" fill="${c2}"/>
        <path d="M5 0 Q-2 -.9 -9 0 Q-2 .9 5 0Z" fill="#00000022"/><circle cx="16.6" cy="-4.6" r=".9" fill="#1d1d1d"/><circle cx="16.6" cy="4.6" r=".9" fill="#1d1d1d"/><path d="M21.4 -1.8 l2.6 -1.6 M21.4 1.8 l2.6 1.6" stroke="${c}" stroke-width=".7" stroke-linecap="round"/></g>`;
      koi.push(pet('koi', kx, ky, `<g transform="translate(${f(kx)} ${f(ky)}) scale(1 .66)"><g class="gh-koiloop gh-pivot" style="--dx:${f(half)}px;--dy:15px;animation-duration:${f(dur)}s;animation-delay:${f(-dur * (dir > 0 ? .1 : .6) - dl)}s"><g class="gh-koir gh-pivot"><g class="gh-turn gh-pivot">${fish}</g></g></g></g>`)); }
    koiLayer = (`<mask id="ghpond" maskUnits="userSpaceOnUse" x="${f(fx - pw)}" y="${f(pondY - pw * .25)}" width="${f(pw * 2)}" height="${f(pw * .5)}"><ellipse cx="${f(fx)}" cy="${f(pondY)}" rx="${f(pw * .95)}" ry="${f(pw * .22)}" fill="#fff"/><g class="gh-maskpads">${pondPads}</g></mask><g class="gh-inwater" mask="url(#ghpond)">${koi.join('')}</g>`);
  }
  if (an.includes('frog')) {
    const x = hasPond ? fx + R(-pw * .5, pw * .5) : W / 2 + R(-300, 300), y = hasPond ? pondY + R(-6, 6) : vy + 200;
    cr.push(pet('frog', x, y, `<g transform="translate(${f(x)} ${f(y)})"><path d="M54 5 L73 3 A20 6 0 1 1 69 1Z M-54 5 L-36 7 A20 6 0 1 1 -40 2.4Z" fill="#8dba74"/><path d="M0 4 L25 1.4 A26 8 0 1 1 20 -1Z" fill="#7fb06a"/><g class="gh-frogwet"><g class="gh-frogdive"><g class="gh-frog">${[-1, 1].map((d) => `<g transform="scale(${d} 1)"><path d="M9 -6 C16 -10 22 -4 19 2 C17 5 11 4 8 2Z" fill="#58ad3c"/><path d="M11.5 -1 C14 1 16 2 18 2" stroke="#3a7fd0" stroke-width="1.6" fill="none"/><path d="M17 3 L23.5 3.4 M17 3 L22.6 6 M17 3 L20 7.6 M17 3 L16.6 7.6 M17 3 L14.4 6.6" stroke="#f08a2a" stroke-width="1.5" stroke-linecap="round"/>${[[23.5, 3.4], [22.6, 6], [20, 7.6], [16.6, 7.6], [14.4, 6.6]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="1.05" fill="#f08a2a"/>`).join('')}</g>`).join('')}<path d="M0 -15 C10 -15 14.5 -9 13 -2 C12 4 6 6 0 6 C-6 6 -12 4 -13 -2 C-14.5 -9 -10 -15 0 -15Z" fill="#6cc04a"/><path d="M0 -3.4 C6 -3.6 10 -4.6 11.4 -5.4 C11 2 6 5.4 0 5.4 C-6 5.4 -11 2 -11.4 -5.4 C-10 -4.6 -6 -3.6 0 -3.4Z" fill="#f6f1e2"/>${[-1, 1].map((d) => `<g transform="scale(${d} 1)"><path d="M12.6 -3.4 C12.4 .6 10.6 3.4 8 4.8 L7.4 1.4 C9 0 10 -2 10.4 -4.4Z" fill="#3a7fd0"/><path d="M12 -1.4 L9.6 -2 M11 1.2 L8.6 .2 M9.4 3.4 L7.6 2" stroke="#f2d23a" stroke-width=".9"/><path d="M8.4 -1 C10 2 8.6 4 7 6" stroke="#6cc04a" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M6.8 6.4 L10.4 8.8 M6.8 6.4 L7.8 10.2 M6.8 6.4 L5 10 M6.8 6.4 L2.8 8.4" stroke="#f08a2a" stroke-width="1.5" stroke-linecap="round"/>${[[10.4, 8.8], [7.8, 10.2], [5, 10], [2.8, 8.4]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="1.05" fill="#f08a2a"/>`).join('')}</g>`).join('')}<circle cx="-7" cy="-12" r="5" fill="#6cc04a"/><circle cx="7" cy="-12" r="5" fill="#6cc04a"/><circle cx="-7" cy="-12.5" r="3.4" fill="#e2302a"/><circle cx="7" cy="-12.5" r="3.4" fill="#e2302a"/><ellipse cx="-7" cy="-12.5" rx=".9" ry="2.4" fill="#111"/><ellipse cx="7" cy="-12.5" rx=".9" ry="2.4" fill="#111"/><path d="M-10.6 -5.2 Q0 -1.6 10.6 -5.2" stroke="#2f6a26" stroke-width=".9" fill="none"/><path d="M-1.6 -8.6 h.1 M1.6 -8.6 h.1" stroke="#2f6a26" stroke-width="1" stroke-linecap="round"/></g></g></g></g>`));
  }
  // (Turning a left leg clockwise moves its foot forward, turning a right leg clockwise moves it back. So when both front
  // legs, class a, turn one way and both back legs, class b, the other way, each front foot moves together with the back
  // foot on the other side: the trot of real lizards.)
  // A lizard leg seen from above, as on film: the upper part goes out from the body, the lower part bends at the elbow or
  // knee, and the foot has five spread toes. It swings around the point where it joins the body.
  const legOf = (hx, hy, sy, front, col, sz, pads) => {
    const k = front ? 1 : -1, ex = k * 2.5 * sz, ey = sy * 6.5 * sz, tx = ex + (front ? 4.5 : -1) * sz, ty = ey + sy * (front ? 3.4 : 5.5) * sz, base = front ? sy * 42 : sy * 108; let toes = '', pad = '';
    for (const o of [-64, -32, 0, 32, 64]) { const [px, py] = at(tx, ty, base + o, (pads ? 3.6 : 4.2) * sz); toes += `M${f(tx)} ${f(ty)}L${f(px)} ${f(py)}`; if (pads) pad += EL(px, py, sz * .85); }
    return `<g transform="translate(${hx} ${hy})"><g class="gh-lzleg gh-pivot ${front ? 'a' : 'b'}"><path d="M0 0 L${f(ex)} ${f(ey)} L${f(tx)} ${f(ty)}" stroke="${col}" stroke-width="${f(2.7 * sz)}" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path d="${toes}" stroke="${col}" stroke-width="${f((pads ? 1.1 : .8) * sz)}" stroke-linecap="round"/>${pads ? `<path d="${pad}" fill="${col}"/>` : ''}</g></g>`;
  };
  if (an.includes('gecko')) {
    // gold dust day gecko on the glass, seen from above: bright green, a broad head, blue around the eyes, red marks on
    // the back, five round toe pads on each foot. Head to the right in this drawing (the group is turned by -90).
    const x = W / 2 + (r() < .5 ? -1 : 1) * R(300, 600), y = R(vy * .25, vy * .7), a = R(0, 360), G = '#7cc22f';
    const gk = `<g class="gh-lzyaw gh-pivot"><g transform="translate(-13 0)"><g class="gh-lztail2 gh-pivot"><path d="M3 -3.6 C-8 -4.4 -17 -2 -26 2.6 C-31 5 -35 5.4 -40 3.4 C-35 7.6 -30 8 -25 6 C-16 2.4 -8 4.4 3 3.6Z" fill="${G}"/></g></g>${legOf(-11, 3, 1, 0, G, 1, 1)}${legOf(8, 3.4, 1, 1, G, 1, 1)}${legOf(-11, -3, -1, 0, G, 1, 1)}${legOf(8, -3.4, -1, 1, G, 1, 1)}<path d="M-15 -3.4 C-8 -6.4 4 -6.4 11 -3.8 L11 3.8 C4 6.4 -8 6.4 -15 3.4Z" fill="${G}"/><g transform="translate(11 0)"><g class="gh-lzhead gh-pivot"><path d="M-3 -3.6 C2 -4 4 -6.6 9 -6.2 C14 -5.6 18 -2.6 18.6 0 C18 2.6 14 5.6 9 6.2 C4 6.6 2 4 -3 3.6Z" fill="${G}"/><path d="M6 -2 L11 -1.2 M6 2 L11 1.2 M13 0 h2" stroke="#d2452f" stroke-width="1.2" stroke-linecap="round"/><circle cx="9.6" cy="-4.8" r="2.1" fill="#3aa5d8"/><circle cx="9.6" cy="4.8" r="2.1" fill="#3aa5d8"/><circle cx="9.8" cy="-4.9" r="1.2" fill="#1b1b1b"/><circle cx="9.8" cy="4.9" r="1.2" fill="#1b1b1b"/></g></g><path d="M-11 0 h5 M-3 -2 h3 M-3 2 h3 M4 0 h4" stroke="#d2452f" stroke-width="1.9" stroke-linecap="round"/></g>`;
    cr.push(pet('gecko', x, y, `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(a)}) rotate(-90)"><g class="gh-lzrun">${gk}</g></g>`, ` data-a="${f(a)}"`));
  }
  if (an.includes('bees')) for (let k = 0; k < 5; k++) {
    const x = W / 2 + (k % 2 ? 1 : -1) * R(520, 760), y = R(vy + 60, H * .85);
    // honey bee from the side: head with a bent feeler, furry chest, striped hind body, six legs; the front and back wing
    // of each side are hooked together and beat as one, from the chest
    const w2 = '<path d="M0 0 C-3 -3 -6 -9 -3.4 -12.4 C0 -13 2.4 -6 0 0Z M0 0 C-4 -2 -8.4 -5.6 -7.4 -8.4 C-4.6 -9.4 -1 -4 0 0Z" fill="#ffffff"';
    const bee = `<g class="gh-face gh-pivot" @FACE@><g class="gh-turn gh-pivot"><path d="M2 -3 L-9 -13 Q0 -18 9 -12Z" fill="#ffffff" opacity=".22"/><g transform="translate(3 -3.4)"><g class="gh-beew gh-pivot r">${w2} opacity=".5"/></g></g><path d="M1.6 3 l-1.4 3.6 -2 1.6 M3.4 3.2 l0 3.8 -1.4 1.6 M5 2.8 l1.6 3.2 -.6 2" stroke="#3a2a1c" stroke-width=".8" fill="none" opacity=".6"/><path d="M0 -3 C-5 -5 -11 -3 -12.4 1.6 C-9 5 -3 4.6 .6 2.6Z" fill="#e9a92e"/><path d="M-2.6 -3.9 C-3.6 -1 -3.4 2 -2.4 3.9 M-5.8 -3.8 C-6.8 -1 -6.6 2 -5.6 4.2 M-8.8 -2.6 C-9.6 -.6 -9.4 2 -8.6 3.7" stroke="#2a2018" stroke-width="1.5" fill="none"/><path d="M-11.2 -.6 L-13.4 2 L-10.4 3.2Z" fill="#2a2018"/><circle cx="2.6" cy="-.4" r="4.1" fill="#b98a3e"/><ellipse cx="7.6" cy=".4" rx="2.4" ry="2.9" fill="#3a2a1c"/><ellipse cx="8" cy="0" rx="1" ry="1.7" fill="#120d0a"/><path d="M7.8 -2.2 L8.8 -5.2 L11.2 -5.4" stroke="#3a2a1c" stroke-width=".7" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity=".75"/><path d="M8.6 -2 L10.4 -4.4 L12.8 -3.6" stroke="#2a2018" stroke-width=".7" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M1.2 3.4 l-2 3.4 -2.2 1.2 M3 3.6 l-.6 4 -1.4 1.4 M4.8 3 l1 3.4 -1 1.8" stroke="#2a2018" stroke-width=".9" fill="none" stroke-linecap="round" stroke-linejoin="round"/><g transform="translate(2.4 -3)"><g class="gh-beew gh-pivot">${w2} opacity=".82"/></g></g></g></g>`;
    cr.push(pet('bee', x, y, mover(x, y, bee, R(6, 10), R(-60, 60), R(-30, 30), 'gh-zip')));
  }
  if (an.includes('dragonfly')) for (let k = 0; k < 2; k++) {
    const x = hasPond ? fx + R(-pw, pw) : W / 2 + R(-500, 500), y = (hasPond ? pondY : vy + 150) - R(40, 120);
    // emperor dragonfly from above: big eyes that touch, a thick green chest that carries all four wings, a long thin
    // blue hind body in rings with a dark line. The back wings are broader than the front wings.
    const tilt = R(-30, 30);
    const wg = (d, broad) => { const m = broad ? 4.9 : 3.1, l = broad ? 25 : 27; return `<path d="M0 0 C${-m * .9} ${d * l * .25} ${-m * 1.1} ${d * l * .7} ${-m * .2} ${d * l} C${m * .9} ${d * l * 1.02} ${m * .7} ${d * l * .5} ${1.2} 0Z" fill="#dff1ff" stroke="#8fb4cc" stroke-width=".5" opacity=".8"/><path d="M${m * .35} ${d * l * .84} L${m * .28} ${d * l * .93}" stroke="#6b5a3a" stroke-width="1.1"/>`; };
    const df = `<g class="gh-face top gh-pivot" @FACE@><g class="gh-turn gh-pivot"><path d="M11 2.6 L13.6 5 L17.4 6 M10 3 L12.6 7 L15.6 9.4 M5.4 3.4 L6 7.6 L4.6 10.6 M11 -2.6 L13.6 -5 L17.4 -6 M10 -3 L12.6 -7 L15.6 -9.4 M5.4 -3.4 L6 -7.6 L4.6 -10.6" stroke="#2b2b2b" stroke-width=".7" fill="none"/><path d="M4 -2 C-2 -2.6 -5 -1.4 -8 -1.5 L-30 -1.2 L-32 -2 L-32 2 L-30 1.2 L-8 1.5 C-5 1.4 -2 2.6 4 2Z" fill="#3a86d0"/><path d="M0 0 H-31" stroke="#17324f" stroke-width=".9"/><path d="M-4 -2 V2 M-8 -1.5 V1.5 M-12 -1.4 V1.4 M-16 -1.4 V1.4 M-20 -1.3 V1.3 M-24 -1.3 V1.3 M-28 -1.2 V1.2" stroke="#17324f" stroke-width=".5"/><g transform="translate(2.6 0)"><g class="gh-dfw gh-pivot h"><g transform="rotate(9)">${wg(1, 1)}</g><g transform="rotate(-9)">${wg(-1, 1)}</g></g></g><g transform="translate(8 0)"><g class="gh-dfw gh-pivot"><g transform="rotate(-9)">${wg(1, 0)}</g><g transform="rotate(9)">${wg(-1, 0)}</g></g></g><path d="M-1 -2.4 C3 -4.6 9 -4.4 12.6 -2 L12.6 2 C9 4.4 3 4.6 -1 2.4Z" fill="#6fae3e"/><ellipse cx="15.4" cy="-2" rx="2.9" ry="2.7" fill="#2f7fa8"/><ellipse cx="15.4" cy="2" rx="2.9" ry="2.7" fill="#2f7fa8"/><path d="M17.6 -1.4 Q19.4 0 17.6 1.4Z" fill="#c8c04a"/></g></g>`;
    cr.push(pet('dragonfly', x, y, mover(x, y, df, R(10, 16), R(-200, 200), R(-40, 40), 'gh-drift', tilt), ` data-a="${f(tilt)}"`));
  }
  if (an.includes('lizard')) {
    const x = W / 2 + R(-120, 120), y = vy + R(220, 320);
    // spiny lizard from above: legs in diagonal pairs (front left with back right) so it can run with a trot, the tail on
    // its own. In a push-up the feet stay where they are and the front of the body goes up and down.
    const Z = '#c49a5a';
    const lz = `<g class="gh-lzrun"><g class="gh-lzyaw gh-pivot">${legOf(-6, 3, 1, 0, Z, 1.05)}${legOf(12, 3.4, 1, 1, Z, 1.05)}${legOf(-6, -3, -1, 0, Z, 1.05)}${legOf(12, -3.4, -1, 1, Z, 1.05)}<g transform="translate(-6 0)"><g class="gh-lzup gh-pivot"><g transform="translate(6 0)"><g class="gh-lztail gh-pivot"><path d="M-6 -4.4 C-22 -5.4 -44 -7.6 -66 3 C-46 -2 -26 4 -6 4.4Z" fill="${Z}"/></g><path d="M-10 -4 C-4 -6.8 8 -7.4 15 -4 L15 4 C8 7.4 -4 6.8 -10 4Z" fill="${Z}"/><g transform="translate(14 0)"><g class="gh-lzhead gh-pivot"><path d="M-2 -4 C2 -4 4 -6 8 -5.8 C13 -4.8 16 -2 16.4 0 C16 2 13 4.8 8 5.8 C4 6 2 4 -2 4Z" fill="${Z}"/><circle cx="8.4" cy="-4.2" r="1.3" fill="#2a2a2a"/><circle cx="8.4" cy="4.2" r="1.3" fill="#2a2a2a"/></g></g><path d="M-7 -2.6 l2.6 2.6 -2.6 2.6 M-1 -3.2 l3 3.2 -3 3.2 M5 -3.2 l3 3.2 -3 3.2 M-16 -2 l2 2 -2 2 M-25 -2.4 l1.6 1.6 -1.6 1.6" stroke="#8f6632" stroke-width="1.3" fill="none" stroke-linejoin="round" stroke-linecap="round" opacity=".8"/></g></g></g></g></g>`;
    cr.push(pet('lizard', x, y, `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(R(-20, 20))})">${lz}</g>`));
  }
  const critters = cr.length ? `<svg class="gh-critters" style="${VARS(L.mood)}" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">${cr.join('')}</svg>` : '';
  const sky = `<defs><linearGradient id="ghsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--gh-sky1)"/><stop offset="1" style="stop-color:var(--gh-sky2)"/></linearGradient></defs>`;
  const svg = (cls, inner) => `<svg class="${cls}" style="${VARS(L.mood)}" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">${inner}</svg>`;
  // With koi the picture is cut in two at the pond: back (up to the water), the fish, then everything that was drawn after
  // the pond. So the plants in front of the pond cover the fish, and the big drawings still never repaint while the fish move.
  if (koiLayer && pondEnd > 0) return svg(`gh-scene gh-m-${L.mood}`, sky + out.slice(0, pondEnd).join('')) + svg('gh-critters gh-fishlayer', koiLayer) + svg(`gh-scene gh-m-${L.mood}`, out.slice(pondEnd).join('')) + critters;
  return svg(`gh-scene gh-m-${L.mood}`, sky + out.join('')) + critters;
}

// The animals slow down to a stop, and speed up again, instead of jumping, when the student
// pauses the animations or opens an exercise (the page calms down there).
const motionWanted = () => { const h = document.documentElement.classList; return !h.contains('nomotion') && !h.contains('gh-calm') && !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches; };
let critRate = 1, critGoal = 1, critRaf = 0;
export function syncCritters(ms = 900) {
  const hosts = [...document.querySelectorAll('.gh-critters')]; // the animals, and the fish layer when there are koi
  if (!hosts.length || !hosts[0].getAnimations) return;
  const goal = motionWanted() ? 1 : 0;
  if (goal === critGoal && !critRaf && ms) return;
  critGoal = goal;
  cancelAnimationFrame(critRaf); critRaf = 0;
  const anims = hosts.flatMap((h) => h.getAnimations({ subtree: true }));
  if (goal) anims.forEach((a) => { if (a.playState === 'paused') a.play(); });
  const from = critRate, t0 = performance.now();
  const step = (t) => {
    const k = ms ? Math.min(1, (t - t0) / ms) : 1, e = k * k * (3 - 2 * k);
    critRate = from + (goal - from) * e;
    // never exactly 0 while easing, so the position stays where it is; pause at the end instead
    anims.forEach((a) => { a.playbackRate = Math.max(critRate, .001); });
    if (k < 1) { critRaf = requestAnimationFrame(step); return; }
    critRaf = 0;
    if (!goal) anims.forEach((a) => a.pause());
  };
  step(ms ? t0 : t0 + 1);
}

// Pick a layout that differs from the last one, draw it behind the page.
export function mountGreenhouse(host, forced) {
  if (!host) return null;
  let last = -1; try { last = +(localStorage.getItem('rfl-scene-v1') ?? -1); } catch (_) {}
  let i = Number.isInteger(forced) ? forced : -1;
  if (i < 0 || i >= LAYOUTS.length) {
    const prev = LAYOUTS[last];
    const fresh = LAYOUTS.map((_, k) => k).filter((k) => k !== last && (!prev || (LAYOUTS[k].mood !== prev.mood && LAYOUTS[k].roof !== prev.roof && LAYOUTS[k].fx !== prev.fx)));
    i = fresh[Math.floor(Math.random() * fresh.length)];
  }
  try { localStorage.setItem('rfl-scene-v1', String(i)); } catch (_) {}
  const L = LAYOUTS[i];
  document.documentElement.dataset.scene = L.theme;
  document.documentElement.dataset.mood = L.mood;
  host.innerHTML = makeScene(L);
  host.dataset.layout = String(i);
  host.title = '';
  critRate = critGoal = 1; critRaf = 0;
  syncCritters(0);
  return { index: i, ...L };
}
export const LAYOUT_COUNT = LAYOUTS.length;
export const layoutName = (i) => LAYOUTS[i]?.name;
export const LAYOUT_LIST = LAYOUTS;

// ---------- playing with the animals ----------
// When the student turns on "Play with the animals" (top bar), a click on an animal makes it react the way the
// real animal does: butterflies flee in a zigzag climb, the hummingbird flies backwards and swings in a U-shaped
// shuttle display, bees circle, dragonflies dart off and come back, koi make a C-shaped escape start, the frog jumps,
// the gecko scurries and freezes, the lizard does push-ups and the parrot bobs its head.
export function animalAt(x, y) {
  let best = null, bd = Infinity;
  document.querySelectorAll('.gh-critters .gh-pet').forEach((el) => {
    const r = el.getBoundingClientRect();
    const pad = Math.max(10, (44 - Math.min(r.width, r.height)) / 2);
    if (x < r.left - pad || x > r.right + pad || y < r.top - pad || y > r.bottom + pad) return;
    const d = Math.hypot(x - (r.left + r.width / 2), y - (r.top + r.height / 2));
    if (d < bd) { bd = d; best = el; }
  });
  return best;
}
export const animalsMoving = motionWanted;
export const hasAnimals = () => !!document.querySelector('.gh-critters .gh-pet');

const T = (dx, dy, rot = 0, sx = 1, sy = sx) => `translate(${f(dx)}px, ${f(dy)}px) rotate(${f(rot)}deg) scale(${f(sx)}, ${f(sy)})`;
const frames = (pts) => pts.map(([o, ...v]) => ({ offset: o, transform: T(...v) }));
function ripple(svg, x, y, n = 2, dur = 1100, big = 12) {
  for (let i = 0; i < n; i++) {
    const c = document.createElementNS('http://www.w3.org/2000/svg', 'ellipse');
    c.setAttribute('cx', x); c.setAttribute('cy', y); c.setAttribute('rx', 4); c.setAttribute('ry', 1.6);
    c.setAttribute('fill', 'none'); c.setAttribute('stroke', '#eaf6ff'); c.setAttribute('stroke-width', '1.6'); c.setAttribute('vector-effect', 'non-scaling-stroke'); // thin rings, like real ones
    c.style.transformBox = 'view-box'; c.style.transformOrigin = `${x}px ${y}px`;
    svg.appendChild(c);
    c.animate([{ transform: 'scale(1)', opacity: .8 }, { transform: `scale(${big})`, opacity: 0 }], { duration: dur, delay: i * (dur / 4), easing: 'cubic-bezier(.2,.7,.4,1)', fill: 'both' }).onfinish = () => c.remove();
  }
}
// which way a bee or dragonfly is flying right now (1 = the way it is drawn, -1 = coming back), and the heading of a koi
const compass = (g) => { if (!g) return 0; const m = getComputedStyle(g).transform.match(/-?[\d.]+(?:e-?\d+)?/g); return m ? Math.atan2(+m[1], +m[0]) : 0; };
const facing = (el) => (Math.cos(compass(el.querySelector('.gh-face'))) < 0 ? -1 : 1);
// the legs of a gecko or lizard walk: the two diagonal pairs take turns and the body bends with every stride
function walk(el, steps, dur) {
  for (const [from, to, n] of steps) {
    const o = { duration: (to - from) * dur / n, delay: from * dur, iterations: n, easing: 'ease-in-out' };
    const sway = (sel, a) => el.querySelectorAll(sel).forEach((g) => g.animate([0, a, 0, -a, 0].map((v) => ({ transform: `rotate(${v}deg)` })), o));
    el.querySelectorAll('.gh-lzleg').forEach((g) => { const v = g.classList.contains('a') ? 26 : -26; g.animate([0, v, 0, -v, 0].map((u) => ({ transform: `rotate(${u}deg)` })), o); });
    sway('.gh-lzyaw', 6); sway('.gh-lzhead', -9); sway('.gh-lztail2', -13);
  }
}
const REACT = {
  butterfly: (s) => ({ dur: 4200, wings: 3, burst: 1700, k: frames([[0, 0, 0], [.07, 16 * s, -30, 12 * s], [.14, -6 * s, -62, -10 * s], [.22, 32 * s, -96, 14 * s], [.3, 12 * s, -128, -8 * s], [.4, 50 * s, -150, 6 * s], [.6, 40 * s, -118, 0], [.8, 18 * s, -60, -4 * s], [1, 0, 0, 0]]) }),
  hummingbird: (s, el) => { const d = +el.dataset.dir || 1, cx = -44 * d, cy = -10;
    return { dur: 2800, wings: 1.8, burst: 2800, k: frames([[0, 0, 0], [.12, cx, cy], [.22, cx - 28, cy - 6], [.32, cx, cy + 14], [.42, cx + 28, cy - 6], [.52, cx, cy + 14], [.62, cx - 28, cy - 6], [.74, cx, cy], [1, 0, 0]]) }; },
  // two flat rounds; seen from the side, the bee turns over at the left and the right end so it keeps flying head first
  bee: (s, el) => { const d = facing(el), pts = [[0, 0, 0]], turn = []; for (let i = 1; i <= 16; i++) { const a = -Math.PI / 2 + i * Math.PI * 2 / 8; pts.push([i / 17, d * 28 * Math.cos(a), 12 + 12 * Math.sin(a)]); } pts.push([1, 0, 0]);
    // to the front half of the time, back the other half (a round is 8 steps: turn at steps 2, 6, 10 and 14)
    let sx = 1; turn.push({ offset: 0, transform: 'scaleX(1)' }); for (const i of [2, 6, 10, 14]) { turn.push({ offset: (i - .45) / 17, transform: `scaleX(${sx})` }); sx = -sx; turn.push({ offset: (i + .45) / 17, transform: `scaleX(${sx})` }); } turn.push({ offset: 1, transform: 'scaleX(1)' });
    return { dur: 1700, wings: 2, burst: 1700, k: frames(pts), turn }; },
  // the dragonfly darts the way its head points, hovers, turns round on the spot, flies home head first and turns again
  dragonfly: (s, el) => { const a = (+el.dataset.a || 0) * Math.PI / 180, d = facing(el), P2 = (u, v) => [d * (u * Math.cos(a) - v * Math.sin(a)), d * (u * Math.sin(a) + v * Math.cos(a))];
    return { dur: 2800, wings: 1.6, burst: 2800, k: frames([[0, 0, 0], [.1, ...P2(120, 0)], [.42, ...P2(123, 2)], [.52, ...P2(123, 2)], [.84, ...P2(-3, 0)], [.92, 0, 0], [1, 0, 0]]),
      turn: [[0, 0], [.42, 0], [.52, 180], [.86, 180], [.96, 360], [1, 360]].map(([o, r]) => ({ offset: o, transform: `rotate(${r}deg)` })) }; },
  parrot: () => ({ dur: 1700, k: frames([[0, 0, 0], [.1, 0, -3, -8], [.2, 0, 0, 6], [.3, 0, -3, -8], [.4, 0, 0, 6], [.55, 0, -14, 0, .96, 1.06], [.68, 0, 0, 0, 1.04, .96], [.8, 0, -2, -4], [1, 0, 0, 0]]) }),
  // Koi: a C-shaped escape start and a dart forward. A fish cannot swim backwards to where it was, so it comes home in a
  // loop: it turns round in a curve, swims back head first and turns again (turn = the body's heading along the loop).
  koi: (s, el) => {
    // everything is measured along the fish (x = ahead of it), and it stays smaller when the fish is just turning, so it
    // cannot leave the pond
    const c = compass(el.querySelector('.gh-koiloop')), q = .4 + .6 * Math.abs(Math.cos(c)), d = 1;
    const loop = [[.2, 96, 0, 0], [.3, 122, -4, -40], [.38, 128, -11, -100], [.46, 112, -16, -170], [.66, 30, -16, -185], [.76, -8, -13, -215], [.84, -22, -6, -275], [.92, -14, -1, -330], [1, 0, 0, -360]].map(([t, x, y, a]) => [t, x * q, y * 1.4, a]);
    return { dur: 5200, ripple: true, mover: '.gh-koir', k: frames([[0, 0, 0], [.03, 0, 0, 28 * d], [.06, 6 * d, 0, -10 * d], ...loop.map(([t, x, y]) => [t, x * d, y, 0])]),
      turn: [{ offset: 0, transform: 'rotate(0deg)' }, ...loop.map(([t, , , a]) => ({ offset: t, transform: `rotate(${a * d}deg)` }))] }; },
  frog: (s) => ({ dur: 2600, ripple: true, k: frames([[0, 0, 0], [.08, 0, 2, 0, 1.06, .86], [.22, 27 * s, -42, -14 * s, .94, 1.1], [.36, 54 * s, 1, 0, 1.1, .86], [.44, 54 * s, 1, 0], [.7, 54 * s, 1, 0], [.82, 27 * s, -26, 10 * s], [.94, 0, 0, 0, 1.06, .9], [1, 0, 0, 0]]) }),
  gecko: (s, el) => { const a = (+el.dataset.a || 0) * Math.PI / 180, ux = Math.sin(a), uy = -Math.cos(a);
    // a short dash forward and a pause, then it turns round, walks back head first and turns again (it never walks backwards)
    // (steps = when the legs walk: start, end, number of strides)
    return { dur: 4200, steps: [[0, .1, 2], [.39, .52, 2], [.5, .8, 5], [.78, .92, 2]], k: frames([[0, 0, 0, 0], [.09, 60 * ux, 60 * uy, 0], [.4, 60 * ux, 60 * uy, 0], [.5, 60 * ux, 60 * uy, 180], [.78, 0, 0, 180], [.9, 0, 0, 360], [1, 0, 0, 360]]) }; },
  // push-ups: the body turns up around the hips, three times, quick up and a little slower down; the feet do not move
  lizard: () => ({ dur: 1700, k: [0, 13, 0, 13, 0, 13, 0, 0].map((a, i) => ({ offset: [0, .13, .27, .4, .54, .67, .82, 1][i], transform: `rotate(${-a}deg) scaleX(${a ? .97 : 1})` })) }),
};
// Moves an SVG group by its own transform attribute, frame by frame. Plain SVG transforms behave the same in every
// browser; CSS transforms on nested SVG groups did not (the snapped perch flew off with the bird in Chrome).
// Keyframes: [time 0..1, x, y, turn in degrees, scale x, scale y, opacity], turning and scaling around (ox, oy).
function tween(g, keys, dur, ox, oy, ease = (u) => u, done) {
  const t0 = performance.now();
  g.style.transformBox = 'view-box'; g.style.transformOrigin = '0 0'; // or the browser turns it around a moving corner
  const set = (k) => { g.setAttribute('transform', `translate(${f(k[1])} ${f(k[2])}) rotate(${f(k[3])} ${ox} ${oy}) translate(${ox} ${oy}) scale(${k[4] ?? 1} ${k[5] ?? k[4] ?? 1}) translate(${-ox} ${-oy})`); if (k[6] !== undefined) g.setAttribute('opacity', k[6]); };
  const step = (now) => {
    if (g._tw !== step) return; // a newer tween took over
    if (!motionWanted()) { requestAnimationFrame(step); return; }
    const u = Math.min(1, (now - t0) / dur), e = ease(u);
    let i = 1; while (i < keys.length - 1 && keys[i][0] < e) i++;
    const A = keys[i - 1], B = keys[i], w = (e - A[0]) / ((B[0] - A[0]) || 1);
    set(A.map((v, j) => (j === 0 ? 0 : v === undefined ? B[j] : (B[j] === undefined ? v : v + (B[j] - v) * w))));
    if (u < 1) requestAnimationFrame(step); else done?.();
  };
  g._tw = step; requestAnimationFrame(step);
}
const easeOut = (u) => 1 - (1 - u) * (1 - u), fall = (u) => u * u;
// Parrot: one or two clicks make the perch creak and bend and the bird grips and bobs; the third click in a row
// snaps the perch. The broken end drops, the rest hangs down, and the macaw crouches, opens its wings and flies off
// (take-off seen in slow-motion films: a crouch and a jump first, then big full downstrokes as it climbs away).
// It comes back on a new perch a few seconds later.
function parrotClick(el) {
  if (el.dataset.gone) return true;
  const now = performance.now();
  el._n = now - (el._t || 0) < 1800 ? (el._n || 0) + 1 : 1; el._t = now;
  const [pl, pr] = el.querySelectorAll('.gh-perch'), bird = el.querySelector('.gh-bird');
  if (el._n < 3) {
    const sag = el._n === 1 ? 5 : 11, was = el._n === 1 ? 0 : 5;
    // the perch bends a bit more each time and springs back a little; the bird bobs and grips
    tween(pl, [[0, 0, 0, was], [.6, 0, 0, sag + 3], [1, 0, 0, sag]], 420, -30, -4, easeOut);
    tween(pr, [[0, 0, 0, -was], [.6, 0, 0, -sag - 3], [1, 0, 0, -sag]], 420, 34, -4, easeOut);
    const dy = sag * .55, dy0 = was * .55;
    tween(bird, [[0, 0, dy0, 0], [.25, 0, dy + 2, -8], [.5, 0, dy, 6], [.75, 0, dy + 1, -5], [1, 0, dy, 0]], 700, 4, 0);
    return true;
  }
  el.dataset.gone = '1';
  // snap: the outer piece breaks off and falls out of sight, the inner piece swings down and wobbles
  tween(pl, [[0, 0, 0, 11], [.45, 0, 0, 52], [.7, 0, 0, 36], [1, 0, 0, 42]], 900, -30, -4, easeOut);
  tween(pr, [[0, 0, 0, -11, 1, 1, 1], [.12, -6, 40, -50, 1, 1, 1], [.7, -12, 360, -130, 1, 1, 1], [1, -14, 560, -170, 1, 1, 0]], 1500, 34, -4, fall);
  // take-off: a short drop and crouch, then the bird leans forward (it faces away from the page), opens its wings and climbs off
  el.classList.add('flying');
  el.querySelectorAll('.gh-pwings').forEach((w) => w.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 140, delay: 380, fill: 'forwards' }));
  // like the film: a jump up and forward, then the body flies level (head first, tail streaming behind) with a gentle climb
  // The perched bird looks towards the page, but it flies off the other way. So in the jump it turns round (the body is
  // mirrored, sx goes from 1 to -1): now the head leads, the beak and belly point down and the long tail streams behind,
  // like macaws filmed from the side. Before, it flew tail first on its back. The wings are mirrored back so they keep their beat.
  el.querySelectorAll('.gh-pwings').forEach((w) => w.setAttribute('transform', 'translate(4 0) scale(-1 1) translate(-4 0)'));
  tween(bird, [[0, 0, 6, 0, 1, 1, 1], [.07, 0, 16, 0, 1.04, .9, 1], [.1, -6, 8, -14, .15, .96, 1], [.13, -14, -4, -40, -1, 1, 1], [.24, -60, -40, -72, -1, 1, 1], [.5, -230, -110, -78, -1, 1, 1], [.78, -430, -190, -78, -.95, .95, 1], [1, -600, -250, -78, -.9, .9, 0]], 3000, 4, -10);
  // back on a new perch after a while
  setTimeout(() => {
    [pl, pr, bird].forEach((g) => { g._tw = null; g.removeAttribute('transform'); g.removeAttribute('opacity'); });
    el.querySelectorAll('.gh-pwings').forEach((w) => w.removeAttribute('transform'));
    el.getAnimations({ subtree: true }).forEach((a) => { if (!a.animationName) a.cancel(); });
    el.classList.remove('flying'); delete el.dataset.gone; el._n = 0;
    el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 900, easing: 'ease-out' });
  }, 9000);
  return true;
}
// Lizard: one or two clicks give the push-up display; the third click in a row and it runs off. Real lizards run
// with a trot (front leg and the opposite back leg together) while the body and tail bend from side to side.
function lizardClick(el) {
  if (el.dataset.gone) return true;
  const now = performance.now();
  el._n = now - (el._t || 0) < 1800 ? (el._n || 0) + 1 : 1; el._t = now;
  if (el._n < 3) { if (!el.dataset.busy) { el.dataset.busy = '1'; el.querySelector('.gh-lzup').animate(REACT.lizard().k, { duration: 1700, easing: 'ease-in-out' }).onfinish = () => { delete el.dataset.busy; }; } return true; }
  el.dataset.gone = '1';
  el.getAnimations({ subtree: true }).forEach((a) => { if (!a.animationName) a.cancel(); }); delete el.dataset.busy;
  const run = el.querySelector('.gh-lzrun');
  el.classList.add('running');
  // a quick start, then a straight dash forward (the way it is facing) until it is gone
  run.animate([{ transform: 'translateX(0)', opacity: 1 }, { transform: 'translateX(40px)', opacity: 1, offset: .15 }, { transform: 'translateX(520px)', opacity: 1, offset: .85 }, { transform: 'translateX(640px)', opacity: 0 }], { duration: 1500, fill: 'forwards', easing: 'cubic-bezier(.5,0,.8,.8)' });
  setTimeout(() => {
    run.getAnimations().forEach((a) => { if (!a.animationName) a.cancel(); });
    el.classList.remove('running'); delete el.dataset.gone; el._n = 0;
    el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 900, easing: 'ease-out' });
  }, 8000);
  return true;
}

// Frog: one or two clicks and it hops on its lily pad; the third click in a row and it dives into the pond. Drawn
// after a slow-motion film of a frog leaping off a jetty into a pond: a crouch, a long stretched-out leap, the head
// turns down and the legs trail straight behind, it goes in head first, a crown of drops jumps up, and the rings
// keep spreading long after it is gone. It comes back up a while later (eyes first) and climbs back onto its pad.
function frogClick(el, px) {
  if (el.dataset.gone) return true;
  const now = performance.now();
  el._n = now - (el._t || 0) < 2600 ? (el._n || 0) + 1 : 1; el._t = now;
  if (el._n < 3) return false; // the normal hop
  const svg = el.ownerSVGElement, wet = el.querySelector('.gh-frogwet'), dive = el.querySelector('.gh-frogdive');
  if (!svg || !wet || !dive) return false;
  el.dataset.gone = '1'; el._n = 0;
  el.getAnimations({ subtree: true }).forEach((a) => { if (!a.animationName) a.cancel(); }); delete el.dataset.busy;
  const r = el.getBoundingClientRect(), s = px < r.left + r.width / 2 ? 1 : -1, X = 98 * s, WL = 6; // water line
  // everything under the water line is hidden (but not the lily pad area, where the frog sits)
  let clip = svg.querySelector('#ghFrogClip');
  if (!clip) {
    clip = document.createElementNS('http://www.w3.org/2000/svg', 'clipPath');
    clip.id = 'ghFrogClip'; clip.setAttribute('clipPathUnits', 'userSpaceOnUse');
    clip.innerHTML = `<path d="M-400 -400 H400 V${WL} H28 V24 H-28 V${WL} H-400Z"/>`;
    svg.prepend(clip);
  }
  wet.setAttribute('clip-path', 'url(#ghFrogClip)');
  // [time, x, y, turn, scale x, scale y]: crouch, stretched leap, turning head down at the top, head first into the water
  tween(dive, [[0, 0, 0, 0, 1, 1], [.1, 0, 3, 0, 1.1, .8], [.2, 22 * s, -28, 18 * s, .84, 1.28], [.4, 56 * s, -50, 75 * s, .8, 1.32],
    [.56, 83 * s, -26, 145 * s, .82, 1.3], [.7, X, WL + 2, 168 * s, .82, 1.3], [.86, X + 2 * s, 46, 172 * s, .82, 1.3], [1, X + 2 * s, 60, 172 * s, .82, 1.3]], 1500, 0, -4);
  const x0 = +el.dataset.x, y0 = +el.dataset.y;
  setTimeout(() => splash(svg, x0 + X, y0 + WL), 1500 * .68);
  // later it comes up again: first just the eyes, then it climbs back onto the pad
  setTimeout(() => {
    tween(dive, [[0, X, 40, 0, 1, 1], [.3, X, 15, 0, 1, 1], [.55, X, 15, 0, 1, 1], [.68, X * .6, -20, -10 * s, .9, 1.15], [.86, X * .1, -4, 0, 1.05, .9], [1, 0, 0, 0, 1, 1]], 3200, 0, -4, (u) => u, () => {
      wet.removeAttribute('clip-path'); dive.removeAttribute('transform'); dive._tw = null; delete el.dataset.gone;
    });
    setTimeout(() => ripple(svg, x0 + X, y0 + WL, 2), 3200 * .3);
  }, 8000);
  return true;
}
// The splash: a crown of drops thrown up and out, a white burst at the water line, then wide rings that spread slowly.
function splash(svg, x, y) {
  const NS = 'http://www.w3.org/2000/svg', g = document.createElementNS(NS, 'g');
  svg.appendChild(g);
  // the crown: a ring of water walls with points on top that rises at the water line and falls back
  const crown = document.createElementNS(NS, 'path');
  let d = `M${x - 16} ${y}`; for (let k = 0; k <= 8; k++) { const cx = x - 16 + k * 4; d += ` L${cx - 1.4} ${y - 10 - (k % 2 ? 6 : 2) - Math.random() * 4} L${cx + 1.4} ${y - 8}`; }
  crown.setAttribute('d', d + ` L${x + 16} ${y} Q${x} ${y + 5} ${x - 16} ${y}Z`);
  crown.setAttribute('fill', '#eef9ff'); crown.setAttribute('opacity', '.85');
  crown.style.transformBox = 'view-box'; crown.style.transformOrigin = `${x}px ${y}px`;
  g.appendChild(crown);
  crown.animate([{ transform: 'scale(.4, 0)' }, { transform: 'scale(1, 1.1)', offset: .3 }, { transform: 'scale(1.35, .7)', opacity: .7, offset: .6 }, { transform: 'scale(1.6, 0)', opacity: 0 }], { duration: 900, easing: 'ease-out', fill: 'forwards' });
  // drops thrown up and out, each falling back onto the water
  for (let i = 0; i < 26; i++) {
    const dr = document.createElementNS(NS, 'circle'), sp = (i / 25 - .5) * 2;
    const dx = sp * (26 + Math.random() * 30), up = 26 + Math.random() * 46 * (1 - Math.abs(sp) * .5), land = 2 + Math.random() * 8;
    dr.setAttribute('cx', x + sp * 12); dr.setAttribute('cy', y - 6); dr.setAttribute('r', (.9 + Math.random() * 1.7).toFixed(1));
    dr.setAttribute('fill', i % 3 ? '#e9f7ff' : '#ffffff');
    g.appendChild(dr);
    const pts = []; for (let k = 0; k <= 8; k++) { const t = k / 8; pts.push({ transform: `translate(${(dx * t).toFixed(1)}px, ${(-up * 4 * t * (1 - t) + (land + 6) * t * t).toFixed(1)}px)`, opacity: t < .92 ? 1 : 0 }); }
    dr.animate(pts, { duration: 800 + Math.random() * 400, delay: Math.random() * 120, easing: 'linear', fill: 'forwards' });
  }
  ripple(svg, x, y, 4, 2600, 16);
  setTimeout(() => g.remove(), 1500);
}
// Bee: it flies straight at the pointer and stings it. The pointer swells up with a red, puffy spot at the tip
// and slowly goes back to its normal size.
let stung = null;
function sting(px, py, touch) {
  if (stung) return;
  const H = document.documentElement;
  const box = document.createElement('div');
  box.className = 'gh-sting' + (touch ? ' touch' : '');
  // Drawn after close-up photos of real bee stings: a raised, pale and shiny bump with a tiny dark puncture in the
  // middle (often with the stinger still in it), a red flush that spreads out around it with a soft edge, and the
  // skin around it puffing up and throbbing. Here the "skin" is the pointer: its tip balloons into the bump.
  const arrow = 'M3 2 L3 19 L7.5 14.8 L10.4 21.4 L13.2 20.2 L10.4 13.8 L16.5 13.8Z';
  box.innerHTML = `<div class="gh-stingin"><svg viewBox="-13 -13 40 40" width="40" height="40" aria-hidden="true"><defs>
<radialGradient id="ghStFlush" cx="3" cy="3" r="16" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#e2402e" stop-opacity=".85"/><stop offset=".45" stop-color="#f07a68" stop-opacity=".55"/><stop offset="1" stop-color="#f07a68" stop-opacity="0"/></radialGradient>
<radialGradient id="ghStHalo"><stop offset="0" stop-color="#e5392b" stop-opacity=".55"/><stop offset=".6" stop-color="#ef6a58" stop-opacity=".28"/><stop offset="1" stop-color="#ef6a58" stop-opacity="0"/></radialGradient>
<radialGradient id="ghStBump" cx=".42" cy=".36" r=".7"><stop offset="0" stop-color="#fff3ee"/><stop offset=".35" stop-color="#ffd2c6"/><stop offset=".7" stop-color="#f7a593"/><stop offset="1" stop-color="#f08872"/></radialGradient></defs>
<g class="gh-sthalo"><circle cx="3" cy="3" r="13" fill="url(#ghStHalo)"/></g>
<path class="gh-stout" d="${arrow}" fill="#111" stroke="#111" stroke-width="1.3" stroke-linejoin="round"/>
<g class="gh-stbumpo"><ellipse cx="3.8" cy="4.4" rx="5.9" ry="6.9" transform="rotate(-35 3.8 4.4)" fill="#111"/></g>
<path class="gh-stskin" d="${arrow}" fill="#fff" stroke="#fff" stroke-width="0" stroke-linejoin="round"/>
<path class="gh-stflush" d="${arrow}" fill="url(#ghStFlush)" stroke="url(#ghStFlush)" stroke-width="0" stroke-linejoin="round" opacity="0"/>
<g class="gh-stbump"><ellipse cx="3.8" cy="4.4" rx="5.1" ry="6.1" transform="rotate(-35 3.8 4.4)" fill="url(#ghStBump)"/><ellipse cx="1.4" cy="1.2" rx="2" ry="1.1" fill="#fff" opacity=".7" transform="rotate(-30 1.4 1.2)"/><circle cx="3.3" cy="3.4" r=".55" fill="#6a1c14"/></g>
<g class="gh-stinger"><path d="M3.3 3.4 L5.2 1.2" stroke="#2a1a10" stroke-width=".55" stroke-linecap="round"/><ellipse cx="5.5" cy=".9" rx=".55" ry=".4" fill="#d9c29a"/></g>
</svg></div>`;
  box.style.transform = `translate(${px}px, ${py}px)`;
  document.body.appendChild(box);
  if (!touch) H.classList.add('gh-stung');
  // while it is swollen you cannot see where the real pointer is, so clicks often land next to text. No text may be
  // selected until it is over (a double click on a word opened Google Translate's pop-up in Filip's Chrome)
  H.classList.add('gh-nosel');
  const sel = getSelection?.(); if (sel && !sel.isCollapsed && !document.activeElement?.matches?.('input,textarea')) sel.removeAllRanges();
  const move = (e) => { box.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`; };
  window.addEventListener('pointermove', move, { passive: true });
  const q = (c) => box.querySelector(c), inner = box.firstElementChild, D = 6000, opt = { duration: D, easing: 'ease-in-out', fill: 'forwards' };
  [q('.gh-sthalo'), q('.gh-stbump'), q('.gh-stbumpo'), q('.gh-stinger')].forEach((g) => { g.style.transformBox = 'view-box'; g.style.transformOrigin = '3px 3px'; });
  // ouch: a jolt, then the whole pointer puffs up, the bump rises fast and throbs, the redness spreads, the stinger
  // drops out after a few seconds, and everything slowly goes down again (the red spot fades last)
  inner.animate([{ transform: 'scale(1)' }, { transform: 'scale(.85) rotate(-8deg)', offset: .03 }, { transform: 'scale(1.55) rotate(3deg)', offset: .12 }, { transform: 'scale(1.42)', offset: .2 }, { transform: 'scale(1.48)', offset: .5 }, { transform: 'scale(1)' }], opt);
  const throb = [];
  for (let i = 0; i <= 10; i++) { const o = .1 + i * .045; throb.push({ transform: `scale(${(i % 2 ? 1.08 : 1).toFixed(2)})`, offset: o }); }
  const bump = [{ transform: 'scale(0)' }, { transform: 'scale(1.15)', offset: .07 }, ...throb, { transform: 'scale(.95)', offset: .72 }, { transform: 'scale(.35)', offset: .92 }, { transform: 'scale(0)' }];
  q('.gh-stbump').animate(bump, opt); q('.gh-stbumpo').animate(bump, opt);
  // the whole pointer puffs up too: thicker, rounder edges, the skin flushing pink from the sting outwards
  const puff = (w0, w1) => [{ strokeWidth: w0 }, { strokeWidth: w1, offset: .14 }, { strokeWidth: w1, offset: .55 }, { strokeWidth: w0 }];
  q('.gh-stout').animate(puff(1.3, 5), opt); q('.gh-stskin').animate(puff(0, 2.6), opt); q('.gh-stflush').animate(puff(0, 2.6), opt);
  q('.gh-sthalo').animate([{ transform: 'scale(.3)', opacity: 0 }, { transform: 'scale(.8)', opacity: 1, offset: .1 }, { transform: 'scale(1.25)', opacity: 1, offset: .55 }, { transform: 'scale(1)', opacity: .6, offset: .85 }, { transform: 'scale(.6)', opacity: 0 }], opt);
  q('.gh-stflush').animate([{ opacity: 0 }, { opacity: 1, offset: .14 }, { opacity: .9, offset: .6 }, { opacity: 0 }], opt);
  q('.gh-stinger').animate([{ transform: 'scale(1)', opacity: 1 }, { transform: 'scale(1)', opacity: 1, offset: .5 }, { transform: 'translate(2px, 14px) rotate(70deg)', opacity: 0, offset: .62 }, { transform: 'translate(2px, 14px)', opacity: 0 }], opt);
  stung = setTimeout(() => { window.removeEventListener('pointermove', move); box.remove(); H.classList.remove('gh-stung', 'gh-nosel'); stung = null; }, D + 100);
}
// A bee only stings when you keep bothering it: the first two clicks (each after its loop has finished) make it
// circle, the third click in a row makes it dive at the pointer. No new sting while the pointer is still swollen.
function beeClick(el, px, py, touch) {
  if (el.dataset.busy) return true;
  const now = performance.now();
  el._n = now - (el._t || 0) < 3500 ? (el._n || 0) + 1 : 1; el._t = now;
  if (el._n < 3 || stung) {
    if (el._n >= 3) el._n = 2; // still swollen: circle again, sting on the next click once it is over
    const p = REACT.bee(1, el);
    el.dataset.busy = '1';
    const wings = el.getAnimations({ subtree: true }).filter((x) => /ghBee/.test(x.animationName || ''));
    wings.forEach((x) => { x.playbackRate = p.wings; });
    const a = el.animate(p.k, { duration: p.dur, easing: 'linear' });
    el.querySelector('.gh-turn')?.animate(p.turn, { duration: p.dur, easing: 'linear' });
    a.onfinish = a.oncancel = () => { delete el.dataset.busy; el._t = performance.now(); wings.forEach((x) => { if (x.playState !== 'paused') x.playbackRate = critRate; }); };
    return true;
  }
  el._n = 0;
  const svg = el.ownerSVGElement, m = svg?.getScreenCTM?.();
  if (!m) return false;
  const r = el.getBoundingClientRect();
  const k = 1 / m.a, dx = (px - (r.left + r.width / 2)) * k, dy = (py - (r.top + r.height / 2)) * k;
  el.dataset.busy = '1';
  const wings = el.getAnimations({ subtree: true }).filter((x) => /ghBee/.test(x.animationName || ''));
  wings.forEach((x) => { x.playbackRate = 2; });
  // a short rise, a straight dive at the pointer, a little jab (the sting), then back home
  const a = el.animate(frames([[0, 0, 0], [.12, -dx * .1, -dy * .1 - 14], [.3, dx, dy], [.36, dx * .96, dy * .96 - 3, 12], [.42, dx, dy, -6], [.5, dx * .9, dy * .9 - 10], [1, 0, 0]]), { duration: 1800, easing: 'ease-in-out' });
  // it looks at the pointer on the way there and looks home on the way back
  const look = (dx < 0 ? -1 : 1) * facing(el);
  el.querySelector('.gh-turn')?.animate([[0, 1], [.1, look], [.48, look], [.56, -look], [.94, -look], [1, 1]].map(([o, v]) => ({ offset: o, transform: `scaleX(${v})` })), { duration: 1800 });
  setTimeout(() => sting(px, py, touch), 1800 * .32);
  a.onfinish = a.oncancel = () => { delete el.dataset.busy; wings.forEach((x) => { if (x.playState !== 'paused') x.playbackRate = critRate; }); };
  return true;
}
export function playWithAnimal(el, px, py = 0, touch = false) {
  if (el?.dataset.kind === 'parrot' && motionWanted()) return parrotClick(el);
  if (el?.dataset.kind === 'lizard' && motionWanted()) return lizardClick(el);
  if (el?.dataset.kind === 'bee' && motionWanted()) return beeClick(el, px, py, touch);
  if (el?.dataset.kind === 'frog' && motionWanted() && frogClick(el, px)) return true;
  if (!el || el.dataset.busy || !motionWanted()) return false;
  const r = el.getBoundingClientRect();
  const s = px < r.left + r.width / 2 ? 1 : -1; // flee away from the pointer
  const R2 = REACT[el.dataset.kind]; if (!R2) return false;
  const p = R2(s, el);
  el.dataset.busy = '1';
  // the frog jumps off its lily pad, so only the frog moves, not the leaf
  const mov = (el.dataset.kind === 'frog' && el.querySelector('.gh-frog')) || (p.mover && el.querySelector(p.mover)) || el;
  if (p.steps) walk(el, p.steps, p.dur);
  const a = mov.animate(p.k, { duration: p.dur, easing: 'ease-in-out' });
  if (p.turn) el.querySelector('.gh-turn')?.animate(p.turn, { duration: p.dur, easing: 'ease-in-out' });
  if (p.wings) {
    const w = el.getAnimations({ subtree: true }).filter((x) => /ghBf|ghHum|ghBee|ghDf/.test(x.animationName || ''));
    w.forEach((x) => { x.playbackRate = p.wings; });
    setTimeout(() => w.forEach((x) => { if (x.playState !== 'paused') x.playbackRate = critRate; }), p.burst);
  }
  if (p.ripple && el.ownerSVGElement) ripple(el.ownerSVGElement, +el.dataset.x, +el.dataset.y + 4);
  a.onfinish = a.oncancel = () => { delete el.dataset.busy; };
  return true;
}
