// The Excel formulas of a solution, written with the cells of the student. "Paste the data" puts the numbers in fixed cells,
// but a student can also type them anywhere. Then the solution, hint 3 and "Explain my mistake" must name those cells.
// No page code here, so it can be tested in Node (tests/check.mjs).
const COLS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', LAST = 200, REF = /[A-Z]\d{1,3}(?::[A-Z]\d{1,3})?(?![\d(])/g;
const near = (a, b) => typeof a === 'number' && typeof b === 'number' && Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(b));
const col = (c) => COLS.indexOf(c[0]), row = (c) => +c.slice(1), at = (c, r) => COLS[c] + r;
const byPlace = (a, b) => col(a) - col(b) || row(a) - row(b);
const isF = (v) => String(v)[0] === '=';

// the cells of "Paste the data": { A1: 'Answers', B1: '3', ... }
export function homeData(q) { const d = {}; q.sheet[0].forEach((r, i) => r.forEach((v, c) => { d[at(c, i + 1)] = String(v); })); return d; }

// 'B1:E1' -> [B1, C1, D1, E1]
function cellsOf(ref) {
  const [a, b = a] = ref.split(':'), out = [];
  for (let r = row(a); r <= row(b); r++) for (let c = col(a); c <= col(b); c++) out.push(at(c, r));
  return out;
}
// The whole calculation in one cell: every step stands in the next one instead of its cell. A sum gets brackets when it needs them.
export function oneCell(q) {
  const done = {}, loose = (f, ops) => { let d = 0; return [...f].some((c, i) => { if (c === '(') d++; if (c === ')') d--; return !d && i && ops.includes(c); }); };
  q.xl.forEach(({ cell, f }) => {
    done[cell] = f.slice(1).replace(REF, (ref, i, all) => {
      const x = done[ref]; if (!x) return ref; const a = all[i - 1] || '(', b = all[i + ref.length] || ')';
      const bare = loose(x, '+-') ? '(,+'.includes(a) && '),+-'.includes(b) : !loose(x, '*/^') || ('(,+-'.includes(a) && b !== '^') || (a === '*' && b !== '^');
      return bare ? x : `(${x})`;
    });
  });
  return `=${done[q.xl[q.xl.length - 1].cell]}`;
}
// the cells as one block without holes: 'B2:B5'. Otherwise null
function block(list) {
  const c = list.map(col), r = list.map(row), c1 = Math.min(...c), c2 = Math.max(...c), r1 = Math.min(...r), r2 = Math.max(...r);
  return new Set(list).size === list.length && (c2 - c1 + 1) * (r2 - r1 + 1) === list.length ? `${at(c1, r1)}:${at(c2, r2)}` : null;
}

// Where the numbers of the question stand in the student's sheet: { B1: 'B2', C1: 'B3', ... }. A number that is not there is left out.
function findNumbers(groups, raw, val) {
  const free = new Set(Object.keys(raw).filter((c) => !isF(raw[c]) && typeof val(c) === 'number')), map = {};
  const take = (home, c) => { map[home] = c; free.delete(c); };
  // the longest line first: its numbers stand beside or under each other, in any order
  [...groups].sort((a, b) => b.length - a.length).forEach((g) => {
    let best = null;
    if (g.length > 1) for (const c of [...free].sort(byPlace)) for (const [dc, dr] of [[0, 1], [1, 0]]) {
      const run = g.map((_, i) => at(col(c) + dc * i, row(c) + dr * i)); if (!run.every((x) => free.has(x))) continue;
      const left = [...run], pick = g.map(([, v], i) => { const k = left.includes(run[i]) && near(val(run[i]), v) ? run[i] : left.find((x) => near(val(x), v)); if (k) left.splice(left.indexOf(k), 1); return k; });
      if (pick.some((x) => !x)) continue;
      const same = pick.filter((x, i) => x === run[i]).length; if (!best || same > best.same) best = { same, pick };
    }
    if (best) g.forEach(([h], i) => take(h, best.pick[i]));
    else g.forEach(([h, v]) => { const c = [...free].sort(byPlace).find((x) => near(val(x), v)); if (c) take(h, c); });
  });
  return map;
}

