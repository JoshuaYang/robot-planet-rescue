// Domain contracts remain usable in Node and in the future execution engine.
export type LevelId =
  "training" | "forest" | "mine" | "checkpoint" | "workshop";
export type Direction = "north" | "east" | "south" | "west";
export interface Position {
  readonly x: number;
  readonly y: number;
}
export type PrimitiveCommand =
  "forward" | "turnLeft" | "turnRight" | "mine" | "wait" | "halt";
export type Condition =
  | {
      readonly kind: "signalIs";
      readonly signalId: string;
      readonly color: "red" | "green";
    }
  | { readonly kind: "frontIsClear" };
export type Instruction =
  | { readonly kind: PrimitiveCommand }
  | { readonly kind: "repeat"; readonly count: number; readonly body: Program }
  | {
      readonly kind: "if";
      readonly condition: Condition;
      readonly then: Program;
      readonly otherwise: Program;
    };
export type Program = readonly Instruction[];
export type TileId = `${LevelId}.${string}`;
export interface TileCell {
  readonly tile: TileId;
  readonly walkable: boolean;
  readonly scenery?: boolean;
  readonly ore?: boolean;
  readonly mechanism?:
    | { readonly kind: "gate" | "signal"; readonly id: string }
    | { readonly kind: "repair" };
  readonly rotation?: 0 | 90 | 180 | 270;
}
export interface GridMap {
  readonly rows: number;
  readonly columns: number;
  readonly cells: readonly (readonly TileCell[])[];
}
export interface RobotState {
  readonly position: Position;
  readonly direction: Direction;
}
export type GemId = "command" | "sequence" | "loop" | "condition" | "debug";
export type BadgeId = GemId | "hero";
export interface Reward {
  readonly gem: GemId;
  readonly badge: BadgeId;
}
export type Difficulty = "basic" | "advanced" | "challenge";
export type SignalColor = "red" | "green";
export type SignalStates = Readonly<Record<string, SignalColor>>;
export type ProgramPath = readonly (number | "body" | "then" | "otherwise")[];

export interface LevelDefinition {
  readonly id: LevelId;
  readonly title: string;
  readonly difficulty: Difficulty;
  readonly mode: "immediate" | "program";
  readonly map: GridMap;
  readonly start: RobotState;
  readonly goal: Position;
  readonly allowedCommands: readonly Instruction["kind"][];
  readonly initialProgram: Program;
  readonly reward: Reward;
  readonly signals?: SignalStates;
  readonly maxSteps?: number;
}
export type RunStatus =
  | "idle"
  | "running"
  | "paused"
  | "success"
  | "blocked"
  | "incomplete"
  | "stopped"
  | "unsupported"
  | "waiting"
  | "limit"
  | "invalid";
export type Completion = "completed" | "assisted" | "skipped";
export interface GameProgress {
  readonly schemaVersion: 1;
  readonly results: Readonly<Partial<Record<LevelId, Completion>>>;
  readonly earnedGems: readonly GemId[];
  readonly installedGems: readonly GemId[];
  readonly badges: readonly BadgeId[];
}
export type AudioChannel = "voice" | "effects" | "music";
export interface TeacherSettings {
  readonly difficulty: Difficulty;
  readonly speed: 0.5 | 1 | 1.5 | 2;
  readonly audio: Readonly<Record<AudioChannel, boolean>>;
}
export type TeacherAction =
  | { readonly type: "selectLevel"; readonly level: LevelId }
  | {
      readonly type:
        "step" | "showHint" | "showAnswer" | "skipStory" | "skipLevel";
    }
  | { readonly type: "reset"; readonly scope: "robot" | "level" | "session" };
