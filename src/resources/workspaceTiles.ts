export const kitPath = (path: string) => "tiles/workspace/v5/" + path + ".png";
export function workspaceTile(
  tile: string,
  index: number,
  columns: number,
  ore: boolean,
  scenery: boolean,
) {
  const [theme, kind] = tile.split(".");
  const x = index % columns,
    y = Math.floor(index / columns);
  const variant = (x * 7 + y * 11 + x * y + Math.floor(x / 3)) % 4;
  let name = "floor-" + variant;
  if (kind === "wall" || kind === "crate") name = kind;
  if (theme === "training" && kind === "floor" && variant !== 0)
    name = "floor-2";
  if (theme === "mine") {
    if (ore) name = "crystal";
    else if (kind === "gold-ore") name = "floor-2";
    else if (kind === "rock-wall")
      name = ["rocks", "cliff", "gravel", "rocks"][
        (x + 2 * y + Math.floor(x / 2) + Math.floor(y / 2)) % 4
      ]!;
  }
  if (scenery && (x + 3 * y) % 5 === 1) {
    const devices =
      theme === "checkpoint"
        ? ["server", "reactor", "circuit", "terminal"]
        : ["parts", "gear", "repair", "locker"];
    name = devices[(x + y + Math.floor(x / 5)) % devices.length]!;
    if (name !== "terminal") return `tiles/workspace/v6/${theme}/${name}.png`;
  }
  if (
    (theme === "mine" && name === "gravel") ||
    (theme === "workshop" && !scenery && name.startsWith("floor-"))
  )
    return `tiles/workspace/v6/${theme}/${name}.png`;
  return kitPath(theme + "/" + name);
}
