<script setup lang="ts">
import { onMounted, ref } from "vue";
import type { GemId } from "../domain/model";
import type { TeachingLevel } from "../levels/catalog";
import TeacherEntry from "./TeacherEntry.vue";
import GemProgress from "./GemProgress.vue";
import UiIcon from "./UiIcon.vue";
import { assetUrl } from "../resources/catalog";

defineProps<{
  level: TeachingLevel;
  gems: readonly GemId[];
  classroomMap?: boolean;
}>();
defineEmits<{ back: []; retry: []; advance: []; teacher: [] }>();
const dialog = ref<HTMLDialogElement>();
const skipMotion = ref(false);
onMounted(() => dialog.value?.showModal());
</script>

<template>
  <dialog
    ref="dialog"
    class="reward reward-course"
    :class="{ 'skip-reward-motion': skipMotion }"
    aria-labelledby="reward-title"
    @cancel.prevent="$emit('retry')"
  >
    <TeacherEntry class="reward-teacher" @open="$emit('teacher')" />
    <h2 id="reward-title">任务完成！</h2>
    <div class="reward-art">
      <img
        :src="assetUrl('characters/bobo-actions/celebrate.png')"
        alt="欢呼的小布"
      />
      <img
        :src="assetUrl(`gems/gems/${level.reward.gem}.png`)"
        alt="本关能量宝石"
      />
      <img
        :src="assetUrl(`badges/badges/${level.reward.badge}.png`)"
        :alt="level.badgeName"
      />
    </div>
    <h3>{{ level.badgeName }} · 能量宝石 {{ gems.length }}/5</h3>
    <GemProgress :gems="gems" />
    <p>{{ level.recap }}</p>
    <div class="reward-actions">
      <button v-if="!skipMotion" type="button" @click="skipMotion = true">
        <UiIcon name="next" />跳过动画
      </button>
      <button type="button" @click="$emit('back')">
        <UiIcon name="levels" />{{ classroomMap ? "返回任务地图" : "返回选关" }}
      </button>
      <button type="button" @click="$emit('retry')">
        <UiIcon name="reset" />重新挑战
      </button>
      <button type="button" class="primary" @click="$emit('advance')">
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
  </dialog>
</template>
