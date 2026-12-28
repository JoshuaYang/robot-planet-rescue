import { trackVoice } from "../services/audio";
import { onBeforeUnmount, ref, watch, type Ref } from "vue";
import { hasAllGems } from "../domain/flight";
import { levelOrder } from "../levels/catalog";
import { useSession } from "../stores/session";

// Allow a direct switch to advanced before the default introduction starts.
const basicIntroDelay = 800;
const sources = import.meta.glob<string>("../audio/classroom/*.mp3", {
  eager: true,
  query: "?url",
  import: "default",
});

export function useNarration(panel: Ref<boolean>) {
  const session = useSession();
  const hidden = ref(document.hidden);
  const visibility = () => {
    hidden.value = document.hidden;
  };
  document.addEventListener("visibilitychange", visibility);
  const countdown = new Map<string, HTMLAudioElement>();
  let current: HTMLAudioElement | undefined;
  let timer: number | undefined;
  let pending = false;
  function stop() {
    window.clearTimeout(timer);
    pending = false;
    current?.pause();
    current = undefined;
  }
  function resume() {
    const clip = current;
    if (!clip || pending || panel.value || hidden.value || clip.ended) return;
    void clip.play().catch(() => {
      // Autoplay policies and missing media must not block classroom actions.
      if (current === clip && !panel.value && !hidden.value) stop();
    });
  }
  function audio(name: string) {
    const url = sources[`../audio/classroom/${name}.mp3`];
    if (!url) return;
    const clip = trackVoice(new Audio(url));
    clip.dataset.voice = name;
    return clip;
  }
  function speak(name: string, delay = 0) {
    stop();
    if (!session.teacher.audio.voice) return;
    current = countdown.get(name) ?? audio(name);
    countdown.delete(name);
    if (!current) return;
    if (!delay) return resume();
    pending = true;
    timer = window.setTimeout(() => {
      pending = false;
      resume();
    }, delay);
  }
  function once(name: string, delay = 0, key = name) {
    if (session.voiceCues.includes(key)) return;
    session.voiceCues = [...session.voiceCues, key];
    speak(name, delay);
  }
  watch(
    () => session.teacher.audio.voice,
    (enabled) => {
      if (!enabled) stop();
    },
    { flush: "sync" },
  );
  watch([panel, hidden], () => {
    if (panel.value || hidden.value) current?.pause();
    else resume();
  });
  onBeforeUnmount(() => {
    document.removeEventListener("visibilitychange", visibility);
    stop();
  });

  const number = () => levelOrder.indexOf(session.active) + 1;
  watch(
    [() => session.scene, () => session.active, () => session.difficulty],
    ([scene], previous) => {
      stop();
      countdown.clear();
      if (scene === "workspace" && !session.draft) {
        const cue = `level-${number()}-${session.difficulty}`;
        if (
          session.difficulty === "basic" &&
          !session.voiceCues.includes(cue)
        ) {
          // Share the cancellation path for editing, navigation and mute.
          // A cancelled introduction remains available on returning to basic.
          timer = window.setTimeout(() => once(cue), basicIntroDelay);
        } else once(cue);
      } else if (scene === "launch") {
        for (const key of [
          "count-5",
          "count-4",
          "count-3",
          "count-2",
          "count-1",
          "liftoff",
        ]) {
          const clip = audio(key);
          if (clip) countdown.set(key, clip);
        }
      } else if (scene === "celebration" && (previous[0] || session.practice)) {
        once(
          session.naturalLanding || session.practice
            ? "victory"
            : "victory-short",
          800,
          "farewell",
        );
      }
    },
    { immediate: true },
  );
  watch(
    [() => session.scene, () => session.progress],
    ([scene, progress]) => {
      if (scene !== "map" || session.flight.phase === "success") return;
      if (hasAllGems(progress.earnedGems)) once("map-ready");
      else if (!progress.results.training) once("map-start");
    },
    { immediate: true },
  );

  return { stop, speak, reward: () => speak("reward-" + number(), 450) };
}
