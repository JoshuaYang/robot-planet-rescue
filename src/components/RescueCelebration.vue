<script setup lang="ts">
import VoiceLights from "./VoiceLights.vue";
import { animationsEnabled } from "../services/animationPreference";
import { playEffect } from "../services/audio";
import { computed, watch, onMounted, onBeforeUnmount, ref } from "vue";
import { gsap } from "gsap";
import type { GameProgress, LevelId } from "../domain/model";
import type { Flight } from "../domain/flight";
import { levelOrder, levels } from "../levels/catalog";
import { assetUrl } from "../resources/catalog";
import FlightShip from "./FlightShip.vue";
import TeacherEntry from "./TeacherEntry.vue";
import UiIcon from "./UiIcon.vue";
import CelebrationDecor from "./CelebrationDecor.vue";

const props = defineProps<{ progress: GameProgress; flight: Flight }>();
const emit = defineEmits<{ review: []; back: []; map: []; teacher: [] }>();

const review = {
  training: ["指令", "给机器人清楚、准确的命令。"],
  forest: ["顺序", "按照正确的顺序执行指令。"],
  mine: ["循环", "重复的事情，可以用循环完成。"],
  checkpoint: ["判断", "遇到不同的情况，采取不同的行动。"],
  workshop: ["调试", "发现错误，修改程序，再试一次。"],
} as const;
const medals = computed(() =>
  levelOrder.map((id) => {
    const badge = levels[id].basic.reward.badge;
    return {
      id,
      name: review[id][0],
      src: assetUrl(`badges/badges/${badge}.png`),
      earned:
        props.progress.results[id] === "completed" &&
        props.progress.badges.includes(badge),
    };
  }),
);
const selected = ref<LevelId>();
const settled = ref(false);
const stage = ref<HTMLElement>();
let entrance: gsap.core.Timeline | undefined;
function settle() {
  settled.value = true;
  entrance?.progress(1);
}
watch(animationsEnabled, (enabled) => {
  if (!enabled) settle();
});
function toggle(id: LevelId) {
  emit("review");
  playEffect("medal");
  settle();
  selected.value = selected.value === id ? undefined : id;
}
onMounted(() => {
  playEffect("victory");
  if (!animationsEnabled.value) return;
  const find = gsap.utils.selector(stage.value!);
  entrance = gsap
    .timeline({ defaults: { duration: 0.45, ease: "back.out(1.45)" } })
    .from(find("h1"), { scale: 0.7, opacity: 0 }, 0)
    .from(find(".honor"), { yPercent: 28, opacity: 0 }, 0.25)
    .from(
      find(".display-medal"),
      { scale: 0.72, opacity: 0.25, stagger: 0.16 },
      0.54,
    )
    .from(
      find(".flyby"),
      { xPercent: 10, yPercent: 5, duration: 1.8, ease: "power2.out" },
      0,
    )
    .to(
      find(".mascot"),
      {
        yPercent: -8,
        rotation: -5,
        duration: 0.32,
        ease: "power1.out",
        yoyo: true,
        repeat: 3,
      },
      0.33,
    )
    .from(
      find(".streamer"),
      { y: -48, opacity: 0, stagger: 0.04, duration: 0.9, ease: "power1.out" },
      0.14,
    );
});
onBeforeUnmount(() => entrance?.kill());
</script>
<template>
  <main class="viewport">
    <section
      ref="stage"
      class="victory workkit"
      :class="{ settled }"
      aria-labelledby="victory-title"
    >
      <img
        class="sky"
        :src="assetUrl('course-cover/v2/background.webp')"
        alt=""
      />
      <img
        class="deep-space"
        :src="assetUrl('mission-map/v2/sky.webp')"
        alt=""
      />
      <img class="deck" :src="assetUrl('backgrounds/launch-bg.webp')" alt="" />
      <CelebrationDecor />
      <div class="brand">
        <img
          :src="assetUrl('story/v2/face-happy.webp')"
          alt=""
        />机器人星球救援计划
      </div>
      <h1 id="victory-title" aria-label="救援成功！">
        <svg viewBox="0 0 400 106" aria-hidden="true">
          <defs>
            <linearGradient id="title-gold" x2="0" y2="1">
              <stop stop-color="white" />
              <stop offset=".23" stop-color="#fffaa4" />
              <stop offset=".48" stop-color="#ffcf03" />
              <stop offset=".62" stop-color="#fff348" />
              <stop offset="1" stop-color="#ff9d00" />
            </linearGradient>
            <linearGradient id="victory-light" x1="0" x2="1" y2=".2">
              <stop stop-color="white" stop-opacity="0" />
              <stop offset=".5" stop-color="white" />
              <stop offset="1" stop-color="white" stop-opacity="0" />
            </linearGradient>
          </defs>
          <use href="#victory-letters" stroke="#883100" stroke-width="11" />
          <defs>
            <clipPath id="victory-shape">
              <text
                id="victory-letters"
                x="18"
                y="83"
                stroke-linejoin="round"
                paint-order="stroke"
                fill="url(#title-gold)"
              >
                救援成功！
              </text>
            </clipPath>
          </defs>
          <use
            href="#victory-letters"
            stroke="url(#title-gold)"
            stroke-width="2.3"
          />
          <g clip-path="url(#victory-shape)" aria-hidden="true">
            <rect
              class="title-sweep"
              width="96"
              height="106"
              fill="url(#victory-light)"
            />
          </g>
        </svg>
      </h1>
      <h2 class="honor">星际小小程序员</h2>
      <div class="flyby">
        <FlightShip :installed="flight.installed" igniting />
      </div>
      <div class="mascot">
        <img :src="assetUrl('celebration/v2/cheer.webp')" alt="欢呼的小布" />
        <VoiceLights pose="cheer" />
      </div>
      <section class="showcase" aria-label="五个知识点回顾">
        <div class="medals">
          <button
            v-for="(item, index) in medals"
            :key="item.id"
            :style="{ '--order': index }"
            type="button"
            :aria-description="
              item.earned ? '已获得勋章' : '未获得勋章，仍可回顾'
            "
            :aria-pressed="selected === item.id"
            :class="{ supplement: !item.earned }"
            @click="toggle(item.id)"
          >
            <span class="display-medal"><img :src="item.src" alt="" /></span>
            <span>{{ item.name }}</span>
          </button>
        </div>
        <p aria-live="polite">
          {{
            selected
              ? review[selected].join("：")
              : "我们用编程帮助小布完成了救援！"
          }}
        </p>
      </section>
      <footer>
        <button class="course-button" @click="$emit('back')">
          <UiIcon name="levels" />返回封面
        </button>
        <button class="course-button gold" @click="$emit('map')">
          <UiIcon name="next" />再看任务地图
        </button>
      </footer>
      <TeacherEntry
        @open="
          settle();
          $emit('teacher');
        "
      />
    </section>
  </main>
</template>
<style src="../styles/celebration.css"></style>
