<script setup lang="ts">
import UiIcon from "./UiIcon.vue";

defineEmits<{ open: [] }>();
</script>

<template>
  <button
    type="button"
    class="teacher-entry"
    aria-label="教师控制"
    @click="$emit('open')"
  >
    <UiIcon name="gear" />
  </button>
</template>

<style scoped>
button.teacher-entry[type="button"] {
  position: absolute;
  right: var(--stage-side);
  bottom: var(--teacher-bottom);
  z-index: 4;
  --size: var(--teacher-size);
  display: grid;
  place-items: center;
  place-self: center;
  flex: none;
  box-sizing: border-box;
  width: var(--size);
  height: var(--size);
  min-height: 0;
  padding: 0;
  margin: 0;
  font-size: var(--size);
  line-height: 1;
  color: white;
  border: 0.035em solid #a0f5ff;
  border-radius: 50%;
  background: linear-gradient(#078cff, #0053bc 48%, #00347f);
  box-shadow:
    inset 0 0.035em 0.065em #fff9,
    inset 0 -0.05em 0.1em #001b6477,
    0 0.045em 0.12em #001a5370;
  cursor: pointer;
  user-select: none;
  touch-action: manipulation;
  transition:
    filter 0.12s,
    transform 0.12s;
}
.teacher-entry .ui-icon {
  width: 0.59em;
  height: 0.59em;
  fill: currentColor;
  fill-rule: evenodd;
  stroke-width: 0.6;
  filter: drop-shadow(0 0.022em 0.018em #002b79);
}
button.teacher-entry[type="button"]:hover {
  filter: brightness(1.12);
}
button.teacher-entry[type="button"]:active {
  transform: scale(0.94);
  filter: brightness(0.94);
}
button.teacher-entry[type="button"]:focus-visible {
  outline: 0.045em solid #ffd54d;
  outline-offset: 0.035em;
}
</style>
