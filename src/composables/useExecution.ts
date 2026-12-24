import { onBeforeUnmount, shallowRef, ref, watch, type Ref } from "vue";
import type { Program, SignalColor } from "../domain/model";
import {
  createExecutor,
  type ExecutionState,
  type MovementCommand,
} from "../engine/executor";
import type { TeachingLevel } from "../levels/catalog";

export function useExecution(
  level: TeachingLevel,
  speed: Ref<number>,
  reward: () => void,
) {
  const engine = createExecutor(level);
  const state = shallowRef(engine.initial(level.initialProgram));
  const walking = ref(false);
  const rewardVisible = ref(false);
  let rewardTimer: ReturnType<typeof setTimeout> | undefined;
  let tickTimer: ReturnType<typeof setTimeout> | undefined;
  let frameTimer: ReturnType<typeof setTimeout> | undefined;

  function cancelTimers() {
    clearTimeout(tickTimer);
    clearTimeout(frameTimer);
    clearTimeout(rewardTimer);
    walking.value = false;
  }

  function commit(next: ExecutionState) {
    if (next === state.value) return;
    state.value = next;
    if (next.events.some((event) => event.type === "moved")) {
      clearTimeout(frameTimer);
      walking.value = true;
      frameTimer = setTimeout(
        () => {
          walking.value = false;
        },
        Math.round(280 / speed.value),
      );
    }
    if (next.status === "success") {
      reward();
      rewardTimer = setTimeout(() => {
        if (state.value.status === "success") rewardVisible.value = true;
      }, 1080);
    }
  }

  function schedule() {
    clearTimeout(tickTimer);
    if (state.value.status === "running") {
      tickTimer = setTimeout(
        () => {
          commit(engine.tick(state.value));
          schedule();
        },
        Math.round(560 / speed.value),
      );
    }
  }

  function run() {
    cancelTimers();
    commit(engine.run(state.value));
    if (state.value.status === "running") commit(engine.tick(state.value));
    schedule();
  }

  function pause() {
    clearTimeout(tickTimer);
    commit(engine.pause(state.value));
  }

  function resume() {
    commit(engine.resume(state.value));
    schedule();
  }

  function reset(program = state.value.program) {
    cancelTimers();
    rewardVisible.value = false;
    commit(engine.reset({ ...state.value, program }));
  }

  function step() {
    if (!walking.value) commit(engine.step(state.value));
  }

  function immediate(command: MovementCommand) {
    if (!walking.value) commit(engine.immediate(state.value, command));
  }

  function edit(program: Program) {
    if (state.value.status === "running" || state.value.status === "paused")
      return;
    cancelTimers();
    rewardVisible.value = false;
    commit(engine.reset({ ...state.value, program }));
  }

  function setSignal(id: string, color: SignalColor) {
    const next = engine.setSignal(state.value, id, color);
    if (next === state.value) return;
    cancelTimers();
    rewardVisible.value = false;
    commit(next);
  }

  watch(speed, schedule);
  onBeforeUnmount(cancelTimers);
  return {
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
  };
}
