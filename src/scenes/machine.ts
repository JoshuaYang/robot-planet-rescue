export type Scene = "cover" | "ready" | "workspace";
export type SceneEvent = "start" | "back" | "enter" | "levels";

export function transition(scene: Scene, event: SceneEvent): Scene {
  if (scene === "cover" && event === "start") return "ready";
  if (scene === "ready" && event === "back") return "cover";
  if (scene === "ready" && event === "enter") return "workspace";
  if (scene === "workspace" && event === "levels") return "ready";
  return scene;
}
