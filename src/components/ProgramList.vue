<script setup lang="ts">
import { nextTick, ref } from "vue";
import { animateProgramEdit } from "./workspace/programMotion";
import { playEffect } from "../services/audio";
import type { Instruction, Program, ProgramPath } from "../domain/model";
import { commands } from "../levels/catalog";
import UiIcon from "./UiIcon.vue";

const props = defineProps<{
  program: Program;
  fixedRepeat?: boolean;
  prefix: ProgramPath;
  active: ProgramPath | null;
  busy: boolean;
  step: number;
  signalBranch?: "then" | "otherwise";
}>();
const emit = defineEmits<{ change: [Program] }>();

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
const rows = ref<HTMLOListElement>();
function remove(index: number) {
  playEffect("remove");
  emit(
    "change",
    props.program.filter((_, i) => i !== index),
  );
  void nextTick(() => {
    const viewport = rows.value?.closest<HTMLElement>(".program-list");
    if (viewport) animateProgramEdit(viewport, index);
  });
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
    ref="rows"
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
        v-if="!fixedRepeat && (instruction.kind !== 'if' || !signalBranch)"
        class="instruction-row"
      >
        <span class="instruction-name">
          <span
            v-if="match(active, pathAt(index))"
            :key="step"
            class="step-light"
            aria-hidden="true"
          />
          <b>{{ index + 1 }}.</b
          ><UiIcon
            :name="instruction.kind === 'mine' ? 'dig' : instruction.kind"
          />{{ commands[instruction.kind].label }}
        </span>
        <template
          v-if="instruction.kind !== 'repeat' && instruction.kind !== 'if'"
        >
          <button
            type="button"
            class="danger-action"
            :aria-label="`删除第${index + 1}条指令`"
            :disabled="busy"
            @click="remove(index)"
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
            :disabled="busy || instruction.count <= 1"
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
            :disabled="busy || instruction.count >= 20"
            @click="
              update(index, { ...instruction, count: instruction.count + 1 })
            "
          >
            <UiIcon name="plus" />
          </button>
        </div>
        <div :class="fixedRepeat ? 'program-list repeat-body' : 'branch-lane'">
          <strong v-if="!fixedRepeat || !instruction.body.length"
            >每次这样走</strong
          >
          <ProgramList
            v-if="instruction.body.length"
            :program="instruction.body"
            :prefix="[...pathAt(index), 'body']"
            :busy="busy"
            :active="active"
            :step="step"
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
            :active="active"
            :step="step"
            @change="update(index, { ...instruction, [signalBranch]: $event })"
          />
        </div>
      </template>
    </li>
  </ol>
</template>
