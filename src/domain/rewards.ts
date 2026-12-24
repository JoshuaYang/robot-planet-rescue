import type { GameProgress, LevelId, Reward } from "./model";

export function grantReward(
  progress: GameProgress,
  level: LevelId,
  reward: Reward,
): GameProgress {
  if (progress.results[level] === "completed") return progress;
  return {
    ...progress,
    results: { ...progress.results, [level]: "completed" },
    earnedGems: [...new Set([...progress.earnedGems, reward.gem])],
    badges: [...new Set([...progress.badges, reward.badge])],
  };
}
