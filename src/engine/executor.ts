import type {
  Direction,
  GridMap,
  Instruction,
  Position,
  Program,
  ProgramPath,
  SignalColor,
  SignalStates,
  RobotState,
  RunStatus,
} from "../domain/model";

export type MovementCommand = "forward" | "turnLeft" | "turnRight";
export type Collision = "boundary" | "obstacle" | "closedGate" | "unminedOre";
interface RepeatContext {
  iteration: number;
  total: number;
}
interface Frame {
  readonly program: Program;
  readonly index: number;
  readonly prefix: ProgramPath;
  readonly repeat?: RepeatContext;
  readonly branch?: "then" | "otherwise";
}
export interface ExecutionLocation {
  readonly path: ProgramPath;
  readonly loops: readonly RepeatContext[];
  readonly branches: readonly ("then" | "otherwise")[];
}
export type ExecutionEvent =
  | {
      type: "moved" | "turned";
      index: number;
      from: RobotState;
      to: RobotState;
    }
  | { type: "collision"; index: number; at: Position; reason: Collision }
  | { type: "unsupported"; index: number; instruction: Instruction["kind"] }
  | { type: "finished"; status: "success" | "incomplete" }
  | { type: "repeat"; count: number }
  | { type: "branch"; matched: boolean }
  | { type: "wait" | "halt" }
  | { type: "mined" | "emptyOre"; at: Position }
  | { type: "invalidRepeat"; count: number }
  | { type: "stepLimit"; limit: number }
  | { type: "signal"; id: string; color: SignalColor };

export interface ExecutionState {
  readonly robot: RobotState;
  readonly status: RunStatus;
  readonly program: Program;
  readonly nextIndex: number;
  readonly currentIndex: number | null;
  readonly events: readonly ExecutionEvent[];
  readonly frames: readonly Frame[];
  readonly location: ExecutionLocation | null;
  readonly steps: number;
  readonly mined: readonly string[];
  readonly signals: SignalStates;
}

interface Board {
  readonly map: GridMap;
  readonly start: RobotState;
  readonly goal: Position;
  readonly signals?: SignalStates;
  readonly maxSteps?: number;
}
const directions = ["north", "east", "south", "west"] as const;
const offsets: Record<Direction, Position> = {
  north: { x: 0, y: -1 },
  east: { x: 1, y: 0 },
  south: { x: 0, y: 1 },
  west: { x: -1, y: 0 },
};
const samePosition = (a: Position, b: Position) => a.x === b.x && a.y === b.y;

export function isInside(map: GridMap, at: Position) {
  return (
    Number.isInteger(at.x) &&
    Number.isInteger(at.y) &&
    at.x >= 0 &&
    at.x < map.columns &&
    at.y >= 0 &&
    at.y < map.rows
  );
}

