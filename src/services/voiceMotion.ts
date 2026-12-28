import { ref, watch } from "vue";
import { animationsEnabled } from "./animationPreference";
import levels from "./voice-levels.json";

// Read the media clock, so stalls and resumes cannot drift from the voice.
export const voiceLevel = ref(0);
let active: HTMLAudioElement | undefined;
let timer: number | undefined;

function sync() {
  window.clearInterval(timer);
  voiceLevel.value = 0;
  const clip = active;
  if (!clip || !animationsEnabled.value) return;
  const envelope = levels[clip.dataset.voice as keyof typeof levels];
  if (!envelope) return;
  function sample() {
    if (!clip || clip.paused || clip.ended || document.hidden) {
      voiceLevel.value = 0;
      return;
    }
    const frame = Math.floor(clip.currentTime * 20);
    voiceLevel.value = parseInt(envelope[frame] ?? "0", 16) / 15;
  }
  sample();
  timer = window.setInterval(sample, 50);
}
watch(animationsEnabled, sync);
export function setSpeaking(clip?: HTMLAudioElement) {
  active = clip;
  sync();
}
