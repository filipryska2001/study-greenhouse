// Leaderboard pictures: a plant podium for the top 3, and a "race" graph that shows how far
// you are from the player just above you (and how close the one below is).
import { esc } from './core.js';
import { monsteraLeaf } from './monstera.js';

// Podium columns: each step is a different pot with a different plant.
// 1st: a monstera (the site's main plant) in a glazed ochre pot. 2nd: a snake plant in a woven basket.
// 3rd: a little cactus in a terracotta pot on a saucer. All drawn as inline SVG, same width (120).

// Drawn from reference photos: Monstera deliciosa (iNaturalist 250986941, 273062399), Dracaena trifasciata
// (241384703, 404900826, 208015407) and the bunny-ear cactus Opuntia microdasys (59118687, 227322816, 96931897).
let uid = 0;
const n1 = (v) => v.toFixed(1);

// n = the place written on the pot. It differs from the step when players have the same number of points (1, 1, 3).
function first(n) { // monstera in a glazed ochre pot: long stems fan out of the pot, the leaves bend over and hang down
  const H = 236, pot = 84, t = H - pot, bx = 60, id = ++uid;
  // [where the stem meets the leaf x, y, leaf size, direction of the tip (90 = straight down), mirror, shade], back to front
  const L = [
    [61, t - 118, 34, 92, 0, 'back'],
    [22, t - 88, 40, 128, 1, 'dark'], [99, t - 90, 40, 54, 0, 'dark'],
    [40, t - 104, 42, 106, 0, ''], [84, t - 98, 41, 72, 1, 'light'],
    [18, t - 44, 34, 142, 0, 'light'], [103, t - 42, 34, 40, 1, ''],
    [58, t - 58, 37, 97, 1, ''],
  ];
  const leaf = [0, 1].map((i) => monsteraLeaf({ flip: !!i }));
  const one = ([x, y, k, a, i, sh]) => `<path class="mo-stem ${sh}" d="M${n1(bx + (x - bx) * .12)} ${t + 8}C${n1(bx + (x - bx) * .3)} ${n1(t - (t - y) * .5)} ${n1(x - (x - bx) * .3)} ${n1(y - 7)} ${x} ${y}"/>
    <g transform="translate(${x} ${y}) rotate(${a}) scale(${k})"><use href="#mo${id}l${i}" class="mo-leaf ${sh}" stroke-width="${(.7 / k).toFixed(3)}"/><use href="#mo${id}v${i}" class="mo-rib" stroke-width="${(.75 / k).toFixed(3)}"/></g>`;
  return `<svg viewBox="0 0 120 ${H}" class="podsvg" aria-hidden="true">
    <defs>${leaf.map((l, i) => `<path id="mo${id}l${i}" fill-rule="evenodd" d="${l.leaf}"/><path id="mo${id}v${i}" d="${l.veins}"/>`).join('')}</defs>
    ${L.map(one).join('')}
    <path class="p1-body" d="M17 ${t + 10} L103 ${t + 10} C 104 ${t + 46}, 97 ${H - 10}, 87 ${H} L33 ${H} C 23 ${H - 10}, 16 ${t + 46}, 17 ${t + 10} Z"/>
    <path class="p1-dark" d="M88 ${t + 10} L103 ${t + 10} C 104 ${t + 46}, 97 ${H - 10}, 87 ${H} L74 ${H} C 85 ${H - 12}, 90 ${t + 46}, 88 ${t + 10} Z"/>
    <path class="p1-band" d="M17.2 ${t + 26} L102.8 ${t + 26} L101.9 ${t + 34} L18.1 ${t + 34} Z"/>
    <g class="p1-dot">${[30, 45, 60, 75, 90].map((x) => `<circle cx="${x}" cy="${t + 30}" r="1.8"/>`).join('')}</g>
    <rect class="p1-rim" x="11" y="${t}" width="98" height="14" rx="7"/>
    <path class="p1-shine" d="M27 ${t + 42} C 28 ${t + 54}, 30 ${t + 62}, 34 ${t + 71}"/>
    <text x="60" y="${t + 66}" text-anchor="middle" class="pl-num">${n}</text>
  </svg>`;
}

