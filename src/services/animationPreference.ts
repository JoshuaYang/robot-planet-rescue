import { ref } from "vue";

const key = "robot-rescue:animations";
function readPreference() {
  try {
    return localStorage.getItem(key) !== "false";
  } catch {
    return true;
  }
}

export const animationsEnabled = ref(readPreference());
function applyPreference() {
  if (typeof document !== "undefined")
    document.documentElement.dataset.animations = animationsEnabled.value
      ? "on"
      : "off";
}
applyPreference();

export function toggleAnimations() {
  animationsEnabled.value = !animationsEnabled.value;
  applyPreference();
  try {
    localStorage.setItem(key, String(animationsEnabled.value));
  } catch {
    // Some file:// viewers only allow a preference for the current session.
  }
}
