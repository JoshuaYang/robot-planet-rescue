import { setSpeaking } from "./voiceMotion";
import { resourceUrl } from "../resources/embedded";
import { Howl, Howler, type SoundSpriteDefinitions } from "howler";
import sprite from "./effects.json";

type Effect = keyof typeof sprite;
let bank: Howl | undefined;
let enabled = false;
let interacted = false;
const last = new Map<Effect, { time: number; id: number }>();
let lastCue = -Infinity;

// Only effects use Howler. Voices play through native media elements.
let speaker: HTMLAudioElement | undefined;
let ramp = 0;
function duckEffects(speaking: boolean) {
  if (!bank) return;
  cancelAnimationFrame(ramp);
  const from = Howler.volume();
  const target = speaking ? 0.38 : 1;
  const start = performance.now();
  const duration = speaking ? 55 : 260;
  function update() {
    const progress = Math.min(1, (performance.now() - start) / duration);
    Howler.volume(from + (target - from) * progress);
    if (progress < 1) ramp = requestAnimationFrame(update);
  }
  update();
}

export function trackVoice(clip: HTMLAudioElement) {
  clip.addEventListener("playing", () => {
    if (clip.paused || clip.ended) return;
    if (speaker !== clip) speaker?.pause();
    speaker = clip;
    setSpeaking(clip);
    duckEffects(true);
  });
  function release() {
    if (speaker !== clip) return;
    speaker = undefined;
    setSpeaking();
    duckEffects(false);
  }
  for (const event of ["pause", "ended", "error", "waiting"])
    clip.addEventListener(event, release);
  return clip;
}

export function stopEffects() {
  bank?.stop();
  last.clear();
}

export function setEffects(enabledNow: boolean) {
  enabled = enabledNow;
  if (!enabled) stopEffects();
}

export function playEffect(name: Effect, rate = 1, gain = 1) {
  if (
    !bank ||
    !enabled ||
    !interacted ||
    document.hidden ||
    bank.state() !== "loaded"
  )
    return;
  const now = performance.now();
  const prior = last.get(name);
  if (prior && now - prior.time < 85) return;
  if (name === "tap" && now - lastCue < 80) return;
  try {
    if (prior && bank.playing(prior.id)) bank.stop(prior.id);
    lastCue = now;
    const id = bank.play(name);
    bank.volume(0.72 * gain, id);
    last.set(name, { time: now, id });
    if (rate !== 1) bank.rate(rate, id);
  } catch {
    // A missing output device must not interrupt the lesson.
  }
}

function unlock() {
  interacted = true;
  const ctx = Howler.ctx;
  if (ctx?.state === "suspended") void ctx.resume().catch(() => {});
}

function buttonFeedback(event: MouseEvent) {
  const button =
    event.target instanceof Element && event.target.closest("button");
  if (
    !button ||
    button.disabled ||
    button.getAttribute("aria-disabled") === "true"
  )
    return;
  // Let action-specific cues from the same interaction take priority.
  playEffect("tap");
}

export function attachEffects() {
  try {
    const clips: SoundSpriteDefinitions = {};
    for (const [name, [offset, duration]] of Object.entries(sprite)) {
      if (offset !== undefined && duration) clips[name] = [offset, duration];
    }
    bank = new Howl({
      src: [resourceUrl("audio/effects.wav")],
      sprite: clips,
      volume: 0.72,
    });
  } catch {
    return;
  }
  document.addEventListener("pointerdown", unlock, true);
  document.addEventListener("keydown", unlock, true);
  document.addEventListener("click", unlock, true);
  document.addEventListener("click", buttonFeedback);
  document.addEventListener("visibilitychange", stopEffects);
  return () => {
    document.removeEventListener("pointerdown", unlock, true);
    document.removeEventListener("keydown", unlock, true);
    document.removeEventListener("click", unlock, true);
    document.removeEventListener("click", buttonFeedback);
    document.removeEventListener("visibilitychange", stopEffects);
    cancelAnimationFrame(ramp);
    speaker = undefined;
    setSpeaking();
    Howler.volume(1);
    bank?.unload();
    bank = undefined;
    interacted = false;
  };
}
