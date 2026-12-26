<script setup lang="ts">
import UiIcon from "../UiIcon.vue";
import type { ExecutionState } from "../../engine/executor";
defineProps<{
  status: ExecutionState["status"];
  hasActions: boolean;
  walking: boolean;
  red: boolean;
}>();
defineEmits<{ run: []; pause: []; resume: []; step: [] }>();
</script>
<template>
  <div class="run-controls">
    <button
      v-if="status === 'running'"
      type="button"
      class="primary"
      @click="$emit('pause')"
    >
      <UiIcon name="pause" />暂停
    </button>
    <button
      v-else-if="status === 'paused'"
      type="button"
      class="primary"
      @click="$emit('resume')"
    >
      <UiIcon name="play" />继续
    </button>
    <button
      v-else
      type="button"
      class="primary"
      :aria-disabled="(!hasActions && !red) || status === 'success'"
      @click="$emit('run')"
    >
      <UiIcon name="play" />运行程序
    </button>
    <button
      type="button"
      :aria-disabled="
        !hasActions || walking || !['idle', 'paused'].includes(status)
      "
      @click="$emit('step')"
    >
      <UiIcon name="step" />单步
    </button>
  </div>
</template>
