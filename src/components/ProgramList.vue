<script setup lang="ts">
import { ref, watch } from "vue";
import type { Instruction, Program, ProgramPath } from "../domain/model";
import { commands, type TeachingLevel } from "../levels/catalog";
import UiIcon from "./UiIcon.vue";

const props = defineProps<{
  program: Program;
  prefix: ProgramPath;
  active: ProgramPath | null;
  busy: boolean;
  level: TeachingLevel;
  signalBranch?: "then" | "otherwise";
}>();
const emit = defineEmits<{ change: [Program] }>();

const selected = ref<number>();
watch([() => props.program, () => props.busy], () => {
  selected.value = undefined;
});
function reorder(index: number) {
  if (props.busy) return;
  const from = selected.value;
  selected.value = undefined;
  if (from === undefined) {
    selected.value = index;
    return;
  }
  if (index === from) return;
  const next = [...props.program];
  const [moved] = next.splice(from, 1);
  if (moved) {
    next.splice(index, 0, moved);
    emit("change", next);
  }
}
function match(a: ProgramPath | null, b: ProgramPath) {
  return (
    a?.length === b.length && b.every((value, index) => a[index] === value)
  );
}
function ancestor(path: ProgramPath) {
  return (
    props.active &&
    props.active.length > path.length &&
    path.every((value, index) => props.active?.[index] === value)
  );
}
function update(index: number, instruction: Instruction) {
  emit(
    "change",
    props.program.map((item, i) => (i === index ? instruction : item)),
  );
}
const pathAt = (index: number): ProgramPath => [...props.prefix, index];
</script>

<template>
  <ol
    class="instruction-list"
    :aria-label="prefix.length ? '内部指令' : '指令顺序'"
  >
    <li
      v-for="(instruction, index) in program"
      :key="index"
      :aria-current="match(active, pathAt(index)) ? 'step' : undefined"
      :data-active-parent="ancestor(pathAt(index)) || undefined"
    >
      <div
        v-if="instruction.kind !== 'if' || !signalBranch"
        class="instruction-row"
      >
        <button
          v-if="
            level.id === 'workshop' &&
            (instruction.kind === 'turnLeft' ||
              instruction.kind === 'turnRight')
          "
          class="instruction-name swap-turn"
          type="button"
          :aria-disabled="busy"
          :aria-label="`切换第${index + 1}条转向（现在${commands[instruction.kind].label}）`"
          @click="
            update(index, {
              kind: instruction.kind === 'turnLeft' ? 'turnRight' : 'turnLeft',
            })
          "
        >
          <UiIcon :name="instruction.kind" />{{ index + 1 }}.
          {{ commands[instruction.kind].label }}
        </button>
        <span
          v-else-if="level.id === 'forest'"
          class="instruction-name"
          role="button"
          tabindex="0"
          :aria-disabled="busy"
          :aria-pressed="selected === index"
          :aria-label="
            selected === undefined
              ? `调整第${index + 1}条指令顺序`
              : `移动到第${index + 1}条`
          "
          @click="reorder(index)"
          @keydown.enter.prevent="reorder(index)"
          @keydown.space.prevent="reorder(index)"
        >
          <b>{{ index + 1 }}.</b><UiIcon :name="instruction.kind" />{{
            commands[instruction.kind].label
          }}
        </span>
        <span v-else class="instruction-name">
          <UiIcon
            :name="instruction.kind === 'mine' ? 'dig' : instruction.kind"
          />{{ index + 1 }}.
          {{ commands[instruction.kind].label }}
        </span>
        <template
          v-if="instruction.kind !== 'repeat' && instruction.kind !== 'if'"
        >
          <button
            type="button"
            class="danger-action"
            :aria-label="`删除第${index + 1}条指令`"
            :aria-disabled="busy"
            @click="
              emit(
                'change',
                program.filter((_, i) => i !== index),
              )
            "
          >
            <UiIcon name="trash" />
          </button>
        </template>
      </div>
      <template v-if="instruction.kind === 'repeat'">
        <div class="compound-controls">
          <button
            type="button"
            aria-label="减少重复次数"
            :aria-disabled="busy || instruction.count <= 1"
            @click="
              update(index, { ...instruction, count: instruction.count - 1 })
            "
          >
            <UiIcon name="minus" />
          </button>
          <span
            >重复
            <output :aria-label="`第${index + 1}条重复次数`">{{
              instruction.count
            }}</output>
            次</span
          >
          <button
            type="button"
            aria-label="增加重复次数"
            :aria-disabled="busy || instruction.count >= 20"
            @click="
              update(index, { ...instruction, count: instruction.count + 1 })
            "
          >
            <UiIcon name="plus" />
          </button>
        </div>
        <div class="branch-lane">
          <strong>每次这样走</strong>
          <ProgramList
            v-if="instruction.body.length"
            :program="instruction.body"
            :prefix="[...pathAt(index), 'body']"
            :busy="busy"
            :level="level"
            :active="active"
            @change="update(index, { ...instruction, body: $event })"
          />
        </div>
      </template>
      <template v-if="instruction.kind === 'if'">
        <div v-if="signalBranch" class="branch-lane">
          <ProgramList
            v-if="instruction[signalBranch].length"
            :program="instruction[signalBranch]"
            :prefix="[...pathAt(index), signalBranch]"
            :busy="busy"
            :level="level"
            :active="active"
            @change="update(index, { ...instruction, [signalBranch]: $event })"
          />
        </div>
      </template>
    </li>
  </ol>
</template>
