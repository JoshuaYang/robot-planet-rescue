import type { Instruction, Program, ProgramPath } from "./model";

export function appendAt(
  program: Program,
  target: ProgramPath,
  instruction: Instruction,
): Program | undefined {
  if (!target.length) return [...program, instruction];
  const [index, branch, ...rest] = target;
  if (typeof index !== "number") return undefined;
  const parent = program[index];
  if (!parent) return undefined;
  let changed: Instruction;
  if (parent.kind === "repeat" && branch === "body") {
    const body = appendAt(parent.body, rest, instruction);
    if (!body) return undefined;
    changed = { ...parent, body };
  } else if (
    parent.kind === "if" &&
    (branch === "then" || branch === "otherwise")
  ) {
    const body = appendAt(parent[branch], rest, instruction);
    if (!body) return undefined;
    changed = { ...parent, [branch]: body };
  } else return undefined;
  return program.map((item, i) => (i === index ? changed : item));
}
