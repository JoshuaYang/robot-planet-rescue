<script setup lang="ts">
import { computed } from "vue";
import type { TeachingLevel } from "../../levels/catalog";
import { commands } from "../../levels/catalog";
import type { Instruction } from "../../domain/model";
import UiIcon from "../UiIcon.vue";
import PanelTitle from "./PanelTitle.vue";
const props = defineProps<{
  level: TeachingLevel;
  disabled: boolean;
  activeCommand?: Instruction["kind"];
}>();
defineEmits<{ add: [Instruction["kind"]] }>();
const palette = computed(() =>
  props.level.allowedCommands
    .filter((kind) => kind !== "repeat" && kind !== "if")
    .map((kind) => [kind, commands[kind]] as const),
);
</script>
<template>
  <aside class="play-panel toolbox" aria-labelledby="toolbox-title">
    <PanelTitle
      id="toolbox-title"
      :icon="level.id === 'forest' ? 'case' : undefined"
      >指令工具箱</PanelTitle
    >
    <button
      v-for="[command, details] in palette"
      :key="command"
      class="command"
      :aria-disabled="disabled"
      :data-active="level.mode === 'immediate' && activeCommand === command"
      type="button"
      @click="$emit('add', command)"
    >
      <UiIcon :name="command === 'mine' ? 'dig' : command" />{{ details.label }}
    </button>
    <slot />
  </aside>
</template>
