import { describe, expect, it } from "vitest";
import type {
  Direction,
  GridMap,
  Program,
  RobotState,
} from "../../src/domain/model";
import { createExecutor } from "../../src/engine/executor";
import { levels } from "../../src/levels/catalog";
import { assets } from "../../src/resources/catalog";
import { grantReward } from "../../src/domain/rewards";

const cell = { tile: "training.floor" as const, walkable: true };
const board: GridMap = {
  rows: 3,
  columns: 3,
  cells: [
    [cell, cell, cell],
    [cell, cell, cell],
    [cell, cell, cell],
  ],
};
const center = { x: 1, y: 1 };
const goal = { x: 2, y: 2 };
const F = { kind: "forward" } as const;
const L = { kind: "turnLeft" } as const;
const R = { kind: "turnRight" } as const;
function example(
  direction: Direction = "east",
  map = board,
  start: RobotState["position"] = center,
) {
  return createExecutor({ map, start: { position: start, direction }, goal });
}

describe("pure executor", () => {
  it.each([
    ["north", { x: 1, y: 0 }, "west", "east"],
    ["east", { x: 2, y: 1 }, "north", "south"],
    ["south", { x: 1, y: 2 }, "east", "west"],
    ["west", { x: 0, y: 1 }, "south", "north"],
  ] as const)(
    "moves and rotates from %s",
    (direction, position, left, right) => {
      const engine = example(direction),
        initial = engine.initial([]);
      expect(engine.immediate(initial, F.kind).robot).toEqual({
        position,
        direction,
      });
      expect(engine.immediate(initial, L.kind).robot).toEqual({
        position: center,
        direction: left,
      });
      expect(engine.immediate(initial, R.kind).robot).toEqual({
        position: center,
        direction: right,
      });
    },
  );

  it.each(["turnLeft", "turnRight"] as const)(
    "four %s turns restore orientation",
    (command) => {
      const engine = example("north"),
        initial = engine.initial([]);
      const result = Array.from({ length: 4 }).reduce<typeof initial>(
        (state) => engine.immediate(state, command),
        initial,
      );
      expect(result.robot).toEqual(initial.robot);
    },
  );

  it("blocks boundaries, retains the program and does not advance after a collision", () => {
    const engine = example("north", board, { x: 0, y: 0 });
    const initial = engine.initial([F, R, F]);
    const blocked = engine.tick(engine.run(initial));
    expect(blocked.status).toBe("blocked");
    expect(blocked.robot).toEqual(initial.robot);
    expect(blocked.currentIndex).toBe(0);
    expect(blocked.program).toEqual(initial.program);
    expect(blocked.events).toEqual([
      { type: "collision", index: 0, at: { x: 0, y: -1 }, reason: "boundary" },
    ]);
    expect(engine.tick(blocked)).toBe(blocked);
    expect(engine.step(blocked)).toBe(blocked);
  });

  it("distinguishes an impassable cell and permits correcting an immediate action", () => {
    const map = {
      ...board,
      cells: [
        [cell, cell, cell],
        [cell, cell, { ...cell, walkable: false }],
        [cell, cell, cell],
      ],
    };
    const engine = example("east", map);
    const blocked = engine.immediate(engine.initial([]), "forward");
    expect(blocked.status).toBe("blocked");
    expect(blocked.events[0]).toMatchObject({ reason: "obstacle" });
    expect(engine.immediate(blocked, "turnRight").robot.direction).toBe(
      "south",
    );
  });

  it("executes in order and halts on success even if the program has more instructions", () => {
    const engine = example(),
      initial = engine.initial([F, R, F, R]);
    const first = engine.tick(engine.run(initial));
    expect(first.currentIndex).toBe(0);
    expect(first.robot.position).toEqual({ x: 2, y: 1 });
    const second = engine.tick(first);
    expect(second.robot.direction).toBe("south");
    const third = engine.tick(second);
    expect(third.status).toBe("success");
    expect(third.robot.position).toEqual(goal);
    expect(third.events.at(-1)).toEqual({
      type: "finished",
      status: "success",
    });
    expect(engine.tick(third)).toBe(third);
  });

  it("supports pause, single step, resume, stop, restart and a program-preserving reset", () => {
    const engine = example(),
      initial = engine.initial([F, R, F]);
    const running = engine.tick(engine.run(initial));
    const paused = engine.pause(running);
    expect(engine.tick(paused)).toBe(paused);
    const stepped = engine.step(paused);
    expect(stepped).toMatchObject({
      status: "paused",
      currentIndex: 1,
      nextIndex: 2,
    });
    const resumed = engine.resume(stepped);
    expect(engine.tick(resumed).status).toBe("success");
    const stopped = engine.stop(resumed);
    expect(stopped).toMatchObject({ status: "stopped", robot: stepped.robot });
    expect(engine.tick(stopped)).toBe(stopped);
    expect(engine.run(stopped)).toMatchObject({
      status: "running",
      robot: initial.robot,
      nextIndex: 0,
    });
    expect(engine.reset(stopped)).toEqual(initial);
    expect(engine.step(initial)).toMatchObject({
      status: "paused",
      currentIndex: 0,
    });
  });

  it.each([{ program: [] }, { program: [F] }, { program: [L, F] }])(
    "reports exhaustion before the goal: $program",
    ({ program }) => {
      const engine = example();
      let state = engine.run(engine.initial(program));
      while (state.status === "running") state = engine.tick(state);
      expect(state.status).toBe("incomplete");
      expect(state.program).toEqual(program);
    },
  );

  it("steps through nested repeats, pauses, resumes and resets their cursor", () => {
    const engine = example("north");
    const program: Program = [
      {
        kind: "repeat",
        count: 2,
        body: [{ kind: "repeat", count: 2, body: [R] }],
      },
    ];
    const initial = engine.initial(program);
    const outer = engine.step(initial);
    expect(outer.location?.path).toEqual([0]);
    const inner = engine.step(outer);
    expect(inner.location?.path).toEqual([0, "body", 0]);
    const turn = engine.step(inner);
    expect(turn.location).toMatchObject({
      path: [0, "body", 0, "body", 0],
      loops: [
        { iteration: 1, total: 2 },
        { iteration: 1, total: 2 },
      ],
    });
    expect(engine.tick(turn)).toBe(turn);
    const following = engine.tick(engine.resume(turn));
    expect(following.location?.loops.at(-1)?.iteration).toBe(2);
    expect(engine.stop(following).location).toEqual(following.location);
    expect(engine.reset(following)).toEqual(initial);
    expect(finish(engine, initial).robot.direction).toBe("north");
  });

  it("does not expand a huge repeat and counts compound entries against the step limit", () => {
    const engine = createExecutor({
      map: board,
      start: { position: center, direction: "north" },
      goal,
      maxSteps: 4,
    });
    const result = finish(
      engine,
      engine.initial([{ kind: "repeat", count: 1_000_000_000, body: [R] }]),
    );
    expect(result).toMatchObject({
      status: "limit",
      steps: 4,
      events: [{ type: "stepLimit", limit: 4 }],
    });
    expect(result.location?.loops[0]?.iteration).toBe(4);
  });

  it.each([
    { count: 0, body: [R] },
    { count: 1.5, body: [R] },
    { count: 2, body: [] },
  ])("reports invalid repeat: $count", ({ count, body }) => {
    const engine = example();
    expect(
      finish(engine, engine.initial([{ kind: "repeat", count, body }])),
    ).toMatchObject({ status: "invalid" });
  });

  it("halts deliberately without running later instructions", () => {
    const engine = example();
    const result = finish(engine, engine.initial([{ kind: "halt" }, F]));
    expect(result).toMatchObject({
      status: "stopped",
      currentIndex: 0,
      robot: { position: center },
      events: [{ type: "halt" }],
    });
    expect(engine.tick(result)).toBe(result);
  });

  it("checks closed gates and executes the same program under red and green", () => {
    const level = levels.checkpoint.basic,
      engine = createExecutor(level);
    const blocked = finish(engine, engine.initial([F, F, F]));
    expect(blocked.events[0]).toMatchObject({
      type: "collision",
      reason: "closedGate",
    });
    const before = engine.run(engine.initial(level.reference));
    expect(engine.setSignal(before, "main", "green")).toBe(before);
    const red = finish(engine, before);
    expect(red).toMatchObject({
      status: "incomplete",
      robot: {
        position: { x: level.start.position.x + 2, y: level.start.position.y },
      },
      location: { path: [0, "otherwise", 1] },
    });
    const green = engine.setSignal(red, "main", "green");
    expect(green.program).toEqual(red.program);
    expect(finish(engine, green)).toMatchObject({
      status: "success",
      robot: { position: level.goal },
      location: { branches: ["then"] },
    });
  });
});

