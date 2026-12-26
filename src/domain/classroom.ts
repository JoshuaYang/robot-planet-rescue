import { levelOrder, levels } from "../levels/catalog";
import type { Completion, GameProgress, LevelId } from "./model";
import { grantReward } from "./rewards";

export function freshProgress(): GameProgress {
  return {
    schemaVersion: 1,
    results: {},
    earnedGems: [],
    installedGems: [],
    badges: [],
  };
}

export function canEnter(progress: GameProgress, id: LevelId) {
  const index = levelOrder.indexOf(id);
  return (
    Boolean(progress.results[id]) ||
    levelOrder.slice(0, index).every((prior) => progress.results[prior])
  );
}

export function skipMission(progress: GameProgress, id: LevelId): GameProgress {
  if (progress.results[id]) return progress;
  return { ...progress, results: { ...progress.results, [id]: "skipped" } };
}

export function restoreProgress(raw: unknown): GameProgress {
  let progress = freshProgress();
  if (
    !raw ||
    typeof raw !== "object" ||
    !("schemaVersion" in raw) ||
    raw.schemaVersion !== 1 ||
    !("results" in raw) ||
    !raw.results ||
    typeof raw.results !== "object"
  )
    return progress;
  const results = raw.results as Partial<Record<LevelId, Completion>>;
  for (const id of levelOrder) {
    if (results[id] === "completed")
      progress = grantReward(progress, id, levels[id].basic.reward);
    else if (results[id] === "skipped" || results[id] === "assisted")
      progress = {
        ...progress,
        results: { ...progress.results, [id]: results[id] },
      };
  }
  return progress;
}
