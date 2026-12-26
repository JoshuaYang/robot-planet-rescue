<script setup lang="ts">
import {
  levelOrder,
  type TeachingLevel,
  type PlayableDifficulty,
} from "../../levels/catalog";
import type { GemId } from "../../domain/model";
import UiIcon from "../UiIcon.vue";
import GemProgress from "./GemProgress.vue";
defineProps<{
  level: TeachingLevel;
  gems: readonly GemId[];
  classroomMap?: boolean;
}>();
const emit = defineEmits<{ back: []; difficulty: [PlayableDifficulty] }>();
</script>
<template>
  <header class="play-header">
    <nav class="level-nav" aria-label="关卡导航">
      <button
        type="button"
        :class="{ 'map-return': classroomMap }"
        @click="emit('back')"
      >
        <UiIcon name="levels" />{{ classroomMap ? "任务地图" : "选关" }}
      </button>
      <div class="difficulty-controls" role="group" aria-label="练习难度">
        <button
          v-for="difficulty in ['basic', 'advanced'] as const"
          :key="difficulty"
          type="button"
          :aria-pressed="level.difficulty === difficulty"
          @click="emit('difficulty', difficulty)"
        >
          {{ difficulty === "basic" ? "基础" : "进阶" }}
        </button>
      </div>
    </nav>
    <div class="level-title">
      <span
        >第{{
          ["一", "二", "三", "四", "五"][levelOrder.indexOf(level.id)]
        }}关</span
      >
      <h1>{{ level.title }}</h1>
    </div>
    <GemProgress :gems="gems" />
  </header>
</template>
