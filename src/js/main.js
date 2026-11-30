import { createApp } from "./vendor/vue.js";
import { loadData } from "./data.js";
import App from "./components/App.js";

try {
  const data = await loadData();
  document.title = data.config.name;
  createApp(App, data).mount("#app");
} catch (error) {
  document.getElementById("app").textContent = "Could not load the theorems. " + error.message;
  throw error;
}
