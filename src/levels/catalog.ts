import type {
  Direction,
  LevelDefinition,
  LevelId,
  Program,
  Instruction,
  Position,
  TileCell,
} from "../domain/model";
export type PlayableLevel = LevelId;
export type PlayableDifficulty = "basic" | "advanced";
export const commands = {
  forward: { label: "前进一步" },
  turnLeft: { label: "向左转" },
  turnRight: { label: "向右转" },
  repeat: { label: "重复执行" },
  if: { label: "如果红灯 / 如果绿灯" },
  mine: { label: "挖矿" },
  wait: { label: "等待" },
  halt: { label: "停止程序" },
} as const;
const allowed = ["forward", "turnLeft", "turnRight"] as const;
const moves = { F: "forward", L: "turnLeft", R: "turnRight" } as const;

const themes = {
  training: {
    title: "指令训练基地",
    mode: "immediate",
    reward: { gem: "command", badge: "command" },
    badgeName: "指令小达人",
    recap: "前进一步是朝小布面朝的方向走。转弯时，小布留在原来的格子。",
    tiles: {
      ".": ["floor", true],
      S: ["start", true],
      G: ["goal", true],
      "#": ["crate", false],
      W: ["wall", false],
    },
  },
  forest: {
    title: "迷宫森林",
    mode: "program",
    reward: { gem: "sequence", badge: "sequence" },
    badgeName: "路线规划师",
    recap: "小布会按顺序执行每一条指令。换个顺序，路线也可能改变。",
    tiles: {
      ".": ["grass", true],
      S: ["start", true],
      G: ["goal", true],
      "#": ["bush", false],
      T: ["tree", false],
      O: ["rock", false],
    },
  },
  mine: {
    title: "能量矿洞",
    mode: "program",
    reward: { gem: "loop", badge: "loop" },
    badgeName: "循环小高手",
    recap: "用重复积木，可以把一段相同的动作写一次，再做很多次。",
    tiles: {
      ".": ["rock-floor", true],
      S: ["start", true],
      G: ["goal", true],
      "#": ["rock-wall", false],
      O: ["gold-ore", false],
      C: ["gold-ore", true],
      X: ["gold-ore", true],
    },
  },
  checkpoint: {
    title: "智能关卡",
    mode: "program",
    reward: { gem: "condition", badge: "condition" },
    badgeName: "智能判断家",
    recap: "先检查条件，再决定走哪个分支。绿灯可以前进，红灯要等。",
    tiles: {
      ".": ["floor", true],
      S: ["start", true],
      G: ["goal", true],
      "#": ["wall", false],
      "~": ["floor", false],
      D: ["door-closed", false],
      T: ["light-red", false],
    },
  },
  workshop: {
    title: "程序维修站",
    mode: "program",
    reward: { gem: "debug", badge: "debug" },
    badgeName: "程序维修师",
    recap: "出错很正常。先找到出错的位置，再改一改、重新验证。",
    tiles: {
      ".": ["floor", true],
      S: ["start", true],
      G: ["goal", true],
      "#": ["crate", false],
      "~": ["floor", false],
      M: ["machine-broken", false],
    },
  },
} as const;

export interface TeachingLevel extends LevelDefinition {
  readonly id: PlayableLevel;
  readonly difficulty: PlayableDifficulty;
  readonly task: string;
  readonly hint: string;
  readonly badgeName: string;
  readonly recap: string;
  readonly reference: Program;
}

function defineLevel(
  id: PlayableLevel,
  difficulty: PlayableDifficulty,
  layout: readonly string[],
  direction: Direction,
  solution: readonly (keyof typeof moves | Instruction)[],
  task: string,
  hint: string,
  initialProgram: Program = [],
): TeachingLevel {
  const theme = themes[id];
  const tiles: Readonly<Record<string, readonly [string, boolean]>> =
    theme.tiles;
  const starts: Position[] = [],
    goals: Position[] = [];
  const width = layout[0]?.length ?? 0;
  if (
    width > 8 ||
    layout.length > 6 ||
    layout.some((row) => row.length !== width)
  )
    throw new Error(`Invalid layout: ${id}/${difficulty}`);
  const left = Math.floor((8 - width) / 2);
  const top = Math.floor((6 - layout.length) / 2);
  const scenery = {
    training: ".",
    forest: "T",
    mine: "O",
    checkpoint: "~",
    workshop: "~",
  }[id];
  const canvas = Array.from({ length: 6 }, (_, y) =>
    Array.from(
      { length: 8 },
      (_, x) =>
        layout[y - top]?.[x - left] ??
        (id === "training" || scenery === "~" || (x * 2 + y * 3) % 7 === 0
          ? scenery
          : "#"),
    ).join(""),
  );
  const cells = canvas.map((row, y) =>
    Array.from(row, (glyph, x): TileCell => {
      if (glyph === "S") starts.push({ x, y });
      if (glyph === "G" || glyph === "X") goals.push({ x, y });
      const tile = tiles[glyph];
      if (!tile) throw new Error(`Unknown level glyph: ${glyph}`);
      const mechanism =
        id === "checkpoint" && (glyph === "D" || glyph === "T")
          ? {
              kind: glyph === "D" ? ("gate" as const) : ("signal" as const),
              id: "main",
            }
          : id === "workshop" && glyph === "M"
            ? { kind: "repair" as const }
            : undefined;
      return {
        tile: `${id}.${tile[0]}`,
        walkable: tile[1],
        scenery: glyph === "~",
        ore: id === "mine" && (glyph === "C" || glyph === "X"),
        mechanism,
      };
    }),
  );
  const start = starts[0],
    goal = goals[0];
  const columns = cells[0]?.length;
  if (
    !start ||
    !goal ||
    starts.length !== 1 ||
    goals.length !== 1 ||
    !columns ||
    cells.some((row) => row.length !== columns)
  )
    throw new Error(`Invalid map: ${id}/${difficulty}`);
  return {
    id,
    difficulty,
    title: theme.title,
    mode: theme.mode,
    reward: theme.reward,
    badgeName: theme.badgeName,
    recap: theme.recap,
    task,
    hint,
    allowedCommands:
      id === "mine"
        ? [...allowed, "repeat", "mine"]
        : id === "checkpoint"
          ? [...allowed, "if"]
          : allowed,
    signals: id === "checkpoint" ? { main: "red" } : undefined,
    start: { position: start, direction },
    goal,
    map: { rows: cells.length, columns, cells },
    initialProgram,
    reference: solution.map((move) =>
      typeof move === "string" ? { kind: moves[move] } : move,
    ),
  };
}

