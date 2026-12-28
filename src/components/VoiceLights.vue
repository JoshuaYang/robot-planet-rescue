<script setup lang="ts">
import { voiceLevel } from "../services/voiceMotion";
const anchors = {
  wave: [38.1, 9.2, 49.2, 76.1],
  surprise: [52.1, 9, 54.4, 78],
  think: [47.1, 15.2, 57.6, 80.5],
  approval: [36, 8.5, 49.1, 74.4],
  cheer: [47.6, 10.8, 58.3, 70.8],
} as const;
const props = defineProps<{ pose: keyof typeof anchors }>();
</script>
<template>
  <span aria-hidden="true" class="voice-lights">
    <i
      v-for="i in [0, 2]"
      :key="i"
      :style="{
        left: anchors[props.pose][i] + '%',
        top: anchors[props.pose][i + 1] + '%',
        opacity: voiceLevel * (i ? 0.78 : 0.95),
      }"
    />
  </span>
</template>
<style scoped>
.voice-lights {
  position: absolute;
  inset: 0;
  pointer-events: none;
}
.voice-lights i {
  position: absolute;
  width: 22%;
  aspect-ratio: 1;
  transform: translate(-50%, -50%);
  background: radial-gradient(
    circle,
    #fff 2%,
    #8fffffca 13%,
    #21eaff77 27%,
    #3cdfff24 48%,
    transparent 69%
  );
  transition: opacity 115ms ease-out;
}
.voice-lights i + i {
  width: 24%;
  transition-duration: 175ms;
}
:where(html[data-animations="off"]) .voice-lights {
  display: none;
}
</style>
