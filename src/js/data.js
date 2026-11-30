// Loads data/config.json and one theorem file per category listed there.
async function getJSON(path) {
  const url = new URL("../data/" + path, import.meta.url);
  const response = await fetch(url, { cache: "no-cache" });
  if (!response.ok) throw new Error(`${path}: HTTP ${response.status}`);
  return response.json().catch(() => { throw new Error(`${path} is not valid JSON.`); });
}

export async function loadData() {
  const config = await getJSON("config.json");
  const lists = await Promise.all(config.categories.map(c => getJSON(`theorems/${c.id}.json`)));
  const theorems = lists.flatMap((list, i) => list.map(t => ({
    ...t,
    name: t.name || t.title,
    field: config.categories[i].name,
    url: config.wikiBase + encodeURIComponent(t.title.replaceAll(" ", "_")),
  })));
  return { config, theorems };
}
