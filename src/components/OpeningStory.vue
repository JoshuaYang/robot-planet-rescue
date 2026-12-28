<script setup lang="ts">
import VoicePortrait from "./VoicePortrait.vue";
import VoiceLights from "./VoiceLights.vue";
import { playEffect, trackVoice } from "../services/audio";
import { onMounted, onBeforeUnmount, ref, watch } from "vue";
import greeting from "../audio/story/act-1.mp3";
import fault from "../audio/story/act-2.mp3";
import invitation from "../audio/story/act-3.mp3";
import rescue from "../audio/story/act-4.mp3";
import TeacherEntry from "./TeacherEntry.vue";
import CoverPilot from "./CoverPilot.vue";
import { levelOrder, levels } from "../levels/catalog";
import UiIcon from "./UiIcon.vue";
import { assets, assetUrl } from "../resources/catalog";

const props = defineProps<{ suspended: boolean; soundEnabled: boolean }>();
defineEmits<{ teacher: []; back: []; done: [] }>();
const slide = defineModel<number>({ default: 0 });
const voices = [greeting, fault, invitation, rescue];
const hidden = ref(document.hidden);
function syncVisibility() {
  hidden.value = document.hidden;
}
onMounted(() => document.addEventListener("visibilitychange", syncVisibility));
onBeforeUnmount(() =>
  document.removeEventListener("visibilitychange", syncVisibility),
);

watch(
  slide,
  (index, _, cleanup) => {
    const source = voices[index];
    if (!source) return;
    const voice = trackVoice(new Audio(source));
    voice.dataset.voice = "act-" + (index + 1);
    const stopWatching = watch(
      () => props.soundEnabled && !props.suspended && !hidden.value,
      (audible) => {
        if (!audible) voice.pause();
        else if (!voice.ended) void voice.play().catch(() => {});
      },
      { immediate: true },
    );
    cleanup(() => {
      stopWatching();
      voice.pause();
    });
  },
  { immediate: true },
);

watch(slide, (index) => {
  if (index === 1) playEffect("fault");
});
const lines = [
  "大家好！我是小布，来自机器人星球。很高兴认识你们！",
  "不好啦！飞船出了故障，五颗能量宝石散落在不同地方。\n飞船飞不起来了！",
  "我需要正确的指令才能行动。你们愿意当我的小小程序员吗？",
  "太棒了！我们一起找回五颗能量宝石，帮飞船恢复能量吧！",
];
const poses = (["surprise", "think", "approval"] as const).map((name) => {
  const path = `story/v2/${name}.webp`;
  const { anchor, width, height } = assets.get(path)!;
  const [x = width / 2, y = height] = anchor ?? [];
  return {
    name,
    src: assetUrl(path),
    style: {
      width: `${width / 15}%`,
      transform: `translate(${(-100 * x) / width}%,${(-100 * y) / height}%)`,
    },
  };
});
const faces = ["happy", "surprised", "thinking", "confident"].map((name) =>
  assetUrl(`story/v2/face-${name}.webp`),
);
</script>