// place(q, raw, SheetModel) -> { data, steps: [{ cell, f, mine }], short, home, found }
//   data = the cells with the numbers of the question; steps = the formula of every step and its cell
//   mine = the student has this step already (f is then the student's own formula)
//   missing = numbers that the student has not typed yet; they stand in the formulas as numbers
//   one = the whole calculation in one cell
//   home = the numbers stand where "Paste the data" puts them; found = false: the numbers are not in the sheet yet
export function place(q, raw = {}, SheetModel = null) {
  const data = homeData(q), used = {}; Object.keys(data).forEach((c) => { if (isFinite(data[c])) used[c] = +data[c]; });
  const plain = { data, home: true, found: false, short: q.sheet[2] || '', one: q.sheet[2] || oneCell(q), steps: q.xl.map((x) => ({ ...x, mine: false })) };
  if (!SheetModel || !Object.keys(raw).length) return plain;
  const S = new SheetModel(raw), val = (c) => { try { return S.value(c); } catch (_) { return NaN; } };
  const inUse = new Set(q.xl.flatMap((x) => (x.f.match(REF) || []).flatMap(cellsOf)).filter((c) => c in used)), all = Object.keys(used);
  const groups = q.sheet[0].map((r, i) => r.map((_, c) => at(c, i + 1)).filter((c) => c in used).map((c) => [c, used[c]])).filter((g) => g.length);
  const isHome = all.every((c) => !isF(raw[c] ?? '=') && near(val(c), used[c])), maps = [];
  if (isHome) maps.push([true, Object.fromEntries(all.map((c) => [c, c]))]);
  const rest = isHome ? Object.fromEntries(Object.entries(raw).filter(([c]) => !(c in used))) : raw, m = findNumbers(groups, rest, val);
  // at least half of the numbers that the solution needs: less can be there by chance
  if ([...inUse].filter((c) => m[c]).length * 2 >= inUse.size && inUse.size) maps.push([false, m]);
  let best = null;
  for (const [home, map] of maps) { const p = build(q, raw, SheetModel, S, val, used, map, home); if (p && (!best || p.n > best.n)) best = p; }
  return best || plain;
}

function build(q, raw, SheetModel, S, val, used, map, home) {
  // a formula of the solution with the cells of this sheet. A number that is not in the sheet is written as a number
  const stepAt = {}, one = (c) => (c in used ? map[c] || String(used[c]) : stepAt[c] || c);
  const write = (f) => f.replace(REF, (ref) => { if (!ref.includes(':')) { const t = one(ref); return t[0] === '-' ? `(${t})` : t; } const l = cellsOf(ref).map(one); return (l.every((c) => /^[A-Z]/.test(c)) && block(l)) || l.join(','); });
  // which steps are done already: the cell must also follow the step when the numbers of the question change
  // In the last test a minus number is a plus number: ABS or a changed sign is only right by chance
  const homes = homeData(q), sol = Object.fromEntries(q.xl.map((x) => [x.cell, x.f])), tests = [0, 1, 2].map((k) => {
    const alt = Object.fromEntries(Object.keys(used).map((c, i) => [c, String(+(used[c] * (1 + k * [0.0131, 0.0477, 0.0293, 0.0719, 0.0557, 0.0389, 0.0613][i % 7]) * (k === 2 && used[c] < 0 ? -1 : 1)).toPrecision(12))]));
    return [new SheetModel({ ...homes, ...(k ? alt : {}), ...sol }), new SheetModel({ ...raw, ...(k ? Object.fromEntries(Object.keys(map).map((c) => [map[c], alt[c]])) : {}) })];
  });
  const get = (X, c) => { try { return X.value(c); } catch (_) { return NaN; } }, mine = Object.keys(raw).filter((c) => isF(raw[c])), taken = new Set();
  const follows = (c, R) => tests.every(([A, B]) => near(get(B, c), get(A, R))), end0 = q.xl[q.xl.length - 1].cell;
  const done = q.xl.map((x) => { const l = mine.filter((c) => !taken.has(c) && follows(c, x.cell)).sort(byPlace), c = l.includes(x.cell) ? x.cell : l[0]; if (c) taken.add(c); return c; });
  // the other steps: in the usual cell when the data was pasted, else under everything that is in the sheet
  const full = new Set([...Object.keys(raw), ...done.filter(Boolean)]), first = Object.values(map).sort(byPlace)[0], C = home || !first ? 1 : col(first);
  let r = Math.max(0, ...[...full].map(row));
  const steps = q.xl.map((x, i) => {
    let cell = done[i];
    if (!cell && home && !taken.has(x.cell) && (raw[x.cell] === undefined || isF(raw[x.cell]))) cell = x.cell;
    if (!cell) { do cell = at(C, ++r); while (home && q.xl.some((y) => y.cell === cell)); }
    taken.add(cell); stepAt[x.cell] = cell;
    return { cell, f: done[i] ? String(raw[cell]) : write(x.f), mine: !!done[i] };
  });
  if (r > LAST) return null;
  // last check: typed into this sheet, the steps must give the right answer
  const T = new SheetModel({ ...raw, ...Object.fromEntries(steps.map((s) => [s.cell, s.f]))}), end = steps[steps.length - 1].cell;
  if (!near(get(T, end), get(tests[0][0], end0))) return null;
  const data = home ? homes : Object.fromEntries(Object.keys(map).map((c) => [map[c], String(raw[map[c]])]));
  // does cell c give the right answer when these cells are changed, also with other numbers in the question?
  const holds = (set, c) => tests.every(([A, B]) => near(get(new SheetModel({ ...B.raw, ...set }), c), get(A, end0)));
  return { data, steps, home, holds, found: true, short: q.sheet[2] ? write(q.sheet[2]) : '', one: write(q.sheet[2] || oneCell(q)), n: done.filter(Boolean).length, ref: Object.fromEntries(q.xl.map((x) => [x.cell, { cell: stepAt[x.cell], f: write(x.f) }])), whole: Object.keys(used).every((c) => map[c]), missing: Object.keys(used).filter((c) => !map[c] && q.xl.some((x) => (x.f.match(REF) || []).flatMap(cellsOf).includes(c))).map((c) => used[c]) };
}
