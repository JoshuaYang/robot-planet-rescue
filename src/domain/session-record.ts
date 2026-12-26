import type {
  Instruction,
  LevelId,
  Program,
  SignalColor,
  TeacherSettings,
} from "./model";
import type { PlayableDifficulty } from "../levels/catalog";
import { levelOrder } from "../levels/catalog";
import type { Scene } from "../scenes/machine";

export interface Draft {
  program: Program;
  signal?: SignalColor;
  demonstration: boolean;
}
export const defaultTeacher = (): TeacherSettings => ({
  difficulty: "basic",
  audio: { voice: true, effects: true },
});
export const draftKey = (id: LevelId, difficulty: PlayableDifficulty) =>
  `${id}:${difficulty}`;

export const PROGRAM_LIMIT = 500;
export function programSize(program: Program): number {
  return program.reduce(
    (sum, item) =>
      sum +
      1 +
      (item.kind === "repeat"
        ? programSize(item.body)
        : item.kind === "if"
          ? programSize(item.then) + programSize(item.otherwise)
          : 0),
    0,
  );
}
export function parseProgram(raw: unknown): Program | undefined {
  let budget = PROGRAM_LIMIT;
  function parse(input: unknown, depth: number): Program | undefined {
    if (!Array.isArray(input) || depth > 5 || input.length > budget) return;
    const program: Instruction[] = [];
    for (const value of input) {
      if (--budget < 0 || !value || typeof value !== "object") return;
      const { kind } = value;
      if (
        ["forward", "turnLeft", "turnRight", "mine", "wait", "halt"].includes(
          kind,
        )
      )
        program.push({ kind } as Instruction);
      else if (
        kind === "repeat" &&
        Number.isInteger(value.count) &&
        value.count >= 1 &&
        value.count <= 20
      ) {
        const body = parse(value.body, depth + 1);
        if (!body) return;
        program.push({ kind, count: value.count, body });
      } else if (kind === "if") {
        const test = value.condition;
        const then = parse(value.then, depth + 1),
          otherwise = parse(value.otherwise, depth + 1);
        if (!then || !otherwise || !test) return;
        if (test.kind === "frontIsClear")
          program.push({
            kind,
            condition: { kind: test.kind },
            then,
            otherwise,
          });
        else if (
          test.kind === "signalIs" &&
          test.signalId === "main" &&
          ["red", "green"].includes(test.color)
        )
          program.push({
            kind,
            condition: { kind: test.kind, signalId: "main", color: test.color },
            then,
            otherwise,
          });
        else return;
      } else return;
    }
    return program;
  }
  return parse(raw, 0);
}

export function restoreClassroomMeta(raw: unknown, launched: boolean) {
  const value =
    raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
  const record = (key: string) => {
    const nested = value[key];
    return nested && typeof nested === "object"
      ? (nested as Record<string, unknown>)
      : {};
  };
  const drafts: Record<string, Draft> = {};
  const storedDrafts = record("drafts");
  for (const id of levelOrder)
    for (const difficulty of ["basic", "advanced"] as const) {
      const key = draftKey(id, difficulty);
      const draft = storedDrafts[key] as Partial<Draft> | undefined;
      const program = parseProgram(draft?.program);
      if (program && draft)
        drafts[key] = {
          program,
          demonstration: draft.demonstration === true,
          signal:
            id === "checkpoint" &&
            (draft.signal === "red" || draft.signal === "green")
              ? draft.signal
              : undefined,
        };
    }
  const defaults = defaultTeacher();
  const settings = record("teacher");
  const audio = settings.audio as Partial<TeacherSettings["audio"]> | undefined;
  const teacher: TeacherSettings = {
    ...defaults,
    audio: {
      voice:
        typeof audio?.voice === "boolean" ? audio.voice : defaults.audio.voice,
      effects:
        typeof audio?.effects === "boolean"
          ? audio.effects
          : defaults.audio.effects,
    },
  };
  function sceneOf(key: string): Scene {
    const scene = value[key];
    if (
      scene === "story" ||
      scene === "map" ||
      scene === "workspace" ||
      scene === "launch"
    )
      return scene;
    if (launched && (scene === "celebration" || scene === "ended"))
      return scene;
    return "cover";
  }
  return {
    active: levelOrder.find((id) => id === value.active) ?? "training",
    difficulty:
      value.difficulty === "advanced"
        ? ("advanced" as const)
        : ("basic" as const),
    story:
      typeof value.story === "number" && Number.isInteger(value.story)
        ? Math.min(3, Math.max(0, value.story))
        : 0,
    scene: sceneOf("scene"),
    resumeScene: sceneOf("resumeScene"),
    drafts,
    teacher,
  };
}
