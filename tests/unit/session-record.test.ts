import { expect, it } from "vitest";
import {
  parseProgram,
  programSize,
  restoreClassroomMeta,
} from "../../src/domain/session-record";

it("validates saved programs, preserving legal nested instructions", () => {
  const program = [{ kind: "repeat", count: 2, body: [{ kind: "forward" }] }];
  expect(parseProgram(program)).toEqual(program);
  expect(
    parseProgram([{ kind: "repeat", count: 999, body: [] }]),
  ).toBeUndefined();
  expect(parseProgram([{ kind: "unknown" }])).toBeUndefined();
  expect(
    parseProgram(Array.from({ length: 501 }, () => ({ kind: "forward" }))),
  ).toBeUndefined();
});
it("loads safe defaults and ignores retired settings", () => {
  const restored = restoreClassroomMeta(
    {
      scene: "celebration",
      difficulty: "advanced",
      active: "forest",
      story: 99,
      clock: { phase: "running", elapsed: 84 },
      teacher: { speed: 2, audio: { voice: false, music: true } },
      drafts: {
        "forest:advanced": {
          program: [{ kind: "forward" }],
          demonstration: true,
        },
        "mine:basic": { program: [null] },
      },
    },
    false,
  );
  expect(restored).toMatchObject({
    scene: "cover",
    active: "forest",
    difficulty: "advanced",
    story: 3,
  });
  expect(Object.keys(restored.drafts)).toEqual(["forest:advanced"]);
  expect(restored).not.toHaveProperty("clock");
  expect(restored.teacher).toEqual({
    difficulty: "basic",
    audio: { voice: false, effects: true },
  });
});

it("counts containers and both branches against the same draft budget", () => {
  const body = Array.from({ length: 497 }, () => ({
    kind: "forward" as const,
  }));
  const program = [
    {
      kind: "if" as const,
      condition: { kind: "frontIsClear" as const },
      then: [{ kind: "repeat" as const, count: 2, body }],
      otherwise: [{ kind: "turnLeft" as const }],
    },
  ];
  expect(programSize(program)).toBe(500);
  expect(parseProgram(program)).toEqual(program);
  body.push({ kind: "forward" });
  expect(parseProgram(program)).toBeUndefined();
});
