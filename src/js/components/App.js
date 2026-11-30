import { ref, computed, onMounted, onUnmounted } from "../vendor/vue.js";
import { progress, prefs, has, recordDraw, resetProgress } from "../store.js";
import CategoryBar from "./CategoryBar.js";
import TheoremCard from "./TheoremCard.js";
import LibraryPanel from "./LibraryPanel.js";

export default {
  components: { CategoryBar, TheoremCard, LibraryPanel },
  props: { config: Object, theorems: Array },
  setup(props) {
    const current = ref(null), message = ref(""), cardBox = ref(null);
    const params = new URLSearchParams(location.search);
    const base = location.href.split(/[?#]/)[0];
    if (!props.config.categories.some(c => c.name === prefs.category)) prefs.category = "";

    const scope = computed(() => props.theorems.filter(t => !prefs.category || t.field === prefs.category));
    const learned = computed(() => scope.value.filter(t => has("learned", t)).length);

    let timer;
    function notify(text) {
      message.value = text;
      clearTimeout(timer);
      timer = setTimeout(() => { message.value = ""; }, 3000);
    }
    // Prefer theorems not drawn yet; once the category is exhausted, start again.
    function draw() {
      const pool = scope.value.filter(t => !(prefs.skipLearned && has("learned", t)));
      const fresh = pool.filter(t => !has("drawn", t));
      let options = fresh.length ? fresh : pool;
      if (options.length > 1) options = options.filter(t => t !== current.value);
      const t = options[Math.floor(Math.random() * options.length)];
      if (!t) { notify("Nothing left to draw in this category."); return null; }
      recordDraw(t);
      current.value = t;
      return t;
    }
    function surprise() {
      const t = draw();
      if (t) window.open(t.url, "_blank", "noopener");
    }
    function open(t) {
      current.value = t;
      cardBox.value.scrollIntoView({ block: "center" });
    }
    async function copy(url) {
      try { await navigator.clipboard.writeText(url); notify("Link copied."); }
      catch { prompt("Copy this link:", url); }
    }
    const copyTheorem = t => copy(base + "?t=" + encodeURIComponent(t.title));
    const copyRandom = () => copy(base + "?go=1");
    function reset() {
      if (confirm("Clear your draws, study list and learned theorems?")) resetProgress();
    }
    function onKey(e) {
      if (e.key.toLowerCase() !== "d" || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.target.closest?.("input:not([type=checkbox]), select, textarea")) return;
      draw();
    }
    onMounted(() => {
      addEventListener("keydown", onKey);
      const linked = props.theorems.find(t => t.title === params.get("t"));
      if (linked) current.value = linked;
      else if (params.get("go") === "1") { const t = draw(); if (t) location.replace(t.url); }
    });
    onUnmounted(() => removeEventListener("keydown", onKey));

    return { current, message, cardBox, prefs, progress, scope, learned, draw, surprise, open, copyTheorem, copyRandom, reset };
  },
  template: `
    <header><h1>{{ config.name }}</h1><p class="muted">{{ config.tagline }}</p></header>
    <main>
      <CategoryBar v-model="prefs.category" :categories="config.categories" :theorems="theorems" />
      <div class="row">
        <span id="total" class="muted">{{ learned }} of {{ scope.length }} learned</span>
        <label><input type="checkbox" id="unlearned" v-model="prefs.skipLearned"> Skip learned</label>
      </div>
      <progress :value="learned" :max="scope.length || 1" aria-label="Learned in this category"></progress>
      <div ref="cardBox"><TheoremCard :theorem="current" @copy="copyTheorem" /></div>
      <div class="actions">
        <button id="draw" class="primary" @click="draw">Draw <kbd>D</kbd></button>
        <button id="jump" @click="surprise">Surprise me on Wikipedia</button>
      </div>
      <LibraryPanel :theorems="scope" :config="config" :current="current" @open="open" />
    </main>
    <footer class="muted">
      <button class="link" @click="copyRandom">Copy random theorem link</button>
      <button class="link" id="reset" @click="reset">Reset progress</button>
      <p>Progress stays in this browser. Articles are on English Wikipedia.</p>
    </footer>
    <div class="toast" role="status"><Transition name="fade"><span v-if="message">{{ message }}</span></Transition></div>`,
};
