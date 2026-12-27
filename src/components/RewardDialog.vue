<script setup lang="ts">
import { playEffect } from "../services/audio";
import { computed, onBeforeUnmount, onMounted, ref } from "vue";
import type { GemId } from "../domain/model";
import type { TeachingLevel } from "../levels/catalog";
import RewardFrame from "./RewardFrame.vue";
import TeacherEntry from "./TeacherEntry.vue";
import GemProgress from "./GemProgress.vue";
import UiIcon from "./UiIcon.vue";
import { assetUrl, rewardGemPath } from "../resources/catalog";

const props = defineProps<{
  level: TeachingLevel;
  gems: readonly GemId[];
  classroomMap?: boolean;
}>();
defineEmits<{ back: []; retry: []; advance: []; teacher: [] }>();
const prizeSrc = computed(() =>
  assetUrl(rewardGemPath(props.level.reward.gem)),
);
const medalSrc = computed(() =>
  assetUrl(`badges/badges/${props.level.reward.badge}.png`),
);
const title = "任务完成！";
const dialog = ref<HTMLDialogElement>();
const colors: Record<GemId, string> = {
  command: "蓝色",
  sequence: "绿色",
  loop: "黄色",
  condition: "紫色",
  debug: "橙色",
};
const motion = matchMedia("(prefers-reduced-motion: reduce)");
const playing = ref(!motion.matches);
const skipped = ref(false);
const primary = ref<HTMLButtonElement>();
function finishMotion() {
  playing.value = false;
  if (dialog.value?.querySelector(".skip:focus")) primary.value?.focus();
}
function stopMotion() {
  skipped.value = true;
  finishMotion();
}
function syncMotion() {
  if (motion.matches) stopMotion();
}
onBeforeUnmount(() => motion.removeEventListener("change", syncMotion));
onMounted(() => {
  motion.addEventListener("change", syncMotion);
  dialog.value?.showModal();
  playEffect("reward");
});
</script>

<template>
  <dialog
    ref="dialog"
    class="award"
    :class="{ playing, skipped }"
    aria-labelledby="reward-title"
    @cancel.prevent="$emit('retry')"
  >
    <section class="panel">
      <RewardFrame />
      <h2 id="reward-title">
        <span aria-hidden="true">{{ title }}</span><span>{{ title }}</span>
      </h2>
      <img
        class="cheer"
        :src="assetUrl('celebration/v2/cheer.webp')"
        alt="欢呼的小布"
      />
      <span
        class="prize-slot"
        :class="{ 'loop-prize': level.reward.gem === 'loop' }"
        :style="{ '--art': 'url(' + prizeSrc + ')' }"
      >
        <img class="prize" :src="prizeSrc" alt="本关能量宝石" />
      </span>
      <span class="medal-slot" :style="{ '--art': 'url(' + medalSrc + ')' }">
        <img class="medal" :src="medalSrc" :alt="level.badgeName" />
      </span>
      <strong class="gem-name">{{ colors[level.reward.gem] }}能量宝石</strong>
      <strong class="badge-name">{{ level.badgeName }}</strong>
      <GemProgress :gems="gems" />
      <p class="recap" @animationend.self="finishMotion">{{ level.recap }}</p>
      <button v-if="playing" type="button" class="skip" @click="stopMotion">
        <UiIcon name="step" />跳过动画
      </button>
      <div class="choices">
        <button type="button" @click="$emit('back')">
          <UiIcon name="levels" />{{
            classroomMap ? "返回任务地图" : "返回选关"
          }}
        </button>
        <button type="button" @click="$emit('retry')">
          <UiIcon name="reset" />重新挑战
        </button>
        <button
          ref="primary"
          type="button"
          autofocus
          class="primary"
          @click="$emit('advance')"
        >
          <UiIcon name="next" />
          {{
            classroomMap
              ? "继续救援"
              : level.id !== "workshop"
                ? "继续下一关"
                : "完成本次救援"
          }}
        </button>
      </div>
    </section>
    <TeacherEntry @open="$emit('teacher')" />
  </dialog>