export function createExecutor(board: Board) {
  const { map, start, goal } = board;
  const limit = board.maxSteps ?? 200;
  if (!Number.isSafeInteger(limit) || limit < 1)
    throw new Error("Invalid step limit");
  const front = ({ direction, position }: RobotState) => ({
    x: position.x + offsets[direction].x,
    y: position.y + offsets[direction].y,
  });
  function obstruction(
    at: Position,
    signals: SignalStates,
  ): Collision | undefined {
    if (!isInside(map, at)) return "boundary";
    const cell = map.cells[at.y]?.[at.x];
    if (cell?.mechanism?.kind === "gate")
      return signals[cell.mechanism.id] === "green" ? undefined : "closedGate";
    return cell?.walkable ? undefined : "obstacle";
  }

  // Frames are created lazily, so a repeat never expands into a large queue.
  function normalize(frames: Frame[]): Frame[] {
    while (frames.length) {
      const frame = frames.at(-1)!;
      if (frame.index < frame.program.length) break;
      if (frame.repeat && frame.repeat.iteration < frame.repeat.total) {
        frames[frames.length - 1] = {
          ...frame,
          index: 0,
          repeat: { ...frame.repeat, iteration: frame.repeat.iteration + 1 },
        };
        break;
      }
      frames.pop();
    }
    return frames;
  }
  if (
    map.cells.length !== map.rows ||
    map.cells.some((row) => row.length !== map.columns) ||
    !isInside(map, start.position) ||
    !isInside(map, goal) ||
    !map.cells[start.position.y]?.[start.position.x]?.walkable ||
    !map.cells[goal.y]?.[goal.x]?.walkable
  )
    throw new Error("Invalid board or start/goal");

  function fresh(
    program: Program,
    signals = board.signals ?? {},
  ): ExecutionState {
    const snapshot = [...program];
    return {
      robot: start,
      status: "idle",
      program: snapshot,
      nextIndex: 0,
      currentIndex: null,
      events: [],
      location: null,
      steps: 0,
      mined: [],
      frames: [{ program: snapshot, index: 0, prefix: [] }],
      signals: { ...signals },
    };
  }

  function execute(
    state: ExecutionState,
    instruction: Instruction,
    index: number,
    mode: "idle" | "running" | "paused",
  ): ExecutionState {
    const from = state.robot;
    const base = { ...state, currentIndex: index };
    let to = from;
    let mined = state.mined;
    let miningEvent: ExecutionEvent | undefined;
    if (instruction.kind === "forward") {
      const at = front(from);
      const { x, y } = from.position;
      const reason =
        map.cells[y]?.[x]?.ore && !mined.includes(`${x},${y}`)
          ? "unminedOre"
          : obstruction(at, state.signals);
      if (reason)
        return {
          ...base,
          status: "blocked",
          events: [{ type: "collision", index, at, reason }],
        };
      to = { ...from, position: at };
    } else if (
      instruction.kind === "turnLeft" ||
      instruction.kind === "turnRight"
    ) {
      const quarter = instruction.kind === "turnRight" ? 1 : 3;
      const direction =
        directions[
          (directions.indexOf(from.direction) + quarter) % directions.length
        ]!;
      to = { ...from, direction };
    } else if (instruction.kind === "mine") {
      const { x, y } = from.position;
      const key = `${x},${y}`;
      const available = map.cells[y]?.[x]?.ore && !mined.includes(key);
      if (available) mined = [...mined, key];
      miningEvent = {
        type: available ? "mined" : "emptyOre",
        at: from.position,
      };
    } else {
      return {
        ...base,
        status: "unsupported",
        events: [{ type: "unsupported", index, instruction: instruction.kind }],
      };
    }

    const nextIndex =
      mode === "idle"
        ? index + 1
        : (state.frames[0]?.index ?? state.program.length);
    const events: ExecutionEvent[] = miningEvent
      ? [miningEvent]
      : [
          {
            type: instruction.kind === "forward" ? "moved" : "turned",
            from,
            to,
            index,
          },
        ];
    let status: RunStatus = mode;
    const oreRemaining = map.cells.some((row, y) =>
      row.some((cell, x) => cell.ore && !mined.includes(`${x},${y}`)),
    );
    if (samePosition(to.position, goal) && !oreRemaining) status = "success";
    else if (mode !== "idle" && !state.frames.length) status = "incomplete";
    if (status === "success" || status === "incomplete")
      events.push({ type: "finished", status });
    return { ...base, robot: to, nextIndex, status, events, mined };
  }

  function advance(
    state: ExecutionState,
    mode: "running" | "paused",
  ): ExecutionState {
    const frame = state.frames.at(-1);
    const instruction = frame?.program[frame.index];
    if (!frame || !instruction)
      return {
        ...state,
        status: "incomplete",
        events: [{ type: "finished", status: "incomplete" }],
      };
    const path = [...frame.prefix, frame.index];
    const index = path[0] as number;
    const location = {
      path,
      loops: state.frames.flatMap((entry) =>
        entry.repeat ? [entry.repeat] : [],
      ),
      branches: state.frames.flatMap((entry) =>
        entry.branch ? [entry.branch] : [],
      ),
    };
    const positioned = { ...state, location, currentIndex: index };
    if (state.steps >= limit)
      return {
        ...positioned,
        status: "limit",
        events: [{ type: "stepLimit", limit }],
      };

    const frames = [
      ...state.frames.slice(0, -1),
      { ...frame, index: frame.index + 1 },
    ];
    let event: ExecutionEvent;
    if (instruction.kind === "repeat") {
      if (
        !Number.isSafeInteger(instruction.count) ||
        instruction.count < 1 ||
        instruction.body.length === 0
      )
        return {
          ...positioned,
          status: "invalid",
          events: [{ type: "invalidRepeat", count: instruction.count }],
        };
      frames.push({
        program: instruction.body,
        index: 0,
        prefix: [...path, "body"],
        repeat: { iteration: 1, total: instruction.count },
      });
      event = { type: "repeat", count: instruction.count };
    } else if (instruction.kind === "if") {
      const condition = instruction.condition;
      const matched =
        condition.kind === "signalIs"
          ? state.signals[condition.signalId] === condition.color
          : !obstruction(front(state.robot), state.signals);
      const branch = matched ? "then" : "otherwise";
      frames.push({
        program: instruction[branch],
        index: 0,
        prefix: [...path, branch],
        branch,
      });
      event = { type: "branch", matched };
    } else if (instruction.kind === "wait" || instruction.kind === "halt") {
      return {
        ...positioned,
        frames: normalize(frames),
        steps: state.steps + 1,
        status: instruction.kind === "wait" ? "waiting" : "stopped",
        events: [{ type: instruction.kind }],
      };
    } else {
      return execute(
        { ...positioned, frames: normalize(frames), steps: state.steps + 1 },
        instruction,
        index,
        mode,
      );
    }
    const remaining = normalize(frames);
    return {
      ...positioned,
      frames: remaining,
      nextIndex: remaining[0]?.index ?? state.program.length,
      steps: state.steps + 1,
      status: remaining.length ? mode : "incomplete",
      events: remaining.length
        ? [event]
        : [event, { type: "finished", status: "incomplete" }],
    };
  }

  return {
    initial: fresh,
    reset: (state: ExecutionState) => fresh(state.program, state.signals),
    run(state: ExecutionState): ExecutionState {
      if (state.status === "running" || state.status === "paused") return state;
      const next = fresh(state.program, state.signals);
      return next.program.length
        ? { ...next, status: "running" }
        : advance(next, "running");
    },
    tick: (state: ExecutionState) =>
      state.status === "running" ? advance(state, "running") : state,
    step(state: ExecutionState) {
      if (state.status === "idle") return advance(state, "paused");
      return state.status === "paused" ? advance(state, "paused") : state;
    },
    pause: (state: ExecutionState): ExecutionState =>
      state.status === "running"
        ? { ...state, status: "paused", events: [] }
        : state,
    resume: (state: ExecutionState): ExecutionState =>
      state.status === "paused"
        ? { ...state, status: "running", events: [] }
        : state,
    stop: (state: ExecutionState): ExecutionState =>
      state.status === "running" || state.status === "paused"
        ? { ...state, status: "stopped", events: [] }
        : state,
    setSignal(
      state: ExecutionState,
      id: string,
      color: SignalColor,
    ): ExecutionState {
      if (
        state.status === "running" ||
        state.status === "paused" ||
        !Object.hasOwn(state.signals, id)
      )
        return state;
      return {
        ...fresh(state.program, { ...state.signals, [id]: color }),
        events: [{ type: "signal", id, color }],
      };
    },
    immediate(state: ExecutionState, kind: MovementCommand) {
      if (state.status !== "idle" && state.status !== "blocked") return state;
      return execute(state, { kind }, state.nextIndex, "idle");
    },
  };
}
