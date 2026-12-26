import { ref, watch } from "vue";
import { defineStore } from "pinia";
import type { GemId, LevelId, Reward, TeacherSettings } from "../domain/model";
import {
  canEnter,
  freshProgress,
  restoreProgress,
  skipMission,
} from "../domain/classroom";
import { levelOrder, levels } from "../levels/catalog";
import {
  advanceFlight,
  authorizeEnergy,
  availableEnergy,
  energyGems,
  freshFlight,
  installGem,
  restoreFlight,
  startFlight,
} from "../domain/flight";
import { grantReward } from "../domain/rewards";
import { transition, type Scene, type SceneEvent } from "../scenes/machine";

export const useSession = defineStore("session", () => {
  const params = new URLSearchParams(location.search);
  const demo = params.get("demo");
  const preview =
    demo === "reward" || demo === "launch" || demo === "celebration";
  const practice = params.get("practice") === "1" || preview;
  const scene = ref<Scene>(
    demo === "reward"
      ? "reward-preview"
      : demo === "launch"
        ? "launch"
        : demo === "celebration"
          ? "celebration"
          : "cover",
  );
  const key = "robot-rescue:classroom:v1";
  function read() {
    try {
      return practice ? null : JSON.parse(localStorage.getItem(key) ?? "null");
    } catch {
      return null;
    }
  }
  const saved = read();
  const progress = ref(
    preview
      ? levelOrder
          .slice(0, demo === "reward" ? 1 : 5)
          .reduce(
            (state, id) => grantReward(state, id, levels[id].basic.reward),
            freshProgress(),
          )
      : restoreProgress(saved),
  );
  const flight = ref(
    demo === "celebration"
      ? {
          ...freshFlight(),
          phase: "success" as const,
          installed: [...energyGems],
        }
      : restoreFlight(saved?.flight, progress.value.earnedGems),
  );
  const ended = ref(flight.value.phase === "success" && saved?.ended === true);
  if (!practice)
    watch(
      [progress, flight, ended],
      ([value, ship, finished]) => {
        try {
          localStorage.setItem(
            key,
            JSON.stringify({ ...value, flight: ship, ended: finished }),
          );
        } catch {
          /* Session remains playable. */
        }
      },
      { flush: "sync" },
    );
  const active = ref<LevelId>("training");
  function selectMission(
    id: LevelId,
    source: "classroom" | "teacher" = "classroom",
  ) {
    if (source === "classroom" && !practice && !canEnter(progress.value, id))
      return false;
    const next =
      source === "teacher"
        ? "workspace"
        : scene.value === "workspace" && practice
          ? "workspace"
          : transition(scene.value, "enter", practice);
    if (next !== "workspace") return false;
    active.value = id;
    scene.value = next;
    return true;
  }
  const teacher = ref<TeacherSettings>({
    difficulty: "basic",
    speed: 1,
    audio: { voice: true, effects: true, music: false },
  });

  function send(event: SceneEvent) {
    scene.value = transition(scene.value, event, practice);
  }

  function complete(level: LevelId, reward: Reward) {
    progress.value = grantReward(progress.value, level, reward);
  }

  function setSpeed(speed: TeacherSettings["speed"]) {
    teacher.value = { ...teacher.value, speed };
  }

  function resumeClassroom() {
    if (!practice)
      scene.value =
        flight.value.phase === "success"
          ? ended.value
            ? "ended"
            : "celebration"
          : "map";
  }

  function skipForClassroom(level: LevelId) {
    if (!practice) progress.value = skipMission(progress.value, level);
  }

  function authorizeAssistance(level: LevelId) {
    const status = progress.value.results[level];
    if (!practice && (status === "skipped" || status === "assisted"))
      flight.value = authorizeEnergy(
        flight.value,
        progress.value.earnedGems,
        levels[level].basic.reward.gem,
      );
  }

  function openFlight() {
    if (scene.value !== "map") return;
    if (flight.value.phase === "success")
      scene.value = ended.value ? "ended" : "celebration";
    else if (
      availableEnergy(progress.value.earnedGems, flight.value).length ===
      energyGems.length
    )
      send("boardShip");
  }

  function equip(gem: GemId) {
    if (scene.value === "launch")
      flight.value = installGem(flight.value, progress.value.earnedGems, gem);
  }

  function launch() {
    if (scene.value === "launch")
      flight.value = startFlight(flight.value, progress.value.earnedGems);
  }

  function flightEvent(event: "ignite" | "finish" | "skip") {
    if (scene.value !== "launch") return;
    flight.value = advanceFlight(flight.value, event);
    if (flight.value.phase === "success") send("land");
  }

  function endClass() {
    if (scene.value !== "celebration" || flight.value.phase !== "success")
      return;
    ended.value = true;
    send("endClass");
  }

  return {
    scene,
    progress,
    flight,
    equip,
    launch,
    openFlight,
    flightEvent,
    authorizeAssistance,
    endClass,
    teacher,
    practice,
    active,
    selectMission,
    send,
    complete,
    setSpeed,
    skipForClassroom,
    resumeClassroom,
  };
});
