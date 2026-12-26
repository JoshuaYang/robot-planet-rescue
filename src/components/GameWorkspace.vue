<script setup lang="ts">
import { computed, nextTick, ref, watch } from "vue";
import { useExecution } from "../composables/useExecution";
import { appendAt } from "../domain/program";
import type { Draft } from "../domain/session-record";
import type { GemId, Instruction, Program, ProgramPath } from "../domain/model";
import type { MovementCommand } from "../engine/executor";
import {
  commands,
  levelOrder,
  type PlayableDifficulty,
  type TeachingLevel,
} from "../levels/catalog";
import { assetUrl, preloadImages } from "../resources/catalog";
import ProgramList from "./ProgramList.vue";
import GameBoard from "./GameBoard.vue";
import UiIcon from "./UiIcon.vue";
import RewardDialog from "./RewardDialog.vue";

const props = defineProps<{
  level: TeachingLevel;
  gems: readonly GemId[];
  speed: number;
  classroomMap?: boolean;
  suspended?: boolean;
  savedDraft?: Draft;
}>();
const emit = defineEmits<{
  back: [];
  advance: [];
  completed: [demonstration: boolean];
  draft: [Draft];
  teacher: [];
  difficulty: [PlayableDifficulty];
}>();
const demonstration = ref(props.savedDraft?.demonstration ?? false);
const speed = computed(() => props.speed);
const {
  state,
  walking,
  rewardVisible,
  run,
  pause,
  resume,
  reset,
  step,
  immediate,
  edit,
  setSignal,
} = useExecution(
  props.level,
  speed,
  () => {
    emit("completed", demonstration.value);
    return !demonstration.value;
  },
  {
    suspended: computed(() => Boolean(props.suspended)),
    program: props.savedDraft?.program ?? props.level.initialProgram,
    signal: props.savedDraft?.signal,
  },
);
watch(
  [() => state.value.program, () => state.value.signals.main, demonstration],
  ([program, signal, demo]) =>
    emit("draft", { program, signal, demonstration: demo }),
);
function loadReference() {
  demonstration.value = true;
  reset(
    props.level.reference,
    props.level.id === "checkpoint" ? "green" : undefined,
  );
}
function resetStudent() {
  demonstration.value = false;
  reset(props.level.initialProgram);
}
function stepReference() {
  if (!["idle", "paused"].includes(state.value.status)) reset();
  step();
}
function runReference() {
  reset();
  run();
}
defineExpose({ loadReference, step: stepReference, run: runReference });

const background = assetUrl(`backgrounds/${props.level.id}-bg.webp`);
const list = ref<HTMLElement>();
const activeCommand = ref<MovementCommand>();
const travel = ref(0);
const headingNames = { north: "上", east: "右", south: "下", west: "左" };
const lastAction = computed(() => {
  const events = state.value.events;
  if (events.some((event) => event.type === "collision")) return "前方走不通";
  if (events.some((event) => event.type === "moved")) return "向前走了一格";
  if (events.some((event) => event.type === "turned"))
    return "转了方向，位置没变";
  return "";
});
watch(
  state,
  (next) => {
    if (next.currentIndex === null) {
      travel.value = 0;
      activeCommand.value = undefined;
    } else if (next.events.some((event) => event.type === "moved")) {
      travel.value += 1;
    }
  },
  { flush: "sync" },
);
const gemOrder = ["command", "sequence", "loop", "condition", "debug"] as const;
const palette = props.level.allowedCommands
  .filter((kind) => kind !== "repeat" && kind !== "if")
  .map((kind) => [kind, commands[kind]] as const);
