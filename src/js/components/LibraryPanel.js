import { ref, computed, watch } from "../vendor/vue.js";
import { progress, has, toggle } from "../store.js";

export default {
  props: { theorems: Array, config: Object, current: Object },
  emits: ["open"],
  setup(props) {
    const search = ref(""), filter = ref("all"), limit = ref(props.config.librarySize);
    const recent = computed(() => {
      const byTitle = new Map(props.theorems.map(t => [t.title, t]));
      return progress.drawn.map(x => byTitle.get(x)).filter(Boolean).slice(0, props.config.recentSize);
    });
    const tabs = computed(() => [
      { id: "all", label: "All", items: props.theorems },
      { id: "saved", label: "To study", items: props.theorems.filter(t => has("saved", t)) },
      { id: "learned", label: "Learned", items: props.theorems.filter(t => has("learned", t)) },
      { id: "recent", label: "Recent", items: recent.value },
    ]);
    const matches = computed(() => {
      const q = search.value.trim().toLowerCase();
      return tabs.value.find(x => x.id === filter.value).items
        .filter(t => [t.name, t.title, t.field, t.summary].join(" ").toLowerCase().includes(q));
    });
    const shown = computed(() => matches.value.slice(0, limit.value));
    const left = computed(() => matches.value.length - shown.value.length);
    const collapse = () => { limit.value = props.config.librarySize; };
    watch([search, filter, () => props.theorems], collapse);
    return { search, filter, limit, tabs, matches, shown, left, collapse, has, toggle };
  },
  template: `
    <details id="library">
      <summary><h2>Library</h2> <span class="muted">{{ matches.length }} theorems</span></summary>
      <input id="search" type="search" v-model="search" placeholder="Search theorems" aria-label="Search theorems">
      <div id="tabs" role="group" aria-label="Show">
        <button v-for="x in tabs" :key="x.id" :data-tab="x.id" :aria-pressed="filter === x.id" @click="filter = x.id">{{ x.label }} <small>{{ x.items.length }}</small></button>
      </div>
      <ul id="list">
        <li v-for="t in shown" :key="t.title">
          <button class="name" :aria-current="t === current ? 'true' : null" @click="$emit('open', t)">{{ t.name }} <small>{{ t.field }}</small></button>
          <button class="mark" :aria-pressed="has('learned', t)" :aria-label="'Learned: ' + t.name" title="Learned" @click="toggle('learned', t)">✓</button>
        </li>
      </ul>
      <p v-if="!matches.length" class="muted">No matching theorems.</p>
      <div class="more">
        <button id="more" v-if="left" class="link" @click="limit += config.librarySize">Show more ({{ left }} left)</button>
        <button id="less" v-if="limit > config.librarySize" class="link" @click="collapse">Show less</button>
      </div>
    </details>`,
};
