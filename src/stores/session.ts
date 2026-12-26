import { ref, watch } from "vue";
import { defineStore } from "pinia";
import type { LevelId, Reward, TeacherSettings } from "../domain/model";
import {
  canEnter,
  freshProgress,
  restoreProgress,
  skipMission,
} from "../domain/classroom";
import { grantReward } from "../domain/rewards";
import { transition, type Scene, type SceneEvent } from "../scenes/machine";

export const useSession = defineStore("session", () => {
  const scene = ref<Scene>("cover");
  const practice = new URLSearchParams(location.search).get("practice") === "1";
  const key = "robot-rescue:classroom:v1";
  function readProgress() {
    try {
      return practice
        ? freshProgress()
        : restoreProgress(JSON.parse(localStorage.getItem(key) ?? "null"));
    } catch {
      return freshProgress();
    }
  }
  const progress = ref(readProgress());
  if (!practice)
    watch(
      progress,
      (value) => {
        try {
          localStorage.setItem(key, JSON.stringify(value));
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
    if (!practice) scene.value = "map";
  }

  function skipForClassroom(level: LevelId) {
    if (!practice) progress.value = skipMission(progress.value, level);
  }

  return {
    scene,
    progress,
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