const signalBranch = computed(() =>
  state.value.signals.main === "green" ? "then" : "otherwise",
);
const hasActions = computed(() => {
  const first = state.value.program[0];
  return first?.kind === "if"
    ? first[signalBranch.value].length > 0
    : first?.kind === "repeat"
      ? first.body.length > 0
      : state.value.program.length > 0;
});
const feedback = ref("");
let feedbackVersion = 0;
function blockedClick(event: MouseEvent) {
  const target =
    event.target instanceof Element
      ? event.target.closest('button[aria-disabled="true"]')
      : null;
  if (!target) return;
  event.preventDefault();
  event.stopPropagation();
  const message =
    state.value.status === "success"
      ? "宝石到手啦！稍等一下。"
      : walking.value
        ? "等小布走完这一步。"
        : busy.value
          ? "程序还在执行。先暂停单步，或重置后再修改。"
          : target.getAttribute("aria-label")?.includes("重复次数")
            ? "重复次数已到上限或下限。"
            : !hasActions.value
              ? "先点左边，添加一条指令。"
              : "先重置小布，再试一次。";
  feedback.value = "";
  const version = ++feedbackVersion;
  void nextTick(() => {
    if (version === feedbackVersion) feedback.value = message;
  });
}
watch(state, () => {
  ++feedbackVersion;
  feedback.value = "";
});
function guidedPath(program: Program): ProgramPath {
  return program[0]?.kind === "repeat"
    ? [0, "body"]
    : program[0]?.kind === "if"
      ? [0, signalBranch.value]
      : [];
}
const trace = computed(() => {
  const { location, events } = state.value;
  if (!location) return "";
  const parts = location.loops.map(
    ({ iteration, total }) => `循环第 ${iteration}/${total} 次`,
  );
  for (const branch of location.branches)
    parts.push(branch === "then" ? "如果分支" : "否则分支");
  const decision = events.find((event) => event.type === "branch");
  if (decision)
    parts.push(decision.matched ? "条件成立 → 如果" : "条件不成立 → 否则");
  return parts.join(" · ");
});
const busy = computed(
  () => state.value.status === "running" || state.value.status === "paused",
);
const status = computed(() => {
  const current = state.value;
  if (current.status === "waiting")
    return "小布停下等待。切换信号灯，再运行同一份程序。";
  if (current.status === "invalid")
    return "重复积木里还没有动作，请加一条指令。";
  if (current.status === "limit") return "执行步数已达上限，请检查重复次数。";
  if (current.status === "blocked") {
    if (
      current.events.some(
        (event) => event.type === "collision" && event.reason === "unminedOre",
      )
    )
      return "这块矿石还没挖！先加一条「挖矿」，再往前走。";
    if (
      current.events.some(
        (event) => event.type === "collision" && event.reason === "closedGate",
      )
    )
      return "门关着。红灯的程序可以走到门前，别再往前。";
    return current.events.some(
      (event) => event.type === "collision" && event.reason === "boundary",
    )
      ? "前面是地图边缘。换个方向试试！"
      : "前面有障碍物。看看哪一步可以改？";
  }
  if (current.status === "success")
    return demonstration.value
      ? "教师演示完成。本次不计入学生通关。"
      : "找到能量宝石啦！";
  if (current.events.some((event) => event.type === "mined"))
    return `挖到矿石啦！已采集 ${current.mined.length}/3。`;
  if (current.events.some((event) => event.type === "emptyOre"))
    return "这格没有可挖的矿石。先走到没挖过的矿石上。";
  if (current.status === "incomplete" && current.signals.main === "red")
    return "红灯的程序执行完了，小布停在这里。";
  if (current.status === "incomplete" && props.level.id === "mine")
    return `已采集 ${current.mined.length}/3。采完矿石，再到宝石那一格。`;
  if (current.status === "incomplete")
    return "指令已经执行完了，还没到宝石。再检查一下路线吧！";
  if (current.status === "paused") return "已暂停。可以单步检查，或继续运行。";
  if (current.status === "stopped") return "已停止。按运行程序可从起点再试。";
  if (current.status === "unsupported") return "这条指令暂时不能执行。";
  return props.level.task;
});
const directionMarker = computed(() =>
  state.value.status === "blocked" || feedback.value
    ? "characters/portraits/avatar-confused.png"
    : "characters/portraits/avatar-happy.png",
);
void preloadImages([
  "characters/bobo-idle/atlas.png",
  "characters/bobo-actions/celebrate.png",
  "characters/bobo-walk/atlas.png",
  `gems/gems/${props.level.reward.gem}.png`,
  `badges/badges/${props.level.reward.badge}.png`,
]);

function add(kind: Instruction["kind"]) {
  if (!props.level.allowedCommands.includes(kind) || busy.value) return;
  if (props.level.mode === "immediate") {
    if (walking.value || state.value.status === "success") return;
    if (kind !== "forward" && kind !== "turnLeft" && kind !== "turnRight")
      return;
    activeCommand.value = kind;
    immediate(kind);
    return;
  }
  if (kind === "repeat" || kind === "if") return;
  const next = appendAt(state.value.program, guidedPath(state.value.program), {
    kind,
  });
  if (next) edit(next);
}
function changeProgram(program: Program) {
  edit(program);
}
watch(
  () => state.value.location,
  async () => {
    await nextTick();
    const container = list.value;
    const row = container?.querySelector<HTMLElement>('[aria-current="step"]');
    if (!container || !row) return;
    container.scrollTop =
      container.scrollTop +
      row.getBoundingClientRect().top -
      container.getBoundingClientRect().top -
      12;
  },
);
</script>

