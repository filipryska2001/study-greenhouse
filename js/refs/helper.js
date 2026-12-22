// Finds the data cells of an exercise by their label, for the model solution sheets in refs/l<n>.js.
// helper object given to every reference sheet: find data cells by their label
export function helper(ex) {
  const d = {}; const raw = {};
  ex.data.forEach((row, i) => row.forEach((v, c) => { if (v !== '' && v !== null && v !== undefined) raw['ABCDEFGH'[c] + (i + 1)] = String(v); }));
  d.raw = raw; d.rows = ex.data.length;
  // address of the first number to the right of the label in column A that matches re (a RegExp or text)
  d.at = (re, col) => { const rx = re instanceof RegExp ? re : new RegExp(String(re).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    for (let i = 0; i < ex.data.length; i++) { const lab = String(ex.data[i][0] ?? ''); if (rx.test(lab)) { if (col) return col + (i + 1); for (let c = 1; c < ex.data[i].length; c++) if (ex.data[i][c] !== '' && ex.data[i][c] != null) return 'ABCDEFGH'[c] + (i + 1); } }
    throw new Error('label not found: ' + re); };
  d.has = (re) => { try { d.at(re); return true; } catch (_) { return false; } };
  d.label = (ref) => String(ex.data[+ref.slice(1) - 1]?.[0] ?? '');
  return d;
}

// other good ways to build the same sheet (a column of discount factors instead of NPV). In the library they stand
// between the mistakes: { alt: { E3: '=...', D4: '=...' }, names, lib }. The cells are laid over the model solution, so
// every step gets its own name and its own typical mistakes.
export function layouts(ref) {
  const alts = (ref.lib || []).filter((e) => e && e.alt); ref.lib = (ref.lib || []).filter((e) => !(e && e.alt));
  ref.alts = alts.map((e) => { const cells = { ...e.alt }; Object.keys(ref.cells).forEach((c) => { if (cells[c] === undefined) cells[c] = ref.cells[c]; }); return { ...ref, cells, names: { ...ref.names, ...e.names }, answers: e.answers || ref.answers, lib: [...(e.lib || []), ...ref.lib], alts: undefined }; });
  return ref;
}