// A snake plant leaf: a stiff sword, narrow at the foot, widest halfway, with one sharp tip. Yellow along both edges, dark
// green in the middle, with pale ragged cross bands. x = foot, h = height, lean = how far the tip leans, w = half width.
function blade([x, h, lean, w, sh], y0, id) {
  const at = (u) => [x + lean * u * u, y0 - h * u], wd = (u, k) => w * k * (.62 + 1.5 * u - 1.52 * u * u) * Math.min(1, (1 - u) * 3.2 + (k < 1 ? 0 : .02));
  const shape = (k, end) => { const l = [], r = []; for (let i = 0; i <= 12; i++) { const u = (i / 12) * end, [cx, cy] = at(u), q = i === 12 ? 0 : wd(u, k); l.push(`${n1(cx - q)} ${n1(cy)}`); r.unshift(`${n1(cx + q)} ${n1(cy)}`); } return `M${l.join('L')}L${r.join('L')}Z`; };
  let bands = '';
  for (let u = .1, i = 0; u < .9; u += .052 + (i % 3) * .011, i++) {
    const [cx, cy] = at(u), q = wd(u, 1) + 1, z = (i % 2 ? 1 : -1) * 1.1, y = (v) => n1(cy + v);
    bands += `M${n1(cx - q)} ${y(0)}l${n1(q * .4)} ${n1(-1.6 + z)}l${n1(q * .35)} ${n1(1.9)}l${n1(q * .4)} ${n1(-2.1 - z)}l${n1(q * .4)} ${n1(2)}l${n1(q * .45)} ${n1(-1)}`;
  }
  return `<path class="sn-edge ${sh}" d="${shape(1, 1)}"/><clipPath id="${id}"><path d="${shape(.7, .95)}"/></clipPath><path class="sn-blade ${sh}" d="${shape(.7, .95)}"/><path class="sn-band ${sh}" clip-path="url(#${id})" d="${bands}"/>`;
}
function second(n) { // snake plant: stiff blades in a striped seagrass basket, the tall ones behind, the short ones in front
  const H = 200, pot = 64, t = H - pot, id = `sn${++uid}`;
  const B = [[56, 122, -5, 8, 'dark'], [69, 110, 10, 8, 'dark'], [46, 104, -15, 7.6, ''], [79, 90, 22, 7.4, ''], [62, 132, 3, 8.4, ''],
    [36, 82, -22, 7, 'dark'], [86, 66, 25, 6.6, 'dark'], [50, 88, -5, 7.6, 'light'], [73, 78, 7, 7.4, 'light'], [40, 54, -14, 6.4, 'light'], [62, 58, 0, 6.8, ''], [82, 46, 12, 5.8, 'light']];
  const stripes = [[t + 14, 'a'], [t + 19, 'b'], [t + 48, 'a'], [t + 53, 'b']].map(([y, c]) => `<rect class="p2-stripe ${c}" x="10" y="${y}" width="100" height="5"/>`).join('');
  let weave = '';
  for (let y = t + 13; y < H - 2; y += 4.4) { weave += `M14 ${n1(y)}H106`; for (let x = 16 + (Math.round(y / 4.4) % 2) * 3; x < 106; x += 6) weave += `M${x} ${n1(y)}l1.6 -4.4`; }
  return `<svg viewBox="0 0 120 ${H}" class="podsvg" aria-hidden="true">
    <defs><clipPath id="${id}k"><path d="M17 ${t + 8} L103 ${t + 8} C 104 ${t + 34}, 101 ${H - 8}, 95 ${H} L25 ${H} C 19 ${H - 8}, 16 ${t + 34}, 17 ${t + 8} Z"/></clipPath></defs>
    ${B.map((b, i) => blade(b, t + 8, `${id}b${i}`)).join('')}
    <g clip-path="url(#${id}k)"><rect class="p2-body" x="10" y="${t + 6}" width="100" height="${pot}"/>${stripes}<path class="p2-weave" d="${weave}"/><rect class="p2-dark" x="88" y="${t + 6}" width="20" height="${pot}"/></g>
    <rect class="p2-rim" x="14" y="${t}" width="92" height="11" rx="5.5"/>
    <text x="60" y="${t + 41}" text-anchor="middle" class="pl-num dark">${n}</text>
  </svg>`;
}

function third(n) { // bunny-ear cactus: every flat pad grows out of the top edge of the pad below, with tufts in neat slanting rows
  const H = 172, pot = 46, t = H - pot;
  // [foot x, y, length, width, lean, shade]: the foot is where a pad joins the one below; young pads are pale
  const P = [
    [61, t + 4, 44, 32, 2, ''],
    [49, t - 27, 33, 23, -36, ''], [74, t - 27, 32, 22, 38, ''], [62, t - 37, 36, 25, 3, 'light'],
    [33, t - 48, 20, 14, -22, 'light'], [92, t - 47, 21, 15, 20, 'light'], [57, t - 70, 19, 13, -20, 'young'], [71, t - 69, 15, 10, 26, 'young'],
  ];
  const pad = ([x, y, l, w, a, sh]) => {
    const h = w / 2, d = `M${-h * .3} 0C${-h * .9} ${-l * .16} ${-h * 1.12} ${-l * .5} ${-h * .92} ${-l * .74}C${-h * .7} ${-l * 1.06} ${h * .7} ${-l * 1.06} ${h * .92} ${-l * .74}C${h * 1.12} ${-l * .5} ${h * .9} ${-l * .16} ${h * .3} 0Z`.replace(/-?\d+\.\d+/g, (v) => n1(+v));
    let dots = ''; const g = 4.6;
    for (let r = 1; r * g * .8 < l; r++) for (let c = -4; c <= 4; c++) {
      const px = (c + (r % 2) / 2) * g, py = -r * g * .8, q = (py + l * .54) / (l * .47), m = h * (.93 - .12 * Math.max(0, q));
      if ((px / m) ** 2 + q * q < .84) dots += `M${n1(px)} ${n1(py)}h.01`;
    }
    return `<g transform="translate(${x} ${y}) rotate(${a})"><path class="ca-pad ${sh}" d="${d}"/><path class="ca-dot" d="${dots}"/></g>`;
  };
  return `<svg viewBox="0 0 120 ${H}" class="podsvg" aria-hidden="true">
    ${P.map(pad).reverse().join('')}
    <g class="p3-stone">${[[33, 5], [42, 6], [51, 5], [60, 6], [69, 5], [78, 6], [87, 5]].map(([x, r], i) => `<ellipse cx="${x}" cy="${t + 1}" rx="${r}" ry="${3.4 + (i % 2) * .8}"/>`).join('')}</g>
    <path class="p3-body" d="M26 ${t + 12} L94 ${t + 12} L88 ${H - 4} L32 ${H - 4} Z"/>
    <path class="p3-shade" d="M82 ${t + 12} L94 ${t + 12} L88 ${H - 4} L78 ${H - 4} Z"/>
    <rect class="p3-rim" x="20" y="${t}" width="80" height="13" rx="3"/>
    <path class="p3-rim" d="M24 ${H - 5} H96 L92 ${H} H28 Z"/>
    <text x="60" y="${t + 34}" text-anchor="middle" class="pl-num small">${n}</text>
  </svg>`;
}

