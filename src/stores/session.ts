import { ref } from "vue";
import { defineStore } from "pinia";
import type {
  GameProgress,
  LevelId,
  Reward,
  TeacherSettings,
} from "../domain/model";
import { grantReward } from "../domain/rewards";
import { transition, type Scene, type SceneEvent } from "../scenes/machine";

export const useSession = defineStore("session", () => {
  const scene = ref<Scene>("cover");
  const progress = ref<GameProgress>({
    schemaVersion: 1,
    results: {},
    earnedGems: [],
    installedGems: [],
    badges: [],
  });
  const teacher = ref<TeacherSettings>({
    difficulty: "basic",
    speed: 1,
    audio: { voice: true, effects: true, music: false },
  });

  function send(event: SceneEvent) {
    scene.value = transition(scene.value, event);
  }

  function complete(level: LevelId, reward: Reward) {
    progress.value = grantReward(progress.value, level, reward);
  }

  function setSpeed(speed: TeacherSettings["speed"]) {
    teacher.value = { ...teacher.value, speed };
  }

  return { scene, progress, teacher, send, complete, setSpeed };
});