</template>
<style scoped>
.award {
  width: min(100vw, 177.77778svh);
  aspect-ratio: 16/9;
  max-width: none;
  max-height: none;
  border: 0;
  padding: 0;
  background: transparent;
  color: #052c69;
  overflow: visible;
  font-family: var(--display-font);
  container-type: inline-size;
}
.award::backdrop {
  background: #001638ba;
}
.panel {
  position: absolute;
  left: 18.5%;
  top: 8.5%;
  width: 63%;
  height: 85.3333%;
  isolation: isolate;
}
.panel::before {
  content: "";
  position: absolute;
  inset: 3% 1.5%;
  border-radius: 3cqw;
  background: radial-gradient(
    ellipse at 50% 33%,
    white 15%,
    #e5faff 49%,
    #96deff
  );
  box-shadow:
    inset 0 0 3cqw #0094edaa,
    0 0.9cqw 2cqw #001040aa;
}
.panel > * {
  position: absolute;
}
.award-frame {
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}
h2 {
  inset: 6.7% 0 auto;
  margin: 0;
  text-align: center;
  font: 1000 6.05cqw/1.08 var(--display-font);
  letter-spacing: 0.025em;
  filter: drop-shadow(0 0.42cqw #8e2900)
    drop-shadow(0 0.25cqw 0.25cqw #ffb31c88);
}
h2 span {
  display: block;
  padding-left: 0.49em;
}
h2 span:first-child {
  position: absolute;
  inset: 0;
  color: #8f3200;
  -webkit-text-stroke: 0.68cqw #8f3200;
}
h2 span:last-child {
  position: relative;
  background: linear-gradient(#fff 6%, #fffba9 30%, #ffdf24 56%, #ffae00 95%);
  background-clip: text;
  color: transparent;
  -webkit-text-stroke: 0.08cqw #ffdf47;
}
.panel img {
  object-fit: contain;
  aspect-ratio: 1;
  pointer-events: none;
}
.cheer {
  width: 22.4%;
  top: 21.25%;
  left: 11.9%;
}
.prize,
.medal {
  display: block;
  width: 100%;
}
.prize-slot,
.medal-slot {
  aspect-ratio: 1;
  pointer-events: none;
}
.prize-slot {
  width: 22.4%;
  top: 19.6%;
  left: 38.8%;
  filter: drop-shadow(0 0.3cqw 0.35cqw #ffd921);
}
.loop-prize {
  width: 17.45%;
  top: 22.85%;
  left: 41.275%;
}
.medal-slot {
  width: 21%;
  left: 66%;
  top: 23.2%;
}
.panel strong,
.panel .map-gems {
  display: flex;
  align-items: center;
  justify-content: center;
  white-space: nowrap;
  background: linear-gradient(#027aca, #004385 55%, #003575);
  border: 0.18cqw solid #64d5ff;
  border-radius: 4cqw;
  box-shadow:
    inset 0 0.12cqw 0.25cqw #77dfff,
    0 0.18cqw 0.25cqw #00519955;
  color: white;
  text-shadow: 0 0.11cqw 0.16cqw #002056;
}
.panel strong {
  top: 50.5%;
  height: 6.7%;
  font-size: 1.62cqw;
  font-weight: 900;
}
.gem-name {
  left: 38.7%;
  width: 22.6%;
}
.badge-name {
  left: 66%;
  width: 21%;
}
.panel .map-gems {
  top: 58.6%;
  left: 15%;
  width: 70%;
  height: 10.4%;
  margin: 0;
  padding: 0;
  gap: 0.48cqw;
  color: #ffdf35;
  font-size: 2.15cqw;
}
.map-gems :deep(img) {
  width: 4.25cqw;
  height: 4.25cqw;
  object-fit: contain;
}
.map-gems :deep(.missing) {
  filter: grayscale(1) brightness(0.86);
  opacity: 1;
}
.recap {
  inset: 71% 2.8% auto;
  margin: 0;
  height: 9.5%;
  display: grid;
  place-items: center;
  text-align: center;
  font-size: 1.93cqw;
  font-weight: 900;
  line-height: 1.1;
  border: 0.15cqw solid #69caff;
  border-radius: 1.9cqw;
  background: linear-gradient(#e0f9ff, #ade9ff 60%, #d5f4ff);
  box-shadow: inset 0 0 0 0.15cqw white;
}
.choices {
  inset: 83.6% 7.2% auto 4.3%;
  height: 9.6%;
  display: grid;
  grid-template-columns: 32.3% 28% 32.3%;
  column-gap: 1.3%;
}
.award .panel button {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.36em;
  white-space: nowrap;
  min-height: 44px;
  padding: 0;
  color: white;
  font: 900 1.8cqw/1 var(--display-font);
  border: 0.18cqw solid #b4faff;
  border-radius: 4cqw;
  background: linear-gradient(#1fc5ff, #0078db 40%, #0046a0 80%, #006cca);
  box-shadow:
    var(--button-depth),
    0 0 0 0.1cqw #008aff;
  text-shadow: 0 0.1cqw 0.16cqw #032c73;
  touch-action: manipulation;
}
.award .panel .primary {
  position: relative;
  left: 15%;
  font-size: 2.2cqw;
  color: #672400;
  text-shadow: 0 0.12cqw #fff989;
  background: linear-gradient(#fffda0, #ffdf25 40%, #ffb000 82%, #ffdb28);
  border-color: #fffc98;
  box-shadow:
    var(--button-depth),
    0 0 0 0.15cqw #ff9200,
    0 0 1cqw #ffd83f;
}
.award .panel button:hover {
  filter: brightness(1.09);
}
.award .panel button:active {
  transform: translateY(0.12cqw);
}
.award .panel button:focus-visible {
  outline: 0.28cqw solid #003b87;
  outline-offset: 0.3cqw;
}
.award .panel .skip {
  right: 5%;
  top: 7%;
  width: 15%;
  height: 7%;
  font-size: 1.22cqw;
}
.playing h2,
.playing .cheer,
.playing .prize-slot,
.playing .gem-name,
.playing .badge-name,
.playing .medal-slot,
.playing .recap {
  animation: reward-pop 0.42s cubic-bezier(0.22, 1.55, 0.46, 1) both;
}
.playing .cheer {
  animation-delay: 0.15s;
}
.playing .gem-name,
.playing .prize-slot {
  animation-delay: 0.35s;
}
.playing .badge-name,
.playing .medal-slot {
  animation-delay: 0.57s;
}
.playing .recap {
  animation-delay: 0.83s;
}
@keyframes reward-pop {
  from {
    opacity: 0;
    transform: translateY(0.7cqw) scale(0.78);
  }
  to {
    opacity: 1;
    transform: none;
  }
}
@media (prefers-reduced-motion: no-preference) {
  .award:not(.skipped):not(.playing) .prize-slot {
    animation: prize-hover 4s ease-in-out infinite;
  }
  /* Mask the reflection with the actual reward, including the mine's full-size gem. */
  .award:not(.skipped) :is(.prize-slot, .medal-slot)::after {
    content: "";
    position: absolute;
    inset: 0;
    mask: var(--art) center / contain no-repeat;
    background: linear-gradient(
        115deg,
        transparent 39%,
        #ffffff36 45%,
        #ffffffac 49%,
        transparent 51%,
        #ffffff70 53%,
        transparent 59%
      )
      100% 0 / 300% 100% no-repeat;
    animation: reward-glint 8s 0.73s ease-in-out infinite both;
  }
  .award:not(.skipped) .medal-slot::after {
    animation-delay: 1.38s;
  }
  .playing .cheer {
    animation:
      reward-pop 0.42s 0.15s ease-out both,
      cheer-jump 0.69s 0.52s ease-in-out;
  }
  @keyframes cheer-jump {
    12% {
      translate: 0 1%;
      animation-timing-function: ease-out;
    }
    43% {
      translate: 0 -9%;
      rotate: -5deg;
      animation-timing-function: ease-in;
    }
    73% {
      translate: 0 1%;
      rotate: 2deg;
    }
    87% {
      translate: 0 -1.5%;
    }
  }
  @keyframes prize-hover {
    50% {
      translate: 0 -3.5%;
    }
  }
  @keyframes reward-glint {
    from {
      background-position: 100% 0;
    }
    10%,
    100% {
      background-position: 0 0;
    }
  }
}
</style>
