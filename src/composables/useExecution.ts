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
  reward: () => boolean,
  options?: { suspended: Ref<boolean>; program: Program; signal?: SignalColor },
) {
  const engine = createExecutor(level);
  const state = shallowRef(
    engine.initial(
      options?.program ?? level.initialProgram,
      options?.signal ? { ...level.signals, main: options.signal } : undefined,
    ),
  );
  const walking = ref(false);
  const rewardVisible = ref(false);
  let eligibleReward = false;
  let rewardTimer: ReturnType<typeof setTimeout> | undefined;
  let tickTimer: ReturnType<typeof setTimeout> | undefined;
  let frameTimer: ReturnType<typeof setTimeout> | undefined;

  function cancelTimers() {
    clearTimeout(tickTimer);
    clearTimeout(frameTimer);
    clearTimeout(rewardTimer);
    walking.value = false;
    eligibleReward = false;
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
      eligibleReward = reward();
      showRewardLater();
    }
  }

  function showRewardLater() {
    if (!eligibleReward || rewardVisible.value || options?.suspended.value)
      return;
    clearTimeout(rewardTimer);
    rewardTimer = setTimeout(() => {
      if (state.value.status === "success") rewardVisible.value = true;
    }, 1080);
  }

  function schedule() {
    clearTimeout(tickTimer);
    if (state.value.status === "running" && !options?.suspended.value) {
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

  function reset(program = state.value.program, signal?: SignalColor) {
    cancelTimers();
    rewardVisible.value = false;
    commit(
      engine.reset({
        ...state.value,
        program,
        signals: signal
          ? { ...state.value.signals, main: signal }
          : state.value.signals,
      }),
    );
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
  if (options)
    watch(
      options.suspended,
      (value) => {
        schedule();
        if (value) clearTimeout(rewardTimer);
        else showRewardLater();
      },
      { flush: "sync" },
    );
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
