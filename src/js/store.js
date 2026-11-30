// Study progress and preferences, kept in this browser. Progress is keyed by theorem title.
import { reactive, watch } from "./vendor/vue.js";

function persisted(key, defaults) {
  const data = reactive(structuredClone(defaults));
  try {
    const stored = JSON.parse(localStorage.getItem(key)) || {};
    for (const k in defaults) {
      if (typeof stored[k] === typeof defaults[k] && Array.isArray(stored[k]) === Array.isArray(defaults[k])) data[k] = stored[k];
    }
  } catch {}
  // Synchronous, so progress is saved before a redirect leaves the page.
  watch(data, () => { try { localStorage.setItem(key, JSON.stringify(data)); } catch {} }, { deep: true, flush: "sync" });
  return data;
}

export const progress = persisted("theorem-draw", { drawn: [], saved: [], learned: [] });
export const prefs = persisted("theorem-draw-prefs", { category: "", skipLearned: false });

export const has = (list, t) => progress[list].includes(t.title);
export function toggle(list, t) {
  const on = !has(list, t);
  progress[list] = on ? [...progress[list], t.title] : progress[list].filter(x => x !== t.title);
  if (on && list === "learned") progress.saved = progress.saved.filter(x => x !== t.title);
}
export function recordDraw(t) {
  progress.drawn = [t.title, ...progress.drawn.filter(x => x !== t.title)];
}
export function resetProgress() {
  for (const k in progress) progress[k] = [];
}
