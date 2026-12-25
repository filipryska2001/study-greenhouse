// A small SPSS Statistics for practice: a data table, COMPUTE, EXECUTE, DESCRIPTIVES, FREQUENCIES, LIST, FORMATS and a few more.
// As in the real program, a COMPUTE waits until EXECUTE (or a table) needs it, and every command ends with a period.
class SErr extends Error { constructor(msg, tip = '') { super(msg); this.tip = tip; } }
const tooLong = () => new SErr('Error: this line is too long for the practice version', 'Split it into smaller steps.'); // thousands of brackets or signs
const avg = (v) => v.reduce((a, b) => a + b, 0) / v.length;
const vari = (v) => { const m = avg(v); return v.length < 2 ? null : v.reduce((a, b) => a + (b - m) ** 2, 0) / (v.length - 1); };
const med = (v) => { const s = [...v].sort((a, b) => a - b), n = s.length; return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; };
const ok = (v) => v.filter((x) => x !== null);
const root = (f) => (a) => (a[0] === null ? null : f(a[0]));
const step = (f) => (a) => { const m = a.length > 1 ? a[1] : 1; return a[0] === null || !m ? null : +(f(a[0] / m) * m).toPrecision(14); }; // RND(x, 0.01): the second part is the step
const F = {
  SQRT: root((x) => (x < 0 ? null : Math.sqrt(x))), ABS: root(Math.abs), RND: step((x) => Math.sign(x) * Math.round(Math.abs(x) + 1e-12)), TRUNC: step((x) => Math.trunc(x + Math.sign(x) * 1e-9)), EXP: root(Math.exp), LN: root((x) => (x > 0 ? Math.log(x) : null)), LG10: root((x) => (x > 0 ? Math.log10(x) : null)),
  MOD: (a) => (a.includes(null) || a.length < 2 ? null : a[0] % a[1]),
  SUM: (a) => (ok(a).length ? ok(a).reduce((x, y) => x + y, 0) : null), MEAN: (a) => (ok(a).length ? avg(ok(a)) : null), MIN: (a) => (ok(a).length ? Math.min(...ok(a)) : null), MAX: (a) => (ok(a).length ? Math.max(...ok(a)) : null), MEDIAN: (a) => (ok(a).length ? med(ok(a)) : null),
  VARIANCE: (a) => (ok(a).length > 1 ? vari(ok(a)) : null), SD: (a) => (ok(a).length > 1 ? Math.sqrt(vari(ok(a))) : null), NVALID: (a) => ok(a).length, CFVAR: (a) => (ok(a).length > 1 ? Math.sqrt(vari(ok(a))) / avg(ok(a)) : null),
};
const MOST = { SQRT: 1, ABS: 1, EXP: 1, LN: 1, LG10: 1, RND: 2, TRUNC: 2, MOD: 2 }; // so many things may stand in the brackets
export const FUNCTIONS = [['MEAN( )', 'the mean of several variables'], ['SUM( )', 'adds them up'], ['SQRT( )', 'square root'], ['SD( )', 'standard deviation'], ['VARIANCE( )', 'variance'], ['NVALID( )', 'how many numbers there are'], ['MIN( )', 'the lowest'], ['MAX( )', 'the highest'], ['ABS( )', 'without the minus sign'], ['RND( )', 'round to a whole number, or RND(x, 0.01) to 2 decimals']];
const HABIT = { AVERAGE: 'MEAN', STDEV: 'SD', 'STDEV.S': 'SD', STDDEV: 'SD', VAR: 'VARIANCE', 'VAR.S': 'VARIANCE', COUNT: 'NVALID', LENGTH: 'NVALID', ROUND: 'RND', POWER: 'x**2', SUMSQ: 'x1**2 + x2**2', CEILING: 'RND', ROUNDUP: 'RND' };
const NAME = /^[A-Za-z@#$][\w.@#$]*$/, RESERVED = /^(ALL|AND|BY|EQ|GE|GT|LE|LT|NE|NOT|OR|TO|WITH)$/i;
export const nameError = (n) => (!NAME.test(n) || /\.$/.test(n) ? 'A name starts with a letter. It has no spaces and no signs like - or %. You can use _ instead of a space.' : RESERVED.test(n) ? 'SPSS uses this word itself. Take another name.' : n.length > 64 ? 'A name has at most 64 letters.' : '');
const CMDS = ['COMPUTE', 'EXECUTE', 'DESCRIPTIVES', 'FREQUENCIES', 'LIST', 'FORMATS', 'DELETE', 'VARIABLE', 'RENAME'];
// real commands that need the answers of all people
const REAL = { RELIABILITY: 1, REGRESSION: 1, FACTOR: 1, CORRELATIONS: 1, 'T-TEST': 1, ONEWAY: 1, CROSSTABS: 1, EXAMINE: 1, MEANS: 1, GLM: 1, UNIANOVA: 1, GRAPH: 1, GET: 1, SAVE: 1, RECODE: 1, IF: 1, AGGREGATE: 1, DATASET: 1, DATA: 1, BEGIN: 1, END: 1, SET: 1, SELECT: 1, SORT: 1, FILTER: 1, SPLIT: 1, WEIGHT: 1, DO: 1, COUNT: 1, NUMERIC: 1, STRING: 1, NEW: 1 };
const cmdOf = (w) => { const u = w.toUpperCase(); return CMDS.find((c) => c === u || (u.length >= 3 && u !== 'DATA' && c.startsWith(u))) || (Object.hasOwn(REAL, u) ? u : ''); };

export class Spss {
  constructor(s = {}) {
    this.vars = (Array.isArray(s.vars) ? s.vars : []).filter((v) => v && !nameError(String(v.name))).map((v) => ({ name: String(v.name), dec: Math.min(8, Math.max(0, +v.dec || 0)), label: String(v.label || '') }));
    this.rows = (Array.isArray(s.rows) ? s.rows : []).filter(Array.isArray).map((r) => this.vars.map((_, i) => (typeof r[i] === 'number' && isFinite(r[i]) ? r[i] : null))); this.wait = [];
    this.parts = new Map(); // the values of the smaller calculations inside a COMPUTE, by the name of the new variable (only with one row of data)
  }
  state() { this.flush(); return { vars: this.vars, rows: this.rows }; }
  at(n) { return this.vars.findIndex((v) => v.name.toLowerCase() === String(n).toLowerCase()); }
  // vars = [[name, value, value, ...]]
  load(vars) {
    this.flush(); const n = Math.max(this.rows.length, ...vars.map((v) => v.length - 1)); while (this.rows.length < n) this.rows.push(this.vars.map(() => null));
    for (const [name, ...vals] of vars) { const dec = Math.max(...vals.map((x) => (String(x).split('.')[1] || '').length)), i = this.add(name, dec); this.vars[i].dec = dec; this.rows.forEach((r, k) => { r[i] = k < vals.length ? +vals[k] : null; }); }
  }
  add(name, dec = 2) { const i = this.at(name); if (i >= 0) return i; this.vars.push({ name, dec, label: '' }); this.rows.forEach((r) => r.push(null)); return this.vars.length - 1; }
  flush() { this.wait.splice(0).forEach((w) => { this.rows.forEach((r) => { let v = null; try { v = w.f(r); } catch (e) { if (!(e instanceof RangeError)) throw e; this.long = true; } r[w.i] = v === null || !isFinite(v) ? null : v; }); this.parts.set(w.name, w.f.bag.splice(0)); }); }
  // ---- an expression → a function of one row ----
  expr(src) {
    const M = [...src.matchAll(/\d+\.?\d*(?:[eE][-+]?\d+)?|\.\d+|[A-Za-z@#$][\w.@#$]*|\*\*|[-+*/(),]|\S/g)], t = M.map((m) => m[0]), bag = []; let i = 0;
    const keep = (a, f) => { const s = src.slice(M[a].index, M[i - 1].index + t[i - 1].length).replace(/\s+/g, ' '); return (r) => { const v = f(r); if (r === this.rows[0] && v !== null && isFinite(v)) bag.push({ s, v }); return v; }; };
    const undef = (n) => new SErr(`>Error # 4285.  Text: ${n}\n>Incorrect variable name: either the name is more than 64 characters, or it is\n>not defined by a previous command.\n>Execution of this command stops.`, this.vars.length ? `SPSS does not know "${n}". Look at the names on top of the columns in the Data View.` : 'There are no variables yet. Press "Paste the data" first.');
    const v1 = (n) => { const k = this.at(n); if (k < 0) throw undef(n); return k; };
    const atom = () => {
      const a0 = i, x = t[i++];
      if (x === undefined) throw new SErr('>Error # 4381\n>The expression ends unexpectedly.\n>Execution of this command stops.', 'Something is missing at the end. Count the brackets: every ( needs a ).');
      if (x === '(') { const f = sum(); if (t[i++] !== ')') throw new SErr('>Error.\n>A parenthesis is missing in this expression.\n>Execution of this command stops.', t[i - 1] === ',' ? 'Write decimals with a point: 0.8, not 0,8.' : 'Count the brackets: every ( needs a ).'); return f; }
      if (x === '-') { const f = pow(); return (r) => { const v = f(r); return v === null ? null : -v; }; }
      if (x === '+') return pow();
      if (/^[\d.]/.test(x)) { const v = parseFloat(x); return () => v; }
      if (!/^[A-Za-z@#$]/.test(x)) throw new SErr(`>Error.  Text: ${x}\n>The expression has a sign that SPSS does not expect here.\n>Execution of this command stops.`, x === '^' ? 'For "to the power of", SPSS wants ** (two stars), for example x**2.' : x === '=' ? 'Use only one = sign, after the name of the new variable.' : /[−×÷²√]/.test(x) ? 'Use the signs of your keyboard: - * / **2 SQRT( ).' : 'Look at this place. Is a name or a number missing?');
      if (t[i] === '(') {
        const base = x.toUpperCase().replace(/\.\d+$/, ''), nm = Object.hasOwn(F, x.toUpperCase()) ? x.toUpperCase() : base;
        if (!Object.hasOwn(F, nm)) { const h = Object.hasOwn(HABIT, x.toUpperCase()) ? HABIT[x.toUpperCase()] : ''; throw new SErr(`>Error.  Text: ${x}\n>SPSS does not know this function.\n>Execution of this command stops.`, this.at(x) >= 0 ? `${x} is a variable. For times, write a * before the bracket.` : h ? `In SPSS you write ${/\*/.test(h) ? h : `${h}( )`}.` : 'Look at the function list in Transform > Compute Variable.'); }
        i++; const args = [];
        while (t[i] !== ')') {
          if (t[i] === undefined) throw new SErr('>Error # 4381\n>The expression ends unexpectedly.\n>Execution of this command stops.', 'The bracket of the function is not closed. Put a ) at the end.');
          if (/^to$/i.test(t[i + 1] || '')) { const a = v1(t[i]), b = v1(t[i + 2] || ''); if (b < a) throw new SErr(`>Error # 4285.  Text: ${t[i]} TO ${t[i + 2]}\n>The variables stand in the wrong order.\n>Execution of this command stops.`, 'TO goes from left to right in the Data View.'); for (let k = a; k <= b; k++) args.push((r) => r[k]); i += 3; } else args.push(sum());
          if (t[i] === ',') i++; else if (t[i] !== ')') throw new SErr(`>Error.  Text: ${t[i] ?? ''}\n>A comma or a bracket is missing in the function.\n>Execution of this command stops.`, 'Put a comma between the variables, or use TO: MEAN(q1 TO q3).');
        }
        i++; if (!args.length) throw new SErr(`>Error.  Text: ${x}\n>The function has too few arguments.\n>Execution of this command stops.`, 'Put a variable into the brackets.');
        if (args.length > (MOST[nm] || 1e4) || (['RND', 'TRUNC'].includes(nm) && /^\(\d+,\d+\)$/.test(t.slice(a0 + 1, i).join('')))) throw new SErr(`>Error.  Text: ${x}\n>The function has too many arguments.\n>Execution of this command stops.`, 'Write decimals with a point: 0.51, not 0,51.');
        return keep(a0, (r) => F[nm](args.map((f) => f(r))));
      }
      const k = v1(x); return (r) => r[k];
    };
    const two = (g) => (a, b) => (r) => { const x = a(r), y = b(r); return x === null || y === null ? null : g(x, y); };
    const O = { '+': two((x, y) => x + y), '-': two((x, y) => x - y), '*': two((x, y) => x * y), '/': two((x, y) => (y === 0 ? null : x / y)), '**': two((x, y) => x ** y) };
    const bin = (next, ops) => () => { const a0 = i; let f = next(); while (ops.includes(t[i])) { const o = t[i++]; f = keep(a0, O[o](f, next())); } return f; };
    const pow = bin(atom, ['**']), mul = bin(pow, ['*', '/']), sum = bin(mul, ['+', '-']);
    const f = sum();
    if (i < t.length) throw new SErr(`>Error.  Text: ${t[i]}\n>The expression has something that SPSS does not expect here.\n>Execution of this command stops.`, t[i] === ',' ? 'Write decimals with a point: 0.8, not 0,8.' : t[i] === '^' ? 'For "to the power of", SPSS wants ** (two stars), for example x**2.' : t[i] === ')' ? 'There is one ) too many.' : t[i] === '=' ? 'Use only one = sign, after the name of the new variable.' : t[i] === '%' ? 'SPSS does not read 50%. Write 0.5 or 50 / 100.' : t[i] === ';' ? 'A command ends with a period (.), not with ;' : /[<>&|~]/.test(t[i]) ? 'You do not need a comparison here. Write only the calculation.' : 'A sign is missing here. For times, always write *.');
    f.bag = bag; return f;
  }
  list(src) {
    const w = src.replace(/,/g, ' ').trim().split(/\s+/).filter(Boolean), out = [];
    for (let i = 0; i < w.length; i++) {
      if (/^all$/i.test(w[i])) { out.push(...this.vars.keys()); continue; }
      const k = this.at(w[i]); if (k < 0) throw new SErr(`>Error # 701.  Text: ${w[i]}\n>An undefined variable name, or a scratch or system variable was specified in a\n>variable list which accepts only standard variables.\n>Execution of this command stops.`, `SPSS does not know "${w[i]}". Look at the names on top of the columns in the Data View.`);
      if (/^to$/i.test(w[i + 1] || '')) { const b = this.at(w[i + 2] || ''); for (let j = k; j <= b; j++) out.push(j); i += 2; } else out.push(k);
    }
    if (!out.length) throw new SErr('>Error.  No variables were named.\n>Execution of this command stops.', 'Write the names of the variables after VARIABLES=.');
    return [...new Set(out)];
  }
  // ---- one command → blocks of output ----
  one(c, out) {
    const w = c.match(/^\S+/)[0], cmd = cmdOf(w), rest = c.slice(w.length).trim();
    if (!cmd) throw new SErr(`>Error # 1.  Command name: ${w}\n>The first word in the line is not recognized as an SPSS Statistics command.\n>Execution of this command stops.`, /^[A-Za-z]\w*\s*=/.test(c) ? `To make a new variable, start with COMPUTE: COMPUTE ${c}.` : 'Check the spelling of the first word. To calculate, start with COMPUTE.');
    if (!CMDS.includes(cmd)) throw new SErr(`${cmd} is a real SPSS command, but it is not part of this practice version.`, ['RELIABILITY', 'REGRESSION', 'FACTOR', 'CORRELATIONS', 'T-TEST', 'ONEWAY'].includes(cmd) ? 'It needs the answers of all people, and this question only gives a few numbers. Use COMPUTE.' : 'You do not need it here. Use COMPUTE.');
    const stats = (d, known, sub) => { // a word SPSS does not know is an error, or the student waits for a number that never comes
      const s = [...rest.matchAll(/\/\s*([A-Za-z]+)/g)].map((m) => m[1].toUpperCase()).find((x) => !sub.some((k) => x.length > 2 && k.startsWith(x))); if (s) throw new SErr(`>Error.  Text: ${s}\n>${cmd} does not have this subcommand.\n>Execution of this command stops.`, 'Write it like this: /STATISTICS=MEAN STDDEV.');
      const m = /\/\s*STAT\w*\s*=?\s*([^/]+)/i.exec(rest); if (!m) return d; const l = m[1].toUpperCase().trim().split(/[\s,]+/), bad = l.find((x) => !['ALL', 'DEFAULT', 'NONE', ...known].some((k) => k === x || (x.length > 2 && k.startsWith(x))));
      if (bad) throw new SErr(`>Error.  Text: ${bad}\n>${cmd} does not know this statistic.\n>Execution of this command stops.`, bad === 'MEDIAN' ? 'DESCRIPTIVES has no median. Use FREQUENCIES.' : `Use ${known.join(', ')}.`); return l; }, wants = (s, k) => s.some((x) => x === 'ALL' || (x.length >= 3 && k.startsWith(x)) || x === k);
    const names = () => rest.replace(/\/[\s\S]*$/, '').replace(/^VARIABLES\s*=/i, '').replace(/^VAR\s*=/i, '');
    if (cmd === 'COMPUTE') {
      const gap = /^([A-Za-z]\w*(?:\s+\w+)+)\s*=/.exec(rest), next = /\.\s+([A-Za-z-]+)/.exec(rest); if (gap) throw new SErr(`>Error # 4285.  Text: ${gap[1]}\n>Incorrect variable name.\n>Execution of this command stops.`, `A name has no spaces. Write ${gap[1].replace(/\s+/g, '_')}.`);
      if (next && cmdOf(next[1])) throw new SErr(`>Error.  Text: ${next[1]}\n>The command is not finished before the next one starts.\n>Execution of this command stops.`, 'Start every command on a new line.');
      const m = /^([^\s=]+)\s*=([\s\S]*)$/.exec(rest); if (!m) throw new SErr('>Error # 4381\n>The COMPUTE command needs a target variable, an equals sign and an expression.\n>Execution of this command stops.', 'Write it like this: COMPUTE ave = total / 3.');
      const bad = nameError(m[1]); if (bad) throw new SErr(`>Error # 4285.  Text: ${m[1]}\n>Incorrect variable name.\n>Execution of this command stops.`, bad);
      if (!this.rows.length) throw new SErr('>Error # 105\n>This command is not valid before a working file has been defined.\n>Execution of this command stops.', 'There is no data yet. Press "Paste the data" first.');
      const f = this.expr(m[2].trim()); this.wait.push({ i: this.add(m[1]), f, name: m[1] }); this.new = m[1];
      if (this.rows.length > 1 && /\b(SD|MEAN|SUM|VARIANCE|MEDIAN|MIN|MAX)\s*\(\s*[\w.]+\s*\)/i.test(m[2])) out.push({ tip: 'This function works across the columns of one row. For the numbers of one column, use Analyze > Descriptive Statistics > Descriptives.' });
      return;
    }
    if (cmd === 'EXECUTE') return this.flush();
    if (cmd === 'VARIABLE') { const m = /^LABELS?\s+(\S+)\s+["'](.*)["']$/i.exec(rest); if (m) { this.vars[this.list(m[1])[0]].label = m[2]; return; } throw new SErr(`>Error # 1.  Command name: ${w} ${rest.split(/\s/)[0]}\n>This command is not part of this practice version.`); }
    if (cmd === 'FORMATS') { const m = /^([\s\S]+?)\(\s*F\s*(\d+)(?:\.(\d+))?\s*\)$/i.exec(rest); if (!m) throw new SErr('>Error.  The FORMATS command is not complete.\n>Execution of this command stops.', 'Write it like this: FORMATS ave (F8.3). Then you see 3 decimals.'); this.list(m[1]).forEach((i) => { this.vars[i].dec = Math.min(8, +m[3] || 0); }); return; }
    if (cmd === 'RENAME') { const m = /^VARIABLES\s*\(?\s*(\S+)\s*=\s*([^\s)]+)\s*\)?$/i.exec(rest); if (!m) throw new SErr('>Error.  The RENAME VARIABLES command is not complete.', 'Write it like this: RENAME VARIABLES (old = new).'); const i = this.list(m[1])[0], bad = nameError(m[2]) || (this.at(m[2]) >= 0 ? 'There is already a variable with this name.' : ''); if (bad) throw new SErr('>Error.  This name cannot be used.', bad); this.vars[i].name = m[2]; return; }
    if (cmd === 'DELETE') { this.flush(); this.list(rest.replace(/^VARIABLES/i, '')).sort((a, b) => b - a).forEach((i) => { this.vars.splice(i, 1); this.rows.forEach((r) => r.splice(i, 1)); }); return; }
    this.flush();
    if (cmd === 'LIST') { const l = names().trim() ? this.list(names()) : [...this.vars.keys()]; out.push({ t: 'List', cols: l.map((i) => this.vars[i].name), rows: this.rows.map((r) => ['', ...l.map((i) => ({ v: r[i], d: this.vars[i].dec }))]) }); return; }
    const l = this.list(names()), col = (i) => ok(this.rows.map((r) => r[i]));
    if (cmd === 'DESCRIPTIVES') {
      const s = stats(['MEAN', 'STDDEV', 'MIN', 'MAX'], ['MEAN', 'STDDEV', 'VARIANCE', 'MINIMUM', 'MAXIMUM', 'SUM'], ['STATISTICS', 'SAVE', 'MISSING', 'SORT']), C = [['MINIMUM', 'Minimum', (v, d) => ({ v: Math.min(...v), d })], ['MAXIMUM', 'Maximum', (v, d) => ({ v: Math.max(...v), d })], ['SUM', 'Sum', (v, d) => ({ v: v.reduce((a, b) => a + b, 0), d })], ['MEAN', 'Mean', (v, d) => ({ v: avg(v), d: Math.min(5, d + 2) })], ['STDDEV', 'Std. Deviation', (v, d) => ({ v: v.length > 1 ? Math.sqrt(vari(v)) : null, d: Math.min(5, d + 3) })], ['VARIANCE', 'Variance', (v) => ({ v: vari(v), d: 3 })]].filter((c) => wants(s, c[0]) || (s.includes('DEFAULT') && !['SUM', 'VARIANCE'].includes(c[0])));
      out.push({ t: 'Descriptive Statistics', cols: ['N', ...C.map((c) => c[1])], rows: [...l.map((i) => { const v = col(i), d = this.vars[i].dec; return [this.vars[i].label || this.vars[i].name, { v: v.length, d: 0 }, ...C.map((c) => (v.length ? c[2](v, d) : { v: null, d: 0 }))]; }), ['Valid N (listwise)', { v: this.rows.filter((r) => l.every((i) => r[i] !== null)).length, d: 0 }, ...C.map(() => null)]] });
      if (/\/\s*SAVE\b/i.test(rest)) l.forEach((i) => { const v = col(i), m = avg(v), sd = v.length > 1 ? Math.sqrt(vari(v)) : 0, k = this.add(`Z${this.vars[i].name}`, 5); this.rows.forEach((r) => { r[k] = r[i] === null || !sd ? null : (r[i] - m) / sd; }); });
      else if (this.rows.length === 1) out.push({ tip: 'There is only one row of data, so a mean or a standard deviation over the rows says nothing here. To calculate with the variables of one row, use COMPUTE.' });
      return;
    }
    const s = stats([], ['MEAN', 'MEDIAN', 'STDDEV', 'VARIANCE', 'MINIMUM', 'MAXIMUM'], ['STATISTICS', 'FORMAT', 'ORDER', 'MISSING', 'BARCHART', 'PIECHART', 'HISTOGRAM', 'NTILES', 'PERCENTILES']); // FREQUENCIES
    if (s.length && !s.includes('NONE')) out.push({ t: 'Statistics', cols: l.map((i) => this.vars[i].name), rows: [['N', ...l.map((i) => ({ v: col(i).length, d: 0 }))], ...[['MEAN', 'Mean', avg, 2], ['MEDIAN', 'Median', med, 2], ['STDDEV', 'Std. Deviation', (v) => (v.length > 1 ? Math.sqrt(vari(v)) : null), 3], ['VARIANCE', 'Variance', vari, 3], ['MINIMUM', 'Minimum', (v) => Math.min(...v), 0], ['MAXIMUM', 'Maximum', (v) => Math.max(...v), 0]].filter((c) => wants(s, c[0])).map((c) => [c[1], ...l.map((i) => ({ v: col(i).length ? c[2](col(i)) : null, d: Math.min(5, this.vars[i].dec + c[3]) }))])] });
    l.forEach((i) => { const v = col(i), u = [...new Set(v)].sort((a, b) => a - b); let cum = 0; out.push({ t: this.vars[i].name, cols: ['Frequency', 'Percent', 'Valid Percent', 'Cumulative Percent'], rows: [...u.map((x) => { const n = v.filter((y) => y === x).length, p = (100 * n) / v.length; cum += p; return [x.toFixed(this.vars[i].dec), { v: n, d: 0 }, { v: p, d: 1 }, { v: p, d: 1 }, { v: cum, d: 1 }]; }), ['Total', { v: v.length, d: 0 }, { v: 100, d: 1 }, { v: 100, d: 1 }, null]] }); });
  }
  // runs syntax. → blocks: { log } the command, { t, cols, rows } a table, { err }, { tip }
  run(src) {
    const cmds = [], out = []; let cur = '';
    for (const line of src.replace(/\/\*.*?\*\//g, '').split('\n')) {
      const s = line.trimEnd(), first = (/^\s*([A-Za-z][\w-]*)/.exec(s) || [])[1];
      if (cur.trim() && !cur.trim().startsWith('*') && first && !/^\s/.test(s) && cmdOf(first)) { cmds.push({ c: cur, open: true }); cur = ''; }
      cur += (cur ? '\n' : '') + s;
      if (/\.$/.test(s) || !s) { if (cur.trim()) cmds.push({ c: cur.trim().replace(/\.$/, '') }); cur = ''; }
    }
    if (cur.trim()) cmds.push({ c: cur.trim(), last: true });
    this.new = ''; this.long = false;
    for (const x of cmds) {
      const c = x.c.trim(); if (!c) continue;
      if (/^(\*|COMMENT\b)/i.test(c)) { if (/\n\s*(COMPUTE|EXECUTE|DESCRIPTIVES|FREQUENCIES)\b/i.test(c)) { out.push({ log: c }); out.push({ tip: 'A comment also ends with a period (.). Without it, SPSS reads the next line as a part of the comment.' }); } continue; }
      out.push({ log: `${c}${x.open || x.last ? '' : '.'}` });
      try { if (x.open) throw new SErr('>Error.  The command is not finished.', 'Every SPSS command ends with a period (.). Put one at the end of this line.'); this.one(c, out); if (this.wait.length === 0 && cmdOf(c.match(/^\S+/)[0]) === 'EXECUTE') this.ran = true; if (this.long) { this.long = false; throw tooLong(); } } catch (e) { if (e instanceof RangeError) e = tooLong(); if (!(e instanceof SErr)) throw e; out.push({ err: e.message, tip: e.tip }); }
    }
    return out;
  }
}
