// Build only. Both the offline worker and the USB package consume this list.
import index from "../../docs/asset-index.json";
import { levels } from "../levels/catalog";
import { classroomAsset, deliveryPath } from "./classroomAssets";
import { forestTile } from "./forest";
import { kitPath, workspaceTile } from "./workspaceTiles";

// Decorations and state changes are not covered by the initial board alone.
const tiles = new Set([
  kitPath("training/generator"),
  kitPath("checkpoint/door-closed"),
  kitPath("checkpoint/door-open"),
  kitPath("checkpoint/light-red"),
  kitPath("checkpoint/light-green"),
  kitPath("workshop/machine-fixed"),
  "tiles/workspace/v6/workshop/machine-broken.png",
]);
for (const pair of Object.values(levels)) {
  for (const level of [pair.basic, pair.advanced]) {
    const { cells, columns } = level.map;
    cells.flat().forEach((cell, i) => {
      if (cell.mechanism) return;
      tiles.add(
        level.id === "forest"
          ? forestTile(cell.tile, i, columns)
          : workspaceTile(cell.tile, i, columns, !!cell.ore, !!cell.scenery),
      );
      if (cell.ore)
        tiles.add(workspaceTile(cell.tile, i, columns, false, false));
    });
  }
}

const characterArt = new Set([
  "characters/bobo-actions/celebrate.png",
  "characters/bobo-actions/v2/collision.webp",
  "characters/bobo-expressions/excited.png",
  "characters/bobo-idle/atlas.png",
  "characters/bobo-walk/atlas.png",
  "characters/portraits/avatar-confused.png",
  "characters/portraits/avatar-happy.png",
]);

export const classroomPaths = index.derivatives
  .filter(classroomAsset)
  .filter(({ path }) => {
    if (path.startsWith("tiles/")) return tiles.has(path);
    if (path.startsWith("characters/")) return characterArt.has(path);
    return path !== "story/v2/wave.webp";
  })
  .map(({ path }) => deliveryPath(path));
