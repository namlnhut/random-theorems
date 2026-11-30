import { has, toggle } from "../store.js";

export default {
  props: { theorem: Object },
  emits: ["copy"],
  setup: () => ({ has, toggle }),
  template: `
    <article id="card" aria-live="polite">
      <Transition name="fade" mode="out-in">
        <div v-if="theorem" :key="theorem.title">
          <span class="muted">{{ theorem.field }}</span>
          <h2>{{ theorem.name }}</h2>
          <p>{{ theorem.summary }}</p>
          <div class="actions">
            <a class="button" :href="theorem.url" target="_blank" rel="noopener">Read on Wikipedia ↗</a>
            <button id="toggle-saved" :aria-pressed="has('saved', theorem)" @click="toggle('saved', theorem)">{{ has('saved', theorem) ? '✓ ' : '' }}To study</button>
            <button id="toggle-learned" :aria-pressed="has('learned', theorem)" @click="toggle('learned', theorem)">{{ has('learned', theorem) ? '✓ ' : '' }}Learned</button>
            <button class="link" @click="$emit('copy', theorem)">Copy link</button>
          </div>
        </div>
        <p v-else class="muted">Press Draw to begin.</p>
      </Transition>
    </article>`,
};
