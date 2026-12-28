<script setup lang="ts">
import { voiceLevel } from "../services/voiceMotion";
defineProps<{ src: string; alt: string }>();
</script>
<template>
  <img
    class="voice-portrait"
    :src="src"
    :alt="alt"
    :style="{ '--voice': voiceLevel }"
  />
</template>
<style scoped>
:where(html[data-animations="on"]) .voice-portrait {
  transform-origin: 50% 78%;
  rotate: calc(var(--voice) * -2.2deg);
  translate: 0 calc(var(--voice) * -2%);
  filter: brightness(calc(1 + var(--voice) * 0.09));
  transition:
    rotate 210ms ease-out,
    translate 170ms ease-out,
    filter 120ms ease-out;
}
</style>
