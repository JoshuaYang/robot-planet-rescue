<script setup lang="ts">
import VoiceLights from "./VoiceLights.vue";
import { animationsEnabled } from "../services/animationPreference";
import { onMounted, onBeforeUnmount, ref, watch } from "vue";
import { playEffect } from "../services/audio";
import { assetUrl } from "../resources/catalog";

const props = defineProps<{ paused: boolean; story?: boolean }>();
const pilot = ref<HTMLImageElement>();
const surface = ref<HTMLCanvasElement>();
const antenna = ref<HTMLCanvasElement>();
const eyes = ref<HTMLCanvasElement>();
const idle = ref(false);
const ready = ref(false);
let timer = 0;
let frame = 1;
let remaining = 375;
let deadline = 0;
let sheet: HTMLImageElement | undefined;
let loading = false;
// Native coordinates on the 1254 px master. Keep the smile's tilted baseline.
const smile = new Path2D(
  "M382 649 C378 559 494 548 510 627 M645 604 C641 520 745 506 765 585",
);
let blinkTimer = 0;
function scheduleBlink(mode: "idle" | "double" | "look" = "idle") {
  window.clearTimeout(blinkTimer);
  if (!idle.value) return;
  const ctx = eyes.value?.getContext("2d");
  if (!ctx) return;
  ctx.clearRect(0, 0, 460, 180);
  if (!animationsEnabled.value || props.paused || document.hidden) return;

  const looking = mode === "look";
  const frames = looking ? [0.3, 0.7, 1, 0.7, 0.3] : [0.53, 0, 0.22, 0.75, 1];
  if (mode === "double" || (mode === "idle" && Math.random() < 0.16))
    frames.push(1, 1, ...frames);
  function blink() {
    if (!ctx || !frames.length) return scheduleBlink();
    const open = frames.shift()!;
    ctx.clearRect(0, 0, 460, 180);
    if (looking || open < 1) {
      ctx.save();
      ctx.translate(-340, -500);
      ctx.lineCap = "round";
      ctx.lineWidth = 42;
      ctx.strokeStyle = "#102438";
      ctx.stroke(smile);
      ctx.lineWidth = 32;
      ctx.strokeStyle = "#30f5ff";
      if (looking) {
        ctx.translate(-18 * open, 10 * open);
        ctx.stroke(smile);
      } else {
        ctx.beginPath();
        ctx.moveTo(382, 649);
        ctx.bezierCurveTo(378, 642 - 83 * open, 494, 634 - 86 * open, 510, 627);
        ctx.moveTo(645, 604);
        ctx.bezierCurveTo(641, 598 - 78 * open, 745, 591 - 85 * open, 765, 585);
        ctx.stroke();
      }
      ctx.restore();
    }
    blinkTimer = window.setTimeout(blink, looking && open === 1 ? 780 : 50);
  }
  if (mode === "idle")
    blinkTimer = window.setTimeout(blink, 3000 + Math.random() * 3000);
  else blink();
}

const action = ref<"jump" | "look" | "glow">();
let jumpTimer = 0;
let lookTimer = 0;
let cooldown = 0;
function clearIdle() {
  window.clearTimeout(jumpTimer);
  window.clearTimeout(lookTimer);
}
function scheduleIdle() {
  clearIdle();
  if (props.story) return;
  if (
    !idle.value ||
    !animationsEnabled.value ||
    props.paused ||
    document.hidden
  )
    return;
  lookTimer = window.setTimeout(
    () => {
      if (
        !action.value &&
        !ready.value &&
        deadline - performance.now() > 1300
      ) {
        action.value = "look";
        scheduleBlink("look");
      }
    },
    14000 + Math.random() * 6000,
  );
  jumpTimer = window.setTimeout(
    () => {
      if (!action.value) action.value = "jump";
      scheduleIdle();
    },
    30000 + Math.random() * 20000,
  );
}
function greet() {
  const now = performance.now();
  if (
    props.story ||
    props.paused ||
    document.hidden ||
    now < cooldown ||
    action.value
  )
    return;
  cooldown = now + 1300;
  if (!idle.value || !animationsEnabled.value) {
    playEffect("unlock", 1.2);
    return;
  }
  const choice = Math.floor(Math.random() * (ready.value ? 2 : 3));
  if (choice === 0) {
    scheduleBlink("double");
  } else if (choice === 1) {
    action.value = "glow";
    playEffect("unlock", 1.2);
  } else {
    window.clearTimeout(timer);
    timer = 0;
    advance();
  }
}
watch(animationsEnabled, syncMotion);
function syncMotion() {
  if (!animationsEnabled.value) {
    action.value = undefined;
    idle.value = false;
    if (sheet) {
      sheet = undefined;
      // Reset existing backing stores without creating contexts on static visits.
      for (const canvas of [surface.value, antenna.value, eyes.value])
        if (canvas) canvas.setAttribute("width", String(canvas.width));
    }
  } else if (!sheet && !loading && !props.paused && !document.hidden) {
    void loadMotion();
  }
  scheduleIdle();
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
  if (!animationsEnabled.value) {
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
onMounted(() => {
  if (!props.story) {
    window.addEventListener("pointerdown", scheduleIdle, true);
    window.addEventListener("keydown", scheduleIdle, true);
  }
  document.addEventListener("visibilitychange", syncMotion);
  syncMotion();
});

async function loadMotion() {
  const still = pilot.value;
  if (!still) return;
  loading = true;
  const image = new Image();
  try {
    // Give the visible pilot priority over the offscreen animation sheet.
    await still.decode();
    if (
      !surface.value ||
      !animationsEnabled.value ||
      props.paused ||
      document.hidden
    )
      return;
    image.fetchPriority = "low";
    image.src = assetUrl("course-cover/v2/wave-frames.webp");
    await image.decode();
  } catch {
    return;
  } finally {
    loading = false;
  }
  if (!surface.value || !animationsEnabled.value) return;
  surface.value.getContext("2d")?.drawImage(still, 0, 0);
  // Split only across the straight shaft, with a small overlap at its base.
  const tip = antenna.value?.getContext("2d");
  if (tip) {
    tip.drawImage(still, 380, 0, 200, 207, 0, 0, 200, 207);
    idle.value = true;
  }
  sheet = image;
  syncMotion();
}
onBeforeUnmount(() => {
  stop();
  clearIdle();
  window.removeEventListener("pointerdown", scheduleIdle, true);
  window.removeEventListener("keydown", scheduleIdle, true);
  document.removeEventListener("visibilitychange", syncMotion);
});
</script>
<template>
  <div
    class="pilot-rig"
    :class="{ 'pilot-idle': idle }"
    :data-action="action"
    :role="story ? undefined : 'button'"
    :tabindex="story ? undefined : 0"
    :aria-label="story ? undefined : '和小布打招呼'"
    @click.stop="greet"
    @keydown.enter.prevent="greet"
    @keydown.space.prevent
    @keyup.space.prevent="greet"
    @animationend.self="action = undefined"
  >
    <img
      ref="pilot"
      class="rescue-bobo"
      fetchpriority="high"
      :class="{ pose: story }"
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
    <VoiceLights v-if="story" pose="wave" />
  </div>
</template>