function finish(
  engine: ReturnType<typeof createExecutor>,
  state: ReturnType<ReturnType<typeof createExecutor>["initial"]>,
) {
  let current = engine.run(state);
  for (let step = 0; step < 250 && current.status === "running"; step++)
    current = engine.tick(current);
  return current;
}

it("requires mining each ore and resets collected ore between attempts", () => {
  const level = levels.mine.basic,
    engine = createExecutor(level);
  const skipped = finish(
    engine,
    engine.initial(Array.from({ length: 6 }, () => F)),
  );
  expect(skipped.robot.position).toEqual({
    x: level.start.position.x + 2,
    y: level.start.position.y,
  });
  expect(skipped.status).toBe("blocked");
  expect(skipped.events[0]).toMatchObject({
    type: "collision",
    reason: "unminedOre",
  });
  const dig = { kind: "mine" } as const;
  let state = engine.run(engine.initial([F, F, dig, dig]));
  for (let i = 0; i < 4; i++) state = engine.tick(state);
  expect(state.mined).toHaveLength(1);
  expect(state.events[0]?.type).toBe("emptyOre");
  expect(engine.reset(state).mined).toEqual([]);
});

const cases = Object.values(levels).flatMap((pair) => Object.values(pair));
describe("level data", () => {
  it.each(cases)(
    "validates $id $difficulty with actual execution and indexed art",
    (level) => {
      if (level.id === "training" || level.id === "forest")
        expect(level.allowedCommands).toEqual([
          "forward",
          "turnLeft",
          "turnRight",
        ]);
      expect([level.map.columns, level.map.rows]).toEqual([8, 6]);
      for (const tile of level.map.cells.flat())
        expect(assets.has(`tiles/${tile.tile.replace(".", "/")}.png`)).toBe(
          true,
        );
      const engine = createExecutor(level);
      const program = level.reference;
      const state = finish(
        engine,
        engine.initial(program, level.signals && { main: "green" }),
      );
      expect(state.status).toBe("success");
      expect(state.currentIndex).toBe(program.length - 1);
      expect(state.robot.position).toEqual(level.goal);
      if (level.id === "checkpoint") {
        expect(finish(engine, engine.initial(program)).status).toBe(
          "incomplete",
        );
        expect(state.location?.branches).toEqual(["then"]);
      }
      if (level.id === "workshop") {
        const broken = finish(engine, engine.initial(level.initialProgram));
        expect(broken.status).toBe("blocked");
        expect(broken.currentIndex).toBe(3);
        expect(broken.program).toEqual(level.initialProgram);
      }
      if (level.mode === "immediate") {
        const immediate = level.reference.reduce(
          (state, command) =>
            command.kind === "forward" ||
            command.kind === "turnLeft" ||
            command.kind === "turnRight"
              ? engine.immediate(state, command.kind)
              : state,
          engine.initial([]),
        );
        expect(immediate.status).toBe("success");
      }
    },
  );

  it("records one gem and badge per level regardless of difficulty or replay", () => {
    const empty = {
      schemaVersion: 1 as const,
      results: {},
      earnedGems: [],
      installedGems: [],
      badges: [],
    };
    let progress: import("../../src/domain/model").GameProgress = empty;
    for (const { basic, advanced } of Object.values(levels)) {
      progress = grantReward(progress, basic.id, basic.reward);
      expect(grantReward(progress, advanced.id, advanced.reward)).toBe(
        progress,
      );
    }
    expect(progress.earnedGems).toEqual([
      "command",
      "sequence",
      "loop",
      "condition",
      "debug",
    ]);
    expect(progress.badges).toEqual(progress.earnedGems);
    expect(
      grantReward(empty, "forest", levels.forest.basic.reward).earnedGems,
    ).toEqual(["sequence"]);
  });
});
