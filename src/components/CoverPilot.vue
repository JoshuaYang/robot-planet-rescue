<script setup lang="ts">
import { onMounted, onBeforeUnmount, ref, watch } from "vue";
import { assetUrl } from "../resources/catalog";

const props = defineProps<{ paused: boolean }>();
const pilot = ref<HTMLImageElement>();
const surface = ref<HTMLCanvasElement>();
const ready = ref(false);
const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
let timer = 0;
let frame = 1;
let remaining = 375;
let deadline = 0;
let sheet: HTMLImageElement | undefined;
function stop() {
  window.clearTimeout(timer);
  sheet = undefined;
}
function advance() {
  const canvas = surface.value;
  if (!canvas || !sheet || props.paused || document.hidden) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const size = 544;
  ctx.clearRect(640, 416, size, size);
  ctx.drawImage(
    sheet,
    (frame % 7) * size,
    Math.floor(frame / 7) * size,
    size,
    size,
    640,
    416,
    size,
    size,
  );
  ready.value = frame !== 44;
  frame = ready.value ? frame + 1 : 1;
  remaining = ready.value ? 1000 / 16 : 8000;
  sync();
}
function sync() {
  if (timer) {
    window.clearTimeout(timer);
    timer = 0;
    remaining = Math.max(0, deadline - performance.now());
  }
  if (motion.matches) {
    ready.value = false;
    frame = 1;
    remaining = 375;
    return;
  }
  if (!sheet || props.paused || document.hidden) return;
  deadline = performance.now() + remaining;
  timer = window.setTimeout(() => {
    timer = 0;
    advance();
  }, remaining);
}
watch(() => props.paused, sync);
onMounted(async () => {
  if (motion.matches) return;
  motion.addEventListener("change", sync);
  document.addEventListener("visibilitychange", sync);
  const image = new Image();
  image.fetchPriority = "low";
  image.src = assetUrl("course-cover/v2/wave-frames.webp");
  try {
    await Promise.all([image.decode(), pilot.value!.decode()]);
  } catch {
    return;
  }
  if (!surface.value || !pilot.value || motion.matches) return;
  surface.value.getContext("2d")?.drawImage(pilot.value, 0, 0);
  sheet = image;
  sync();
});
onBeforeUnmount(() => {
  stop();
  motion.removeEventListener("change", sync);
  document.removeEventListener("visibilitychange", sync);
});
</script>
<template>
  <img
    ref="pilot"
    class="rescue-bobo"
    :style="{ opacity: ready ? 0 : 1 }"
    :src="assetUrl('course-cover/v2/bobo-wave-hd.webp')"
    alt="挥手的小布"
  />
  <canvas
    ref="surface"
    class="cover-wave"
    width="1254"
    height="1254"
    aria-hidden="true"
    :style="{ opacity: ready ? 1 : 0 }"
  ></canvas>
</template>
