export type Scene = "cover" | "story" | "map" | "ready" | "workspace";
export type SceneEvent = "start" | "back" | "finishStory" | "enter" | "levels";

export function transition(
  scene: Scene,
  event: SceneEvent,
  practice = false,
): Scene {
  if (scene === "cover" && event === "start")
    return practice ? "ready" : "story";
  if (event === "back" && ["map", "ready", "story"].includes(scene))
    return "cover";
  if (scene === "story" && event === "finishStory") return "map";
  if ((scene === "ready" || scene === "map") && event === "enter")
    return "workspace";
  if (scene === "workspace" && event === "levels")
    return practice ? "ready" : "map";
  return scene;
}
