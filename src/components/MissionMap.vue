<script setup lang="ts">
import { computed } from "vue";
import type { GameProgress, LevelId } from "../domain/model";
import { hasAllGems, type Flight } from "../domain/flight";
import { canEnter } from "../domain/classroom";
import { levelOrder, levels } from "../levels/catalog";
import { assetUrl } from "../resources/catalog";
import IslandMotion from "./IslandMotion.vue";
import UiIcon from "./UiIcon.vue";
import TeacherEntry from "./TeacherEntry.vue";
import GemProgress from "./workspace/GemProgress.vue";
import RobotDialogue from "./workspace/RobotDialogue.vue";

const props = defineProps<{
  newCompletion?: LevelId;
  newUnlock?: LevelId;
  progress: GameProgress;
  flight: Flight;
}>();
defineEmits<{ back: []; enter: [LevelId]; openFlight: []; teacher: [] }>();
const art = (id: string) => assetUrl(`mission-map/v2/${id}.webp`);
const flightReady = computed(
  () =>
    props.flight.phase === "success" || hasAllGems(props.progress.earnedGems),
);
const focus = computed(() =>
  levelOrder.find(
    (id) => !props.progress.results[id] && canEnter(props.progress, id),
  ),
);
function label(id: LevelId) {
  const status = props.progress.results[id];
  if (status === "completed") return "✓ 已完成";
  if (status === "skipped") return "已跳过";
  if (status === "assisted") return "已演示";
  return canEnter(props.progress, id) ? "开始" : "未解锁";
}
const message = computed(() => {
  if (props.flight.phase === "success")
    return "救援成功啦！点「查看成果」，再看一次庆典。";
  if (flightReady.value) return "五颗能量宝石都找到了！我们去飞船基地吧！";
  if (focus.value)
    return `下一站：${levels[focus.value].basic.title}。我们出发吧！`;
  return "还有宝石没找到，回到跳过或演示过的关卡再试试吧！";
});
// Coordinates follow the 960 × 540 master. The long lower arc bypasses the base.
// Center a hidden dash under each midpoint arrow so adjacent dashes keep round ends.
const paths = [
  {
    d: "M245 153 Q322 119 401 129",
    x: 322.5,
    y: 130,
    angle: -8.75,
    dashOffset: -4.58,
  },
  {
    d: "M558 129 Q640 119 717 154",
    x: 638.75,
    y: 130.25,
    angle: 8.94,
    dashOffset: -4.52,
  },
  {
    d: "M847 177 Q917 226 866 292",
    x: 886.25,
    y: 251.5,
    angle: 101.46,
  },
  {
    d: "M766 349 C708 474 252 474 194 349",
    x: 480,
    y: 442.75,
    angle: 180,
    dashOffset: -2.39,
  },
  {
    d: "M235 333 Q304 380 391 322",
    x: 323.64,
    y: 351.73,
    angle: -11.06,
  },
].map((route, i) => ({
  ...route,
  mask: `url(#arrow-gap-${i})`,
}));
function routeState(i: number) {
  const target = levelOrder[i + 1];
  if (!target)
    return props.flight.phase === "success"
      ? "done"
      : flightReady.value
        ? "open"
        : "locked";
  const result = props.progress.results[target];
  if (result) return result === "completed" ? "done" : "passed";
  return canEnter(props.progress, target) ? "open" : "locked";
}
</script>
<template>
  <main class="viewport">
    <div class="mission-stage workkit">
      <img class="planet-sky" :src="art('sky')" alt="" />
      <div class="map-space" aria-hidden="true">
        <svg viewBox="0 0 800 450">
          <path d="M-4 414 C180 315 609 310 804 425" />
        </svg>
        <span class="sky-trail" />
        <span class="sky-trail" />
      </div>
      <header class="planet-header">
        <button
          class="course-button"
          aria-label="返回封面"
          @click="$emit('back')"
        >
          <UiIcon name="back" />
        </button>
        <h1 class="scene-title">
          星球任务地图<img :src="art('training')" alt="" />
        </h1>
        <GemProgress :gems="progress.earnedGems" />
      </header>
      <svg class="planet-routes" viewBox="0 0 960 540" aria-hidden="true">
        <g
          v-for="({ d, x, y, angle, mask, dashOffset }, i) in paths"
          :key="d"
          :class="routeState(i)"
        >
          <mask
            :id="`arrow-gap-${i}`"
            maskUnits="userSpaceOnUse"
            x="0"
            y="0"
            width="960"
            height="540"
          >
            <rect width="960" height="540" fill="white" />
            <circle :cx="x" :cy="y" r="12" fill="black" />
          </mask>
          <path :d="d" :mask="mask" :stroke-dashoffset="dashOffset" />
          <template v-if="routeState(i) === 'open'">
            <path class="stream" :d="d" :mask="mask" />
            <path
              v-if="newUnlock && levelOrder[i + 1] === newUnlock"
              class="unlock-trail"
              pathLength="100"
              :d="d"
              :mask="mask"
            />
          </template>
          <path
            class="direction"
            d="M-2 -6 L6 0 -2 6 M-6 0 H6"
            :transform="`translate(${x} ${y}) rotate(${angle})`"
          />
        </g>
      </svg>
      <button
        v-for="(id, i) in levelOrder"
        :key="id"
        :class="[
          'planet-stop',
          id,
          {
            current: focus === id,
            arriving: newUnlock === id,
            complete: progress.results[id] === 'completed',
          },
        ]"
        :disabled="!canEnter(progress, id)"
        @click="$emit('enter', id)"
      >
        <span class="island-art" :style="{ animationDelay: -i * 0.85 + 's' }"
          ><img :src="art(id)" alt="" /><IslandMotion
            :island="id"
            :src="art(id)"
        /></span>
        <img
          class="planet-gem"
          :class="{
            earned: progress.earnedGems.includes(levels[id].basic.reward.gem),
            fresh: newCompletion === id,
          }"
          :style="{ '--delay': i * 1.35 + 's' }"
          :src="assetUrl(`gems/v2/${levels[id].basic.reward.gem}.png`)"
          alt=""
        />
        <span class="stop-title"
          ><span>{{ i + 1 }} {{ levels[id].basic.title }}</span>
          <span class="stop-action"
            ><svg
              v-if="!canEnter(progress, id)"
              viewBox="0 0 20 22"
              aria-hidden="true"
            >
              <path
                d="M5 10V7a5 5 0 0 1 10 0v3"
                fill="none"
                stroke="currentColor"
                stroke-width="3"
              />
              <rect
                x="1"
                y="9"
                width="18"
                height="13"
                rx="3"
                fill="currentColor"
              />
              <path d="M10 13v5" stroke="#154577" stroke-width="3" /></svg
            ><UiIcon v-else-if="id === focus" name="play" />{{
              label(id)
            }}</span
          ></span
        >
      </button>
      <button
        class="planet-stop hangar"
        :class="{ current: flightReady }"
        :disabled="!flightReady"
        :aria-label="
          flightReady
            ? flight.phase === 'success'
              ? '查看救援成果'
              : '进入飞船基地'
            : '救援飞船基地 等待能量宝石'
        "
        @click="$emit('openFlight')"
      >
        <span class="island-art">
          <img :src="art('base')" alt="" />
          <span class="parked-ship">
            <img :src="assetUrl('spaceship/spaceship.png')" alt="" />
            <span class="ship-lights" aria-hidden="true">
              <i v-for="n in 3" :key="n" class="ship-led" />
            </span>
          </span>
        </span>
        <span class="stop-title"
          ><span>救援飞船基地</span>
          <span class="stop-action"
            ><UiIcon v-if="flightReady" name="launch" />{{
              flightReady
                ? flight.phase === "success"
                  ? "查看成果"
                  : "进入"
                : "等待能量宝石"
            }}</span
          ></span
        >
      </button>
      <footer class="play-footer">
        <RobotDialogue
          portrait="characters/portraits/avatar-happy.png"
          :message="message"
        />
      </footer>
      <TeacherEntry @open="$emit('teacher')" />
    </div>
  </main>
</template>
