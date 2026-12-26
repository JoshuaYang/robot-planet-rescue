<script setup lang="ts">
import UiIcon from "./UiIcon.vue";

defineProps<{ fixed?: boolean }>();
defineEmits<{ open: [] }>();
</script>

<template>
  <button
    type="button"
    class="course-button teacher-entry"
    :class="{ 'teacher-entry-fixed': fixed }"
    aria-label="教师控制"
    @click="$emit('open')"
  >
    <UiIcon name="settings" />教师
  </button>
</template>
