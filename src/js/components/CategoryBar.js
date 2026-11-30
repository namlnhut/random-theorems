import { computed } from "../vendor/vue.js";

export default {
  props: { modelValue: String, categories: Array, theorems: Array },
  emits: ["update:modelValue"],
  setup(props) {
    const items = computed(() => [
      { value: "", label: "All", count: props.theorems.length },
      ...props.categories.map(c => ({ value: c.name, label: c.name, count: props.theorems.filter(t => t.field === c.name).length })),
    ]);
    return { items };
  },
  template: `
    <div id="categories" role="group" aria-label="Category">
      <button v-for="c in items" :key="c.value" :aria-pressed="modelValue === c.value" @click="$emit('update:modelValue', c.value)">{{ c.label }} <small>{{ c.count }}</small></button>
    </div>`,
};
