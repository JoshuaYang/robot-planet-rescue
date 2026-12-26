<script setup lang="ts">
import type { GameProgress } from "../domain/model";
import type { Flight } from "../domain/flight";
import { levelOrder, levels } from "../levels/catalog";
import { assetUrl } from "../resources/catalog";
import FlightShip from "./FlightShip.vue";
import GemProgress from "./GemProgress.vue";
import UiIcon from "./UiIcon.vue";
defineProps<{ progress: GameProgress; flight: Flight; ended: boolean }>();
defineEmits<{ end: []; back: [] }>();

const review = [
  ["指令", "我会给机器人下命令！"],
  ["顺序", "我会把命令排好顺序！"],
  ["循环", "我会让机器人重复做一件事！"],
  ["判断", "我会让机器人根据情况做决定！"],
  ["调试", "我会找到错误并改正它！"],
] as const;
</script>

<template>
  <main class="viewport">
    <div
      class="course-stage finale-stage"
      :style="{
        '--course-art': `url('${assetUrl('backgrounds/planet-bg.webp')}')`,
      }"
    >
      <header class="finale-heading"><h1>机器人星球救援成功！</h1></header>
      <div class="finale-content">
        <div class="finale-art">
          <img
            :src="assetUrl('characters/bobo-actions/celebrate.png')"
            alt="欢呼的小布"
          />
          <figure>
            <img
              :src="assetUrl('badges/badges/hero.png')"
              alt="集体救援荣誉勋章"
            />
            <figcaption>全班都是星球救援英雄！</figcaption>
          </figure>
          <FlightShip :installed="flight.installed" />
        </div>
        <div class="finale-progress">
          <GemProgress :gems="progress.earnedGems" />
          <span
            v-if="
              flight.assisted.some((gem) => !progress.earnedGems.includes(gem))
            "
            >能源含教师补能</span
          >
        </div>
        <section class="review-grid" aria-label="五个知识点回顾">
          <article v-for="(id, index) in levelOrder" :key="id">
            <img
              :src="assetUrl(`gems/gems/${levels[id].basic.reward.gem}.png`)"
              alt=""
            />
            <h2>{{ review[index]?.[0] }}</h2>
            <span
              :class="{ 'review-done': progress.results[id] === 'completed' }"
              >{{
                progress.results[id] === "completed" ? "已完成" : "补充介绍"
              }}</span
            >
            <p>{{ review[index]?.[1] }}</p>
          </article>
        </section>
      </div>
      <footer class="course-dialogue finale-footer">
        <div>
          <strong>小布</strong>
          <p>
            {{
              ended
                ? "课程已结束。欢迎全班一起合影！"
                : "谢谢你们，小小程序员！飞船能起飞，多亏了大家一起想办法。"
            }}
          </p>
        </div>
        <button
          v-if="!ended"
          type="button"
          class="course-button gold"
          @click="$emit('end')"
        >
          <UiIcon name="flag" />结束课程
        </button>
        <button
          v-else
          type="button"
          class="course-button"
          @click="$emit('back')"
        >
          <UiIcon name="back" />返回封面
        </button>
      </footer>
    </div>
  </main>
</template>