<template>
  <main class="viewport">
    <div class="story-stage" :data-slide="slide">
      <img
        class="cover-sky"
        :src="assetUrl('course-cover/v2/background.webp')"
        alt=""
      />
      <header class="course-top">
        <button type="button" class="course-button" @click="$emit('back')">
          <UiIcon name="back" />返回封面
        </button>
        <button type="button" class="course-button" @click="$emit('done')">
          跳过故事<UiIcon name="next" />
        </button>
      </header>

      <img
        class="pad"
        :src="assetUrl('spaceship/launch-platform.png')"
        alt=""
      />
      <div class="feet"></div>

      <CoverPilot
        v-if="slide === 0"
        story
        :paused="suspended"
        class="story-wave"
      />
      <div
        v-for="(pose, i) in poses"
        v-show="slide === i + 1"
        :key="pose.src"
        class="actor"
        :style="pose.style"
      >
        <img class="pose sheet-pose" :src="pose.src" alt="小布" />
        <img v-if="i === 0" class="alarm-tip" :src="pose.src" alt="" />
        <svg
          v-if="i === 1"
          class="thought"
          viewBox="0 0 300 367"
          aria-hidden="true"
        >
          <path
            d="M112 198 Q110 178 129 176 Q144 175 148 192 M185 185 Q185 165 201 164 Q217 163 219 180"
            fill="none"
            stroke="#142436"
            stroke-width="16"
            stroke-linecap="round"
          />
          <image
            class="thought-eyes"
            :href="pose.src"
            width="300"
            height="367"
          />
        </svg>
        <VoiceLights v-if="slide === i + 1" :pose="pose.name" />
      </div>
      <div v-if="slide === 2" class="story-gems" aria-hidden="true">
        <img
          v-for="(id, i) in levelOrder"
          :key="id"
          :src="assetUrl(`gems/v2/${levels[id].basic.reward.gem}.png`)"
          alt=""
          :style="{ animationDelay: i * 0.24 + 's' }"
        />
      </div>
      <div class="craft">
        <img
          :src="assetUrl('spaceship/spaceship.png')"
          alt="能量耗尽的救援飞船"
        />
        <svg
          v-if="slide === 1"
          class="fault"
          viewBox="0 0 320 320"
          role="img"
          aria-label="飞船故障"
        >
          <g stroke="#ffab18" stroke-width="4" stroke-linejoin="round">
            <path d="M231 92h16l18-20h15v-9" fill="none" />
            <path
              d="M274 25q6-10 12 0l18 30q4 9-6 9h-36q-10 0-6-9Z"
              fill="#d55309"
            />
          </g>
          <path
            d="M280 34v13m0 8v.5"
            stroke="#fff9a4"
            stroke-width="5"
            stroke-linecap="round"
          />
          <path
            d="M231 92h16l18-20h15v-9"
            stroke="#fff9a4"
            stroke-width="1.6"
            fill="none"
          />
          <path
            class="spark"
            d="M54 127l-7-15-9 3-7-17-9 1m36 4-2-12-10-3m222 44 9-15 9 3 10-13h8m-26 37 10-8 6 3"
            fill="none"
            stroke="white"
            stroke-width="2.6"
          />
        </svg>
      </div>
      <section class="course-dialogue" aria-label="小布的故事">
        <VoicePortrait class="face" :src="faces[slide]!" alt="" />
        <strong>小布</strong>
        <div aria-live="polite">
          <p :key="slide">{{ lines[slide] }}</p>
        </div>
        <div class="story-actions">
          <button
            v-if="slide > 0"
            type="button"
            class="course-button"
            @click="slide--"
          >
            <UiIcon name="back" />返回
          </button>
          <button
            v-if="slide < lines.length - 1"
            type="button"
            class="course-button gold"
            @click="slide++"
          >
            继续<UiIcon name="next" />
          </button>
          <button
            v-else
            type="button"
            class="course-button gold"
            @click="$emit('done')"
          >
            开始<UiIcon name="next" />
          </button>
        </div>
      </section>
      <TeacherEntry @open="$emit('teacher')" />
    </div>
  </main>
