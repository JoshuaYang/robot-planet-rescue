<script setup lang="ts">
import { playEffect } from "../services/audio";
import { computed, nextTick, ref, watch } from "vue";
import { useExecution } from "../composables/useExecution";
import { PROGRAM_LIMIT, programSize } from "../domain/session-record";
import { appendAt } from "../domain/program";
import type { Draft } from "../domain/session-record";
import type { GemId, Instruction, Program, ProgramPath } from "../domain/model";
import type { MovementCommand } from "../engine/executor";
import { type PlayableDifficulty, type TeachingLevel } from "../levels/catalog";
import { assetUrl, preloadImages, rewardGemPath } from "../resources/catalog";
import RobotDialogue from "./workspace/RobotDialogue.vue";
import RunControls from "./workspace/RunControls.vue";
import PanelTitle from "./workspace/PanelTitle.vue";
import CommandToolbox from "./workspace/CommandToolbox.vue";
import WorkspaceHeader from "./workspace/WorkspaceHeader.vue";
import { animateProgramEdit } from "./workspace/programMotion";
import { alignProgram } from "./workspace/programScroll";
import ProgramList from "./ProgramList.vue";
import GameBoard from "./GameBoard.vue";
import TeacherEntry from "./TeacherEntry.vue";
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
  interrupt: [];
  award: [];
  draft: [Draft];
  teacher: [];
  difficulty: [PlayableDifficulty];
}>();
let newAward = false;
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
    newAward =
      !demonstration.value && !props.gems.includes(props.level.reward.gem);
    emit("completed", demonstration.value);
    return !demonstration.value;
  },
  {
    suspended: computed(() => Boolean(props.suspended)),
    program: props.savedDraft?.program ?? props.level.initialProgram,
    signal: props.savedDraft?.signal,
  },
);
watch(rewardVisible, (visible) => {
  if (visible && newAward) emit("award");
  if (!visible) emit("interrupt");
});
watch(state, () => emit("interrupt"));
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

