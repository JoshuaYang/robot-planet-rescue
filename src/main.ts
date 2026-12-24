import { createApp } from "vue";
import { createPinia } from "pinia";
import App from "./App.vue";
import { prepareOffline } from "./services/offline";
import "./styles/theme.css";

createApp(App).use(createPinia()).mount("#app");
void prepareOffline().catch((error: unknown) =>
  console.warn("Offline setup failed:", error),
);