const plantSVG = (step, n) => (step === 1 ? first(n) : step === 2 ? second(n) : third(n));

export function podiumHTML(rows) {
  const top = [2, 1, 3].map((r) => rows[r - 1] || null); // by place in the list, so players with the same points all stand here
  if (!top[1]) return '';
  return `<div class="podium" role="list" aria-label="Top 3">${top.map((x, i) => {
    const rank = [2, 1, 3][i];
    if (!x) return `<div class="podcol empty"></div>`;
    return `<div class="podcol r${rank} ${x.me ? 'me' : ''}" role="listitem">
      <div class="podname" title="${esc(x.nickname)}">${esc(x.nickname)}${x.me ? ' <span class="youtag">you</span>' : ''}</div>
      <div class="podpts">${x.points} pts</div>
      ${plantSVG(rank, x.rank)}
    </div>`;
  }).join('')}</div>`;
}

// rows: ranked board (with rivals). joined/nick: the student's own state.
export function raceHTML(rows, { joined, nick }) {
  if (!joined) return `<div class="race off"><p class="muted small">Join the leaderboard to see how many points you need to overtake the next player.</p></div>`;
  let list = rows.slice();
  let i = list.findIndex((x) => x.me);
  if (i < 0) { // no points yet this period: you start at the bottom with 0
    list = list.concat([{ nickname: nick, points: 0, me: true, rank: list.length + 1 }]);
    i = list.length - 1;
  }
  const me = list[i], above = list.slice(0, i).reverse().find((x) => x.points > me.points), below = list.slice(i + 1).find((x) => x.points < me.points);
  const tied = list.filter((x) => x !== me && x.points === me.points);
  const lo = below ? below.points : 0, hi = above ? above.points : Math.max(me.points, 1);
  const span = Math.max(1, hi - lo);
  const pos = (p) => Math.max(0, Math.min(100, ((p - lo) / span) * 100));
  const mark = (x, cls) => `<div class="rmark ${cls}" style="left:${pos(x.points)}%"><span class="rdot"></span><span class="rlbl"><b>${esc(x.nickname)}</b> ${x.points}</span></div>`;
  const need = above ? above.points - me.points + 1 : 0;
  const head = above
    ? `<b>${need}</b> point${need === 1 ? '' : 's'} to overtake <b>${esc(above.nickname)}</b>${tied.length ? ` (you are level with ${esc(tied[0].nickname)})` : ''}`
    : `You are in <b>first place</b>${below ? `, ${me.points - below.points} point${me.points - below.points === 1 ? '' : 's'} ahead of <b>${esc(below.nickname)}</b>` : ''}${tied.length ? `, level with <b>${esc(tied[0].nickname)}</b>` : ''}. Keep going!`;
  const sub = below && above ? `${esc(below.nickname)} is ${me.points - below.points} point${me.points - below.points === 1 ? '' : 's'} behind you.` : !below && above ? 'Every exercise you solve gives 1 point.' : '';
  return `<div class="race">
    <p class="racehead">${head}</p>
    <div class="rtrack" role="img" aria-label="Your points compared with the players next to you">
      <div class="rfill" style="width:${pos(me.points)}%"></div>
      ${below ? mark(below, 'below') : ''}${mark(me, 'me')}${above ? mark(above, 'above') : ''}
    </div>
    ${sub ? `<p class="muted small racesub">${sub}</p>` : ''}
  </div>`;
}

// a small bar for the points column of the table
export const barHTML = (p, max) => `<span class="pbar"><i style="width:${max ? Math.max(3, (100 * p) / max) : 0}%"></i></span>`;
