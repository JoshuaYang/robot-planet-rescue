import { expect, it } from "vitest";
import {
  canEnter,
  freshProgress,
  restoreProgress,
  skipMission,
} from "../../src/domain/classroom";
import { grantReward } from "../../src/domain/rewards";
import { levels } from "../../src/levels/catalog";

it("unlocks the next mission after a teacher skip without awarding a gem", () => {
  const initial = freshProgress();
  expect(canEnter(initial, "forest")).toBe(false);
  const skipped = skipMission(initial, "training");
  expect(canEnter(skipped, "forest")).toBe(true);
  expect(canEnter(skipped, "mine")).toBe(false);
  expect(skipped.earnedGems).toEqual([]);
  const completed = grantReward(
    skipped,
    "training",
    levels.training.basic.reward,
  );
  expect(completed.earnedGems).toEqual(["command"]);
  expect(skipMission(completed, "training")).toBe(completed);
});

it("restores only supported results and derives real rewards from completed missions", () => {
  const restored = restoreProgress({
    schemaVersion: 1,
    results: {
      training: "completed",
      forest: "skipped",
      mine: "assisted",
      workshop: "bad",
    },
    earnedGems: ["debug"],
  });
  expect(restored.results).toEqual({
    training: "completed",
    forest: "skipped",
    mine: "assisted",
  });
  expect(restored.earnedGems).toEqual(["command"]);
  expect(restoreProgress({ schemaVersion: 2 })).toEqual(freshProgress());
});
