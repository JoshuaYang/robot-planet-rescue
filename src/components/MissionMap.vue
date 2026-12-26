<script setup lang="ts">
import { computed } from "vue";
import type { GameProgress, LevelId } from "../domain/model";
import { availableEnergy, type Flight } from "../domain/flight";
import { canEnter } from "../domain/classroom";
import { levelOrder, levels } from "../levels/catalog";
import { assetUrl } from "../resources/catalog";
import UiIcon from "./UiIcon.vue";

const props = defineProps<{ progress: GameProgress; flight: Flight }>();
defineEmits<{ back: []; enter: [LevelId]; openFlight: [] }>();
const flightReady = computed(
  () => availableEnergy(props.progress.earnedGems, props.flight).length === 5,
);
const focus = computed(() =>
  levelOrder.find(
    (id) => !props.progress.results[id] && canEnter(props.progress, id),
  ),
);
function label(id: LevelId) {
  const status = props.progress.results[id];
  if (status === "completed") return "已完成 · 再玩一次";
  if (status === "skipped") return "已跳过 · 可以补做";
  if (status === "assisted") return "已演示 · 可以再试";
  return canEnter(props.progress, id) ? "开始任务" : "未解锁";
}
</script>

<template>
  <main class="viewport">
    <div
      class="course-stage mission-stage"
      :style="{
        '--course-art': `url('${assetUrl('backgrounds/planet-bg.webp')}')`,
      }"
    >
      <header class="map-top">
        <button
          type="button"
          class="course-button"
          aria-label="返回封面"
          @click="$emit('back')"
        >
          <UiIcon name="back" />
        </button>
        <h1>星球任务地图</h1>
        <div
          class="map-gems"
          :aria-label="`能量宝石 ${progress.earnedGems.length}/5`"
        >
          <strong>能量宝石 {{ progress.earnedGems.length }}/5</strong>
          <img
            v-for="id in levelOrder"
            :key="id"
            :src="assetUrl(`gems/gems/${levels[id].basic.reward.gem}.png`)"
            alt=""
            :class="{
              missing: !progress.earnedGems.includes(
                levels[id].basic.reward.gem,
              ),
            }"
          />
        </div>
      </header>
      <div class="mission-orbit">
        <svg
          viewBox="0 0 1000 470"
          preserveAspectRatio="none"
          class="mission-path"
          aria-hidden="true"
        >
          <path
            d="M142 140 Q330 60 505 70 Q705 55 855 140 Q940 215 855 345 Q700 430 505 347 Q335 435 145 345"
          />
        </svg>
        <button
          v-for="(id, index) in levelOrder"
          :key="id"
          type="button"
          :class="['mission-node', id, { 'current-mission': id === focus }]"
          :disabled="!canEnter(progress, id)"
          @click="$emit('enter', id)"
        >
          <span
            class="mission-island"
            :style="{
              '--island-art': `url('${assetUrl(`backgrounds/${id}-bg.webp`)}')`,
            }"
          >
            <img
              :src="assetUrl(`gems/gems/${levels[id].basic.reward.gem}.png`)"
              alt=""
            />
          </span>
          <span class="mission-name"
            ><b>{{ index + 1 }}</b
            >{{ levels[id].basic.title }}</span
          >
          <span class="mission-state">{{ label(id) }}</span>
        </button>
        <div class="mission-base">
          <div class="base-art">
            <img :src="assetUrl('spaceship/launch-platform.png')" alt="" />
            <img :src="assetUrl('spaceship/spaceship.png')" alt="" />
          </div>
          <strong>救援飞船基地</strong>
          <button
            v-if="flightReady"
            class="course-button gold"
            type="button"
            @click="$emit('openFlight')"
          >
            <UiIcon name="launch" />{{
              flight.phase === "success" ? "查看救援成果" : "进入飞船基地"
            }}
          </button>
          <span v-else>等待能量宝石</span>
        </div>
      </div>
      <div class="course-dialogue map-dialogue">
        <img :src="assetUrl('characters/portraits/avatar-happy.png')" alt="" />
        <div>
          <strong>小布</strong>
          <p>
            {{
              focus
                ? `下一站：${levels[focus].basic.title}。我们出发吧！`
                : progress.earnedGems.length === 5
                  ? "五颗能量宝石都找到了！谢谢你们，小小程序员！"
                  : "本轮任务告一段落。想补找宝石，可以返回对应区域。"
            }}
          </p>
        </div>
      </div>
    </div>
  </main>
</template>