<template>
  <main
    class="play-viewport"
    :data-theme="level.id"
    @click.capture="blockedClick"
  >
    <div class="workspace" :style="{ '--play-art': `url('${background}')` }">
      <header class="play-header">
        <nav class="level-nav" aria-label="关卡导航">
          <button type="button" @click="emit('back')">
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
        <div class="gem-progress" :aria-label="`能量宝石 ${gems.length}/5`">
          <strong>能量宝石 {{ gems.length }}/5</strong>
          <img
            v-for="gem in gemOrder"
            :key="gem"
            :src="assetUrl(`gems/gems/${gem}.png`)"
            alt=""
            :class="{ unearned: !gems.includes(gem) }"
          />
        </div>
      </header>

      <div class="play-columns">
        <aside class="play-panel toolbox" aria-labelledby="toolbox-title">
          <h2 id="toolbox-title">指令工具箱</h2>
          <button
            v-for="[command, details] in palette"
            :key="command"
            class="command"
            :aria-disabled="
              busy ||
              state.status === 'success' ||
              (level.mode === 'immediate' && walking)
            "
            :data-active="
              level.mode === 'immediate' && activeCommand === command
            "
            type="button"
            @click="add(command)"
          >
            <UiIcon :name="command === 'mine' ? 'dig' : command" />{{
              details.label
            }}
          </button>
          <template v-if="level.id === 'checkpoint'">
            <div class="signal-controls" role="group" aria-label="信号灯">
              <button
                type="button"
                :aria-disabled="busy"
                :aria-pressed="state.signals.main === 'red'"
                @click="setSignal('main', 'red')"
              >
                <span
                  class="signal-dot signal-dot-red"
                  aria-hidden="true"
                ></span
                >红灯
              </button>
              <button
                type="button"
                :aria-disabled="busy"
                :aria-pressed="state.signals.main === 'green'"
                @click="setSignal('main', 'green')"
              >
                <span
                  class="signal-dot signal-dot-green"
                  aria-hidden="true"
                ></span
                >绿灯
              </button>
            </div>
          </template>
        </aside>
        <GameBoard
          :level="level"
          :state="state"
          :walking="walking"
          :speed="speed"
        />
        <section class="play-panel editor" aria-labelledby="editor-title">
          <h2 id="editor-title">
            {{
              level.id === "checkpoint"
                ? signalBranch === "then"
                  ? "绿灯的程序"
                  : "红灯的程序"
                : level.mode === "program"
                  ? "我的程序"
                  : "训练任务"
            }}
          </h2>
          <template v-if="level.mode === 'program'">
            <div ref="list" class="program-list">
              <ProgramList
                v-if="state.program.length"
                :program="state.program"
                :prefix="[]"
                :active="state.location?.path ?? null"
                :signal-branch="signalBranch"
                :busy="busy"
                :level="level"
                @change="changeProgram"
              />
            </div>
            <span v-if="demonstration" class="execution-trace"
              >教师演示程序</span
            >
            <p v-if="trace" class="execution-trace" role="status">
              {{ trace }}
            </p>
            <div class="run-controls">
              <button
                v-if="state.status === 'running'"
                type="button"
                class="primary"
                @click="pause"
              >
                <UiIcon name="pause" />暂停
              </button>
              <button
                v-else-if="state.status === 'paused'"
                type="button"
                class="primary"
                @click="resume"
              >
                <UiIcon name="play" />继续
              </button>
              <button
                v-else
                type="button"
                class="primary"
                :aria-disabled="
                  (!hasActions && state.signals.main !== 'red') ||
                  state.status === 'success'
                "
                @click="run"
              >
                <UiIcon name="play" />运行程序
              </button>
              <button
                type="button"
                :aria-disabled="
                  !hasActions ||
                  walking ||
                  !['idle', 'paused'].includes(state.status)
                "
                @click="step"
              >
                <UiIcon name="step" />单步
              </button>
            </div>
          </template>
          <template v-else>
            <div class="training-goal">
              <div class="training-direction">
                <UiIcon
                  name="forward"
                  :style="{
                    rotate:
                      { north: 0, east: 90, south: 180, west: 270 }[
                        state.robot.direction
                      ] + 'deg',
                  }"
                /><span
                  >朝<strong>{{
                    headingNames[state.robot.direction]
                  }}</strong></span
                >
              </div>
              <div class="training-step">
                <strong>{{ travel }}</strong><span>格已走</span>
              </div>
              <p
                v-if="lastAction"
                :class="{ 'blocked-action': state.status === 'blocked' }"
              >
                {{ lastAction }}
              </p>
            </div>
          </template>
          <div class="workspace-actions">
            <button type="button" @click="resetStudent">
              <UiIcon name="reset" />重置小布
            </button>
          </div>
        </section>
      </div>

      <footer class="play-footer">
        <div class="dialogue">
          <img :src="assetUrl(directionMarker)" alt="小布" />
          <div aria-live="polite">
            <strong>小布</strong>
            <p :class="{ 'operation-feedback': feedback }">
              {{ feedback || status }}
            </p>
          </div>
        </div>
      </footer>
    </div>
    <RewardDialog
      v-if="rewardVisible"
      :level="level"
      :gems="gems"
      :classroom-map="classroomMap"
      @back="emit('back')"
      @retry="reset()"
      @teacher="emit('teacher')"
      @advance="emit('advance')"
    />
  </main>
</template>
