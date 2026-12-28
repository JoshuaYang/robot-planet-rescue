import { classroomSave } from "../services/classroomSave";
import { computed, ref, watch } from "vue";
import { defineStore } from "pinia";
import type { AudioChannel, GemId, LevelId, Reward } from "../domain/model";
import {
  canEnter,
  freshProgress,
  restoreProgress,
  skipMission,
} from "../domain/classroom";
import { levelOrder, levels, type PlayableDifficulty } from "../levels/catalog";
import {
  advanceFlight,
  authorizeEnergy,
  hasAllGems,
  energyGems,
  freshFlight,
  installGem,
  restoreFlight,
  startFlight,
} from "../domain/flight";
import {
  defaultTeacher,
  draftKey,
  restoreClassroomMeta,
  type Draft,
} from "../domain/session-record";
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
  const key = `robot-rescue:classroom:v2:${import.meta.env.BASE_URL}`;
  const storage = classroomSave(key, practice);
  function read() {
    try {
      return JSON.parse(storage.read() ?? "null");
    } catch {
      return null;
    }
  }
  const saved = read();
  const voiceCues = ref<string[]>(
    Array.isArray(saved?.voiceCues)
      ? saved.voiceCues.filter((key: unknown) => typeof key === "string")
      : [],
  );
  const naturalLanding = ref(false);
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
  const meta = restoreClassroomMeta(
    saved?.version === 2 ? saved : null,
    flight.value.phase === "success",
  );
  if (!practice) scene.value = meta.scene;
  const resumeScene = ref<Scene>(meta.resumeScene);
  const active = ref<LevelId>(meta.active);
  const difficulty = ref<PlayableDifficulty>(meta.difficulty);
  const story = ref(meta.story);
  const drafts = ref(meta.drafts);
  const teacher = ref(meta.teacher);
  const audioKey = (channel: AudioChannel) =>
    `robot-rescue:${channel}:${import.meta.env.BASE_URL}`;
  try {
    const effects = localStorage.getItem(audioKey("effects"));
    const voice = localStorage.getItem(audioKey("voice"));
    // Preserve a classroom that was muted before the switch was split.
    const audio = { ...teacher.value.audio };
    if (effects === "true" || effects === "false")
      audio.effects = effects === "true";
    if (voice === "true" || voice === "false") audio.voice = voice === "true";
    else if (effects === "false") audio.voice = false;
    teacher.value = { ...teacher.value, audio };
  } catch {
    /* Preferences can also live in memory. */
  }

  const draft = computed(
    () => drafts.value[draftKey(active.value, difficulty.value)],
  );
  const hasSaved = computed(
    () =>
      !practice &&
      (resumeScene.value !== "cover" ||
        Object.keys(progress.value.results).length > 0),
  );
  const attempt = ref(0);
  watch(
    scene,
    (next) => {
      if (!practice && next !== "cover") resumeScene.value = next;
    },
    { flush: "sync" },
  );
  function retrySave() {
    storage.save(() =>
      JSON.stringify({
        ...progress.value,
        version: 2,
        voiceCues: voiceCues.value,
        flight: flight.value,
        ended: ended.value,
        scene: scene.value,
        resumeScene: resumeScene.value,
        active: active.value,
        difficulty: difficulty.value,
        drafts: drafts.value,
        teacher: teacher.value,

        story: story.value,
      }),
    );
  }
  if (!practice)
    watch(
      [
        progress,
        voiceCues,
        flight,
        ended,
        scene,
        active,
        difficulty,
        drafts,
        teacher,

        story,
        resumeScene,
      ],
      retrySave,
    );
  function saveDraft(value: Draft) {
    drafts.value = {
      ...drafts.value,
      [draftKey(active.value, difficulty.value)]: value,
    };
  }
  function restartMission() {
    const key = draftKey(active.value, difficulty.value);
    const values = { ...drafts.value };
    delete values[key];
    drafts.value = values;
    attempt.value++;
  }
  function setDifficulty(value: PlayableDifficulty) {
    difficulty.value = value;
  }
  function setAudio(channel: AudioChannel, enabled: boolean) {
    try {
      localStorage.setItem(audioKey(channel), String(enabled));
      if (channel === "effects")
        localStorage.setItem(
          audioKey("voice"),
          String(teacher.value.audio.voice),
        );
    } catch {
      /* Local storage is optional. */
    }
    teacher.value = {
      ...teacher.value,
      audio: { ...teacher.value.audio, [channel]: enabled },
    };
  }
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
    if (active.value !== id || scene.value !== "workspace")
      difficulty.value = "basic";
    active.value = id;
    scene.value = next;
    return true;
  }
  function send(event: SceneEvent) {
    if (!practice && scene.value === "cover" && event === "start")
      resetClassroom();
    scene.value = transition(scene.value, event, practice);
  }

  function complete(level: LevelId, reward: Reward) {
    progress.value = grantReward(progress.value, level, reward);
  }

  function resumeClassroom() {
    if (!practice && resumeScene.value !== "cover")
      scene.value = resumeScene.value;
    else if (!practice)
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
    else if (hasAllGems(progress.value.earnedGems)) send("boardShip");
  }

  // Teacher replays use temporary slots. Keep the successful flight in the save.
  const replay = ref(freshFlight());
  const launchFlight = computed({
    get: () => (flight.value.phase === "success" ? replay.value : flight.value),
    set: (next) => {
      if (flight.value.phase === "success") replay.value = next;
      else flight.value = next;
    },
  });
  watch(
    scene,
    (next) => {
      if (next === "launch" && flight.value.phase === "success")
        replay.value = freshFlight();
    },
    { immediate: true, flush: "sync" },
  );

  function equip(gem: GemId) {
    if (scene.value === "launch" && hasAllGems(progress.value.earnedGems))
      launchFlight.value = installGem(
        launchFlight.value,
        progress.value.earnedGems,
        gem,
      );
  }

  function launch() {
    if (scene.value === "launch" && hasAllGems(progress.value.earnedGems))
      launchFlight.value = startFlight(
        launchFlight.value,
        progress.value.earnedGems,
      );
  }

  function flightEvent(event: "ignite" | "finish" | "skip") {
    if (scene.value !== "launch") return;
    const next = advanceFlight(launchFlight.value, event);
    launchFlight.value = next;
    if (next.phase === "success") {
      naturalLanding.value = event === "finish";
      send("land");
    }
  }

  function assistMission(level: LevelId) {
    if (progress.value.results[level] === "completed") return;
    progress.value = {
      ...progress.value,
      results: { ...progress.value.results, [level]: "assisted" },
    };
  }
  function goTeacher(
    target: "cover" | "story" | "map" | "launch" | "celebration",
  ) {
    if (target === "celebration" && flight.value.phase !== "success")
      return false;
    if (target === "launch") {
      if (launchFlight.value.phase !== "loading")
        launchFlight.value = { ...launchFlight.value, phase: "loading" };
    }
    if (
      scene.value === "launch" &&
      target !== "launch" &&
      flight.value.phase !== "success"
    )
      flight.value = { ...flight.value, phase: "loading" };
    scene.value = target;
    return true;
  }
  function fillEnergy() {
    if (practice) return;
    for (const id of levelOrder) complete(id, levels[id].basic.reward);
    flight.value = { ...flight.value, assisted: [] };
  }
  function prepareTeacherFinale() {
    if (practice) return;
    if (flight.value.phase === "success") {
      goTeacher("celebration");
      return;
    }
    for (const id of levelOrder) {
      if (!progress.value.results[id]) skipForClassroom(id);
      authorizeAssistance(id);
    }
    goTeacher("launch");
    // Only a confirmed celebration shortcut may use assisted energy.
    const earned = progress.value.earnedGems;
    const filled = energyGems.reduce(
      (state, gem) => installGem(state, earned, gem),
      flight.value,
    );
    flight.value = startFlight(filled, earned);
    flightEvent("skip");
  }
  function resetClassroom() {
    voiceCues.value = [];
    naturalLanding.value = false;
    progress.value = freshProgress();
    flight.value = freshFlight();
    replay.value = freshFlight();
    ended.value = false;
    drafts.value = {};
    const defaults = defaultTeacher();
    teacher.value = {
      ...defaults,
      audio: { ...teacher.value.audio },
    };

    story.value = 0;
    active.value = "training";
    difficulty.value = "basic";
    scene.value = "cover";
    resumeScene.value = "cover";
    attempt.value++;
  }

  function endClass() {
    if (scene.value !== "celebration" || flight.value.phase !== "success")
      return;
    ended.value = true;
    send("endClass");
  }

  return {
    voiceCues,
    naturalLanding,
    scene,
    difficulty,
    story,
    draft,
    hasSaved,
    attempt,

    saveIssue: storage.issue,
    retrySave,
    saveDraft,
    restartMission,
    setDifficulty,
    setAudio,
    assistMission,
    goTeacher,
    fillEnergy,
    prepareTeacherFinale,
    resetClassroom,
    progress,
    flight,
    launchFlight,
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
    skipForClassroom,
    resumeClassroom,
  };
});