const F = { kind: "forward" } as const;
const L = { kind: "turnLeft" } as const;
const R = { kind: "turnRight" } as const;
const dig = { kind: "mine" } as const;
const repeat = (count: number, body: Program): Instruction => ({
  kind: "repeat",
  count,
  body,
});
const signal = (then: Program, otherwise: Program = []): Instruction => ({
  kind: "if",
  condition: { kind: "signalIs", signalId: "main", color: "green" },
  then,
  otherwise,
});

export const levelOrder = [
  "training",
  "forest",
  "mine",
  "checkpoint",
  "workshop",
] as const;

export const levels = {
  training: {
    basic: defineLevel(
      "training",
      "basic",
      [".....", "S...G", ".....", "....."],
      "east",
      ["F", "F", "F", "F"],
      "点击指令，带我走到蓝色宝石那里吧！",
      "先看小布面朝哪边，再数数离宝石还有几格。",
    ),
    advanced: defineLevel(
      "training",
      "advanced",
      ["......", "......", "S.#..G", "..W...", "......"],
      "east",
      ["F", "L", "F", "R", "F", "F", "F", "F", "R", "F"],
      "金属箱挡住了路。用转弯和前进绕过去！",
      "可以从箱子上方绕过去。转弯后，小布还在原地。",
    ),
  },
  forest: {
    basic: defineLevel(
      "forest",
      "basic",
      ["#T####", "##..G#", "##.O##", "S..###", "####T#"],
      "east",
      ["F", "F", "L", "F", "F", "R", "F", "F"],
      "先和同桌说好路线，再排好指令，带我找到绿色宝石。",
      "先数到第一个拐角有几格，再想一想该向哪边转。",
    ),
    advanced: defineLevel(
      "forest",
      "advanced",
      ["##T#####", "##..O###", "##....##", "##.##.O#", "S..##..G", "###T####"],
      "east",
      [
        "F",
        "F",
        "L",
        "F",
        "F",
        "R",
        "F",
        "F",
        "F",
        "R",
        "F",
        "F",
        "L",
        "F",
        "F",
      ],
      "先全班讨论路线，再运行程序。小心上方的岔路是死路！",
      "试着把迷宫分成五段直路，每段分别数格。",
    ),
  },
  mine: {
    basic: defineLevel(
      "mine",
      "basic",
      ["###O###", "S.C.C.X", "#######"],
      "east",
      [repeat(3, [F, F, dig])],
      "每隔两格有一块矿石。走到矿石上，再挖一下！",
      "前进两次、挖矿一次，这组动作重复 3 次。",
      [repeat(1, [])],
    ),
    advanced: defineLevel(
      "mine",
      "advanced",
      ["###X#", "##C.#", "#C.##", "S.###"],
      "east",
      [repeat(3, [F, L, F, dig, R])],
      "阶梯路线每一段都一样。找出那一组动作，再把它重复三次。",
      "向右走一格，转向上走一格，挖矿，再转回朝右。",
      [repeat(1, [])],
    ),
  },
  checkpoint: {
    basic: defineLevel(
      "checkpoint",
      "basic",
      ["~~~T~~~", "S..D..G", "...~..."],
      "east",
      [signal([F, F, F, F, F, F], [F, F])],
      "写一次程序，用红灯和绿灯各试一次：红灯等，绿灯走。",
      "红灯时可以留空，也可以走到门前。绿灯时沿直路穿门。",
      [signal([], [])],
    ),
    advanced: defineLevel(
      "checkpoint",
      "advanced",
      ["~~~T~~~", "~~~...G", "S..D#~~", "...~~~~"],
      "east",
      [signal([F, F, F, L, F, R, F, F, F], [F, F])],
      "绿灯时穿过门并绕过障碍。红灯时可以走到门前。",
      "穿门后左转向上一格，再向右走到宝石。",
      [signal([], [])],
    ),
  },
  workshop: {
    basic: defineLevel(
      "workshop",
      "basic",
      ["~~~~~", "~S..M", "~~~G~"],
      "east",
      ["F", "F", "R", "F"],
      "运行这段程序，找出写反的转弯。修好后再运行一次。",
      "前两步没问题。第三条让小布朝哪边转了？",
      [F, F, L, F],
    ),
    advanced: defineLevel(
      "workshop",
      "advanced",
      ["~~~~~", "~~..G", "S..#M", "~~~~~"],
      "east",
      ["F", "F", "L", "F", "R", "F", "F"],
      "有两处转弯写错了。先修第一个错误，再检查后半段。",
      "先在第 3 条让小布朝上，再检查第 5 条是否能让它朝右。",
      [F, F, R, F, L, F, F],
    ),
  },
} as const satisfies Record<
  PlayableLevel,
  Record<PlayableDifficulty, TeachingLevel>
>;
