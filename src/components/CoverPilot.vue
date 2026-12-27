<script setup lang="ts">
import { onMounted, onBeforeUnmount, ref, watch } from "vue";
import { assetUrl } from "../resources/catalog";

const props = defineProps<{ paused: boolean }>();
const pilot = ref<HTMLImageElement>();
const surface = ref<HTMLCanvasElement>();
const antenna = ref<HTMLCanvasElement>();
const eyes = ref<HTMLCanvasElement>();
const idle = ref(false);
const ready = ref(false);
const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
let timer = 0;
let frame = 1;
let remaining = 375;
let deadline = 0;
let sheet: HTMLImageElement | undefined;
// Native coordinates on the 1254 px master. Keep the smile's tilted baseline.
const smile = new Path2D(
  "M382 649 C378 559 494 548 510 627 M645 604 C641 520 745 506 765 585",
);
let blinkTimer = 0;
function scheduleBlink() {
  window.clearTimeout(blinkTimer);
  const ctx = eyes.value?.getContext("2d");
  if (!ctx) return;
  ctx.clearRect(0, 0, 460, 180);
  if (!idle.value || motion.matches || props.paused || document.hidden) return;

  const frames = [0.53, 0, 0.22, 0.75, 1];
  if (Math.random() < 0.16) frames.push(1, 1, ...frames);
  function blink() {
    if (!ctx || !frames.length) return scheduleBlink();
    const open = frames.shift()!;
    ctx.clearRect(0, 0, 460, 180);
    if (open < 1) {
      ctx.save();
      ctx.translate(-340, -500);
      ctx.lineCap = "round";
      ctx.lineWidth = 42;
      ctx.strokeStyle = "#102438";
      ctx.stroke(smile);
      ctx.lineWidth = 32;
      ctx.strokeStyle = "#30f5ff";
      ctx.beginPath();
      ctx.moveTo(382, 649);
      ctx.bezierCurveTo(378, 642 - 83 * open, 494, 634 - 86 * open, 510, 627);
      ctx.moveTo(645, 604);
      ctx.bezierCurveTo(641, 598 - 78 * open, 745, 591 - 85 * open, 765, 585);
      ctx.stroke();
      ctx.restore();
    }
    blinkTimer = window.setTimeout(blink, 50);
  }
  blinkTimer = window.setTimeout(blink, 3000 + Math.random() * 3000);
}
function syncMotion() {
  sync();
  scheduleBlink();
}
function stop() {
  window.clearTimeout(timer);
  window.clearTimeout(blinkTimer);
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
watch(() => props.paused, syncMotion);
onMounted(async () => {
  if (motion.matches) return;
  motion.addEventListener("change", syncMotion);
  document.addEventListener("visibilitychange", syncMotion);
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
  // Split only across the straight shaft, with a small overlap at its base.
  const tip = antenna.value?.getContext("2d");
  if (tip) {
    tip.drawImage(pilot.value, 380, 0, 200, 207, 0, 0, 200, 207);
    idle.value = true;
  }
  sheet = image;
  syncMotion();
});
onBeforeUnmount(() => {
  stop();
  motion.removeEventListener("change", syncMotion);
  document.removeEventListener("visibilitychange", syncMotion);
});
</script>
<template>
  <div class="pilot-rig" :class="{ 'pilot-idle': idle }">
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
    <canvas
      ref="antenna"
      class="pilot-antenna"
      width="200"
      height="207"
      aria-hidden="true"
    ></canvas>
    <canvas
      ref="eyes"
      class="pilot-eyes"
      width="460"
      height="180"
      aria-hidden="true"
    ></canvas>
  </div>
</template>