const workspaceArt = computed(() => {
  const theme = props.level.id;
  if (theme === "forest") return {};
  if (theme === "training")
    return {
      "--theme-badge": `url('${assetUrl("tiles/workspace/v5/training/generator.png")}')`,
      "--theme-vignette": `url('${assetUrl("ui/workspace/ornaments-v1/checkpoint/vignette.png")}')`,
    };
  const art = (name: string) =>
    `url('${assetUrl(`ui/workspace/ornaments-v1/${theme}/${name}.png`)}')`;
  return {
    "--theme-badge": art("badge"),
    "--theme-vignette": art("vignette"),
  };
});
const background = assetUrl(`backgrounds/${props.level.id}-bg.webp`);
const list = ref<HTMLElement>();
const fixedRepeat = computed(
  () =>
    props.level.id === "mine" &&
    state.value.program.length === 1 &&
    state.value.program[0]?.kind === "repeat",
);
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
    if (next.status === "success") playEffect("gem");
    else if (
      ["blocked", "invalid", "unsupported", "limit"].includes(next.status)
    )
      playEffect("blocked");
    else {
      for (const event of next.events) {
        if (event.type === "moved") playEffect("move");
        if (event.type === "turned") playEffect("turn");
        if (event.type === "mined") playEffect("mine");
        if (event.type === "emptyOre") playEffect("blocked");
      }
    }
    if (next.currentIndex === null) {
      travel.value = 0;
      activeCommand.value = undefined;
    } else if (next.events.some((event) => event.type === "moved")) {
      travel.value += 1;
    }
  },
  { flush: "sync" },
);
const signalBranch = computed(() =>
  state.value.signals.main === "green" ? "then" : "otherwise",
);
// On the decision step the branch has not entered the location stack yet.
const executingBranch = computed(() => {
  const decision = state.value.events.find((event) => event.type === "branch");
  if (decision?.type === "branch")
    return decision.matched ? "then" : "otherwise";
  return state.value.location?.branches[0];
});
const stepWarning = computed(
  () =>
    ["blocked", "invalid", "unsupported", "limit"].includes(
      state.value.status,
    ) || state.value.events.some((event) => event.type === "emptyOre"),
);
const hasActions = computed(() => {
  const first = state.value.program[0];
  return first?.kind === "if"
    ? first[signalBranch.value].length > 0
    : first?.kind === "repeat"
      ? first.body.length > 0
      : state.value.program.length > 0;
});
function guidedPath(program: Program): ProgramPath {
  return program[0]?.kind === "repeat"
    ? [0, "body"]
    : program[0]?.kind === "if"
      ? [0, signalBranch.value]
      : [];
}
const trace = computed(() =>
  state.value.location?.loops
    .map(({ iteration, total }) => `循环第 ${iteration}/${total} 次`)
    .join(" · "),
);
const busy = computed(
  () => state.value.status === "running" || state.value.status === "paused",
);
const workshopEdited = computed(() => {
  const { program } = state.value;
  const { initialProgram } = props.level;
  return (
    props.level.id === "workshop" &&
    (program.length !== initialProgram.length ||
      program.some((item, i) => item.kind !== initialProgram[i]?.kind))
  );
});
const hasBranchCommands = computed(() => {
  const first = state.value.program[0];
  return (
    first?.kind === "if" &&
    (first.then.length > 0 || first.otherwise.length > 0)
  );
});
const resetHint = computed(() => {
  const { program, status } = state.value;
  if (status === "running" || status === "success") return "";
  const first = program[0];
  switch (props.level.id) {
    case "forest":
      return program.length ? "点「重置小布」会清空指令。" : "";
    case "mine":
      return first?.kind === "repeat" &&
        (first.count !== 1 || first.body.length)
        ? "「重置小布」会清空指令，重复次数变回 1。"
        : "";
    case "checkpoint":
      return hasBranchCommands.value
        ? "点「重置小布」会清空红灯和绿灯两边的指令。"
        : "";
    case "workshop":
      return status === "idle" && !workshopEdited.value
        ? ""
        : "点「重置小布」会恢复最初出错的程序。";
    default:
      return "";
  }
});
const full = computed(
  () =>
    props.level.mode === "program" &&
    programSize(state.value.program) >= PROGRAM_LIMIT,
);
const guidance = computed(() => {
  const current = state.value;
  if (full.value && current.status === "idle")
    return `程序已达 ${PROGRAM_LIMIT} 个积木，请删除后再添加。`;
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
      return "脚下还有矿石。「挖矿」排在黄色这步之前还是之后？新指令加在最后。";
    if (
      current.events.some(
        (event) => event.type === "collision" && event.reason === "closedGate",
      )
    )
      return "门关着。红灯的程序可以走到门前，别再往前。";
    const boundary = current.events.some(
      (event) => event.type === "collision" && event.reason === "boundary",
    );
    if (props.level.id === "workshop") {
      const previous = current.program[(current.currentIndex ?? 0) - 1]?.kind;
      return previous === "turnLeft" || previous === "turnRight"
        ? "黄色这一步走不通。刚才转弯后，我朝哪边？"
        : "黄色这一步走不通。看看前面哪一步可以改？";
    }
    if (props.level.id === "forest")
      return (
        (boundary ? "到地图边缘了。" : "前面有障碍物。") +
        "可以直接改指令，再点「运行程序」。"
      );
    return boundary
      ? "前面是地图边缘。换个方向试试！"
      : "前面有障碍物。看看哪一步可以改？";
  }
  if (
    current.status === "success" &&
    !demonstration.value &&
    props.level.id === "workshop"
  )
    return "修好啦！机器亮起了对勾，你找到问题了！";
  if (current.status === "success")
    return demonstration.value
      ? "教师演示完成。本次不计入学生通关。"
      : "找到能量宝石啦！";
  if (current.events.some((event) => event.type === "mined")) {
    const progress = `挖到矿石啦！已采集 ${current.mined.length}/3。`;
    return current.status === "incomplete" && current.mined.length < 3
      ? progress + "这组动作跑完了，还要重复吗？"
      : progress;
  }
  if (current.events.some((event) => event.type === "emptyOre"))
    return "这格没有可挖的矿石。先走到没挖过的矿石上。";
  if (current.status === "incomplete" && current.signals.main === "red")
    return hasActions.value
      ? "红灯的程序执行完了，小布停在这里。"
      : "红灯这边没有指令，所以我停在原地。换绿灯试试？";
  if (current.status === "incomplete" && props.level.id === "mine")
    return `已采集 ${current.mined.length}/3。采完矿石，再到宝石那一格。`;
  if (current.status === "incomplete")
    return props.level.id === "workshop"
      ? "还没到宝石，检查一下路线和转弯方向。"
      : "还没到宝石，可以直接改指令，再点「运行程序」。";
  if (current.status === "running")
    return "程序正在运行。点「暂停」后可以用「单步」检查。";
  if (current.status === "paused")
    return "已暂停。点「单步」检查，或点「继续」运行。";
  if (current.status === "stopped")
    return "已停止。点「运行程序」可从起点再试。";
  if (current.status === "unsupported") return "这条指令暂时不能执行。";
  if (hasBranchCommands.value) {
    const color = signalBranch.value === "then" ? "绿灯" : "红灯";
    return hasActions.value
      ? `现在是${color}。猜猜小布会怎么走？`
      : `${color}这边还没有指令。先点左边，添加一条指令。`;
  }
  if (
    props.level.mode !== "immediate" &&
    !hasActions.value &&
    current.signals.main !== "red"
  )
    return props.level.task + "先点左边，添加一条指令。";
  if (workshopEdited.value)
    return "新指令会加在最后。检查一下顺序，再点「运行程序」。";
  return props.level.task;
});
const directionMarker = computed(() =>
  state.value.status === "blocked"
    ? "characters/portraits/avatar-confused.png"
    : "characters/portraits/avatar-happy.png",
);
void preloadImages([
  "characters/bobo-idle/atlas.png",
  "characters/bobo-actions/celebrate.png",
  "celebration/v2/cheer.webp",
  "characters/bobo-walk/atlas.png",
  rewardGemPath(props.level.reward.gem),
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
  if (full.value || kind === "repeat" || kind === "if") return;
  const next = appendAt(state.value.program, guidedPath(state.value.program), {
    kind,
  });
  if (next) {
    edit(next);
    playEffect("add");
    void nextTick(() => {
      if (!list.value) return;
      alignProgram(list.value, "end");
      animateProgramEdit(list.value);
    });
  }
}
function changeProgram(program: Program) {
  edit(program);
}
watch(
  [() => state.value.location, () => state.value.program, signalBranch],
  () => {
    if (list.value) alignProgram(list.value, "step");
  },
  { flush: "post" },
);
watch(list, (container, _, cleanup) => {
  if (!container) return;
  const observer = new ResizeObserver(() => alignProgram(container, "step"));
  observer.observe(container.parentElement!);
  cleanup(() => observer.disconnect());
});
</script>

<template>
  <main class="play-viewport" :data-theme="level.id">
    <div
      class="workspace workkit"
      :style="{ '--play-art': `url('${background}')`, ...workspaceArt }"
    >
      <WorkspaceHeader
        :level="level"
        :gems="gems"
        :classroom-map="classroomMap"
        @back="emit('back')"
        @difficulty="emit('difficulty', $event)"
      />

      <div class="play-columns">
        <CommandToolbox
          :level="level"
          :disabled="
            busy ||
            full ||
            state.status === 'success' ||
            (level.mode === 'immediate' && walking)
          "
          :active-command="activeCommand"
          @add="add"
        >
          <template v-if="level.id === 'checkpoint'">
            <div class="signal-controls" role="group" aria-label="信号灯">
              <button
                type="button"
                :disabled="busy"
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
                :disabled="busy"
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
        </CommandToolbox>
        <GameBoard
          :level="level"
          :state="state"
          :walking="walking"
          :speed="speed"
        />
        <section class="play-panel editor" aria-labelledby="editor-title">
          <PanelTitle id="editor-title" icon="list">
            {{
              level.id === "checkpoint"
                ? signalBranch === "then"
                  ? "绿灯的程序"
                  : "红灯的程序"
                : level.mode === "program"
                  ? "我的程序"
                  : "训练任务"
            }}
          </PanelTitle>
          <template v-if="level.mode === 'program'">
            <div v-if="level.id === 'checkpoint'" class="branch-summary">
              <span
                v-for="branch in ['otherwise', 'then'] as const"
                :key="branch"
                :data-branch="branch"
                :data-executing="executingBranch === branch || undefined"
                :aria-current="signalBranch === branch ? 'true' : undefined"
              >
                {{ branch === "then" ? "如果绿灯" : "如果红灯" }} ·
                {{
                  state.program[0]?.kind === "if"
                    ? state.program[0][branch].length
                    : 0
                }}
                条
              </span>
            </div>
            <div class="program-slot">
              <div
                ref="list"
                :class="fixedRepeat ? 'repeat-program' : 'program-list'"
                :data-status="state.status"
                :data-warning="stepWarning || undefined"
              >
                <ProgramList
                  v-if="state.program.length"
                  :program="state.program"
                  :fixed-repeat="fixedRepeat"
                  :prefix="[]"
                  :active="state.location?.path ?? null"
                  :step="state.steps"
                  :signal-branch="signalBranch"
                  :busy="busy"
                  @change="changeProgram"
                />
              </div>
            </div>
            <span v-if="demonstration" class="execution-trace"
              >教师演示程序</span
            >
            <p v-if="trace" class="execution-trace" role="status">
              {{ trace }}
            </p>
            <RunControls
              :status="state.status"
              :has-actions="hasActions"
              :walking="walking"
              :red="state.signals.main === 'red'"
              @run="
                playEffect('run');
                run();
              "
              @pause="pause"
              @resume="resume"
              @step="step"
            />
          </template>
          <template v-else>
            <div class="training-goal">
              <div class="target-preview">
                <img
                  :src="assetUrl('gems/v2/command.png')"
                  alt=""
                />找到蓝色宝石
              </div>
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
        <RobotDialogue
          :portrait="directionMarker"
          :message="guidance"
          :reminder="resetHint"
        />
      </footer>
      <TeacherEntry v-if="!rewardVisible" @open="emit('teacher')" />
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
