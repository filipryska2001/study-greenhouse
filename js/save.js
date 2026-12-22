// The one place that writes the student's work to this browser (localStorage).
let warn = () => {}, warned = false, stopped = false;
const unsaved = new Map(); // what the browser refused to keep, so that "Save backup" can still put it in the file

// the newest text of a key, also when the browser could not save it
export function savedText(k) {
  if (unsaved.has(k)) return unsaved.get(k);
  try { return localStorage.getItem(k); } catch (_) { return null; }
}
// The saved object under this key. {} when there is nothing, or when it is damaged.
export function loadObj(k) {
  try { const v = JSON.parse(savedText(k)); return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; } catch (_) { return {}; }
}
// true when it is saved. The first time it does not work, the student is told (once per visit).
export function saveObj(k, v) {
  if (stopped) return true;
  const text = JSON.stringify(v);
  try { localStorage.setItem(k, text); unsaved.delete(k); return true; } catch (_) { /* storage full or blocked */ }
  unsaved.set(k, text);
  if (!warned) { warned = true; warn(); }
  return false;
}
export const onSaveProblem = (f) => { warn = f; };
// After "Load backup" or "Reset" the page reloads. Until then nothing may be saved: it would write the old work over the new.
export const stopSaving = (on = true) => { stopped = on; };
