export type Scene =
  | "cover"
  | "story"
  | "map"
  | "ready"
  | "workspace"
  | "launch"
  | "celebration"
  | "ended"
  | "reward-preview";
export type SceneEvent =
  | "start"
  | "back"
  | "finishStory"
  | "enter"
  | "levels"
  | "boardShip"
  | "land"
  | "endClass";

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
  if (scene === "map" && event === "boardShip") return "launch";
  if (scene === "launch" && event === "levels")
    return practice ? "ready" : "map";
  if (scene === "launch" && event === "land") return "celebration";
  if (scene === "celebration" && event === "endClass") return "ended";
  if (scene === "celebration" || scene === "ended") {
    if (event === "back") return "cover";
    if (event === "levels") return "map";
  }
  return scene;
}