</template>
<style scoped>
.story-stage {
  position: relative;
  container-type: inline-size;
  width: min(100%, 177.77778svh);
  aspect-ratio: 16/9;
  --pilot-ground: 75.5%;
  background: #063788;
  font-family: var(--display-font);
  isolation: isolate;
}
.story-stage > * {
  position: absolute;
}
.course-top {
  inset: var(--stage-top) var(--stage-side) auto;
}
.story-stage button:where(.course-button) {
  font: inherit;
  -webkit-tap-highlight-color: transparent;
  font-weight: 900;
  font-size: 1.65cqw;
  min-height: max(44px, 3.75cqw);
  padding: 0 1.5cqw;
  border-radius: 5em;
  border-width: 0.2cqw;
  background: linear-gradient(#1db9ff, #006fd1 42%, #004eae);
  white-space: nowrap;
}
.story-stage button:where(.course-button):active {
  transform: translateY(0.16cqw);
}
.story-stage button:where(.course-button).gold {
  background: linear-gradient(#fff878, #ffdc24 45%, #ffa908);
}
.story-stage button:where(.course-button):hover {
  filter: brightness(1.08);
}
.story-stage :deep(.course-button svg) {
  width: 1.3em;
  height: 1.3em;
}
.pad {
  left: 16%;
  top: calc(var(--pilot-ground) - 6.1%);
  width: 29%;
  height: 14%;
}
.sheet-pose {
  filter: url(#bobo-detail);
}
.actor,
.story-stage .story-wave {
  left: 30.5%;
  top: var(--pilot-ground);
}
.story-stage .story-wave {
  width: 27.85%;
  transform: translate(-46.8%, -95.3%);
  bottom: auto;
  pointer-events: none;
  filter: none;
}
.actor img {
  display: block;
  width: 100%;
}
.actor .alarm-tip,
.thought {
  display: none;
  position: absolute;
  inset: 0;
  width: 100%;
}
.story-gems {
  left: 36%;
  width: 24.6%;
  top: 15.6%;
  display: flex;
  justify-content: space-between;
  pointer-events: none;
}
.story-gems img {
  width: 16%;
  object-fit: contain;
}
.feet,
.craft:before {
  background: radial-gradient(ellipse, #03104fcc, transparent 70%);
  width: 17%;
  height: 4%;
  left: 22%;
  top: calc(var(--pilot-ground) - 1.9%);
}
.craft {
  width: 31%;
  left: 58%;
  top: 26.5%;
}
.craft img {
  width: 100%;
  display: block;
}
.craft:before {
  content: "";
  position: absolute;
  z-index: -1;
  left: 9%;
  top: 87%;
  width: 82%;
  height: 10%;
}
.fault {
  position: absolute;
  inset: 0;
  filter: drop-shadow(0 0 0.45cqw orange);
}
.spark {
  filter: drop-shadow(0 0 3px cyan);
}
.story-stage .course-dialogue {
  inset: auto var(--dialogue-right) var(--dialogue-bottom) var(--stage-side);
  height: var(--dialogue-height);
  padding: 0 1.1cqw;
  gap: 1cqw;
  flex-wrap: nowrap;
  border-radius: 2.2cqw;
  background: linear-gradient(#f1fdff, #c5edff);
  font-size: 1.8cqw;
  color: #082d68;
}
.face {
  flex: 0 0 7.8%;
  width: 7.8%;
  height: 96%;
  object-fit: contain;
  object-position: center;
  margin-right: -0.7cqw;
}
strong {
  white-space: nowrap;
  background: linear-gradient(#c2f6ff, #65d6ff);
  padding: 0.18em 0.55em;
  border-radius: 2em;
}
.course-dialogue div[aria-live] {
  flex: 1;
  border-left: 0.18cqw solid #73ccf3;
  padding-left: 1cqw;
}
.course-dialogue p {
  font-weight: 900;
  line-height: 1.36;
  white-space: pre-line;
}
.story-actions {
  display: flex;
  gap: 0.85cqw;
}
.story-actions button {
  font-size: 1.5cqw;
  min-height: max(44px, 3.55cqw);
  width: max(48px, 9cqw);
  flex: none;
  padding-inline: 0.45cqw;
}
:where(html[data-animations="on"]) .actor,
:where(html[data-animations="on"]) .story-stage .story-wave {
  animation:
    story-hop 0.55s ease-out,
    story-idle 4.5s 0.55s ease-in-out infinite;
  --lift: -0.65cqw;
}
:where(html[data-animations="on"]) [data-slide="1"] .actor {
  --lift: -1.5cqw;
  animation:
    story-hop 0.48s ease-out,
    recoil 0.7s ease-out,
    story-idle 3.6s 0.7s ease-in-out infinite;
}
/* Separate only the straight stem, retaining the exclamation marks. */
:where(html[data-animations="on"]) .actor:has(.alarm-tip) .pose {
  clip-path: polygon(
    0 0,
    43% 0,
    43% 15%,
    61% 15%,
    61% 0,
    100% 0,
    100% 100%,
    0 100%
  );
}
:where(html[data-animations="on"]) .actor .alarm-tip {
  display: block;
  clip-path: inset(0 39% 84.6% 43%);
  transform-origin: 52% 15%;
  animation: rattle 0.65s ease-out;
}
:where(html[data-animations="on"]) [data-slide="2"] .actor {
  animation: ponder 5s ease-in-out infinite;
}
:where(html[data-animations="on"]) .thought {
  display: block;
  animation: glance 5s ease-in-out infinite;
}
:where(html[data-animations="on"]) .thought-eyes {
  clip-path: polygon(35% 46%, 66% 42%, 71% 43%, 75% 48%, 75% 51%, 35% 57%);
  animation: seek 5s ease-in-out infinite;
}
:where(html[data-animations="on"]) .story-gems img {
  animation: recall 5s ease-in-out infinite;
}
:where(html[data-animations="on"]) [data-slide="3"] .actor {
  animation:
    cheer 0.94s ease-in-out,
    story-idle 4s 0.94s ease-in-out infinite;
}
:where(html[data-animations="on"]) [data-slide="3"] .feet {
  animation: shadow-hop 0.94s ease-in-out;
}
@keyframes recoil {
  24% {
    rotate: -6deg;
  }
  56% {
    rotate: 2deg;
  }
  78% {
    rotate: -1deg;
  }
}
@keyframes rattle {
  18% {
    rotate: 9deg;
  }
  38% {
    rotate: -7deg;
  }
  57% {
    rotate: 5deg;
  }
  78% {
    rotate: -2deg;
  }
}
@keyframes glance {
  0%,
  12%,
  65%,
  100% {
    opacity: 0;
  }
  15%,
  61% {
    opacity: 1;
  }
}
@keyframes seek {
  18%,
  53% {
    translate: 2.4% -1.4%;
  }
  12%,
  64% {
    translate: 0;
  }
}
@keyframes recall {
  0%,
  32%,
  100% {
    filter: brightness(0.9);
  }
  16% {
    filter: brightness(1.3) drop-shadow(0 0 0.55cqw #a2ffff);
    translate: 0 -0.45cqw;
  }
}
@keyframes cheer {
  14% {
    translate: 0 0.35cqw;
    animation-timing-function: ease-out;
  }
  44% {
    translate: 0 -3.2cqw;
    rotate: 4deg;
    animation-timing-function: ease-in;
  }
  73% {
    translate: 0 0.22cqw;
    rotate: -1deg;
  }
  86% {
    translate: 0 -0.32cqw;
  }
}
@keyframes shadow-hop {
  44% {
    scale: 0.73;
    opacity: 0.52;
  }
}
@keyframes story-hop {
  36% {
    translate: 0 var(--lift);
  }
  72% {
    translate: 0 0;
  }
  85% {
    translate: 0 -0.12cqw;
  }
}
@keyframes story-idle {
  50% {
    translate: 0 -0.22cqw;
  }
}
@keyframes ponder {
  22%,
  45% {
    rotate: -2deg;
  }
  75% {
    rotate: 0deg;
  }
}
:where(html[data-animations="on"]) .spark {
  animation: spark-fade 2.6s ease-in-out infinite;
}
@keyframes spark-fade {
  25%,
  75% {
    opacity: 0.22;
  }
  50% {
    opacity: 1;
  }
}
:where(html[data-animations="on"]) .fault {
  animation: pulse 1s ease-in-out infinite alternate;
}
@keyframes pulse {
  to {
    opacity: 0.72;
  }
}
:where(html[data-animations="on"]) .course-dialogue p {
  animation: read-in 0.18s ease-out;
}
@keyframes read-in {
  from {
    opacity: 0.55;
    transform: translateY(0.2em);
  }
}
@container (width < 1000px) {
  .story-stage button:where(.course-button) {
    font-size: max(12px, 1.6cqw);
  }
}
</style>
