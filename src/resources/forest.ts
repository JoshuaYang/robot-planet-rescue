const variants = {
  bush: [
    "bush-a",
    "bush-b",
    "bush-c",
    "bush-d",
    "flowers-a",
    "flowers-b",
    "bush-b",
    "bush-c",
    "bush-d",
    "bush-a",
    "bush-c",
    "bush-a",
  ],
  grass: ["grass-a", "grass-b", "grass-c", "grass-d", "grass-e", "grass-f"],
  tree: ["tree-a", "tree-b"],
  rock: ["rock-a", "rock-b"],
} as const;

export function forestTile(tile: string, index: number, columns: number) {
  const x = index % columns;
  const y = Math.floor(index / columns);
  const key = tile.slice("forest.".length);
  if (key === "goal" || key === "start") return "tiles/forest/v1.2/grass-f.png";
  if (!Object.hasOwn(variants, key))
    throw new Error("Unknown forest tile: " + tile);
  const choices = variants[key as keyof typeof variants];
  const pick =
    (x * 19 + y * 11 + x * y * 3 + y * y * 7 + x * x * 11) %
    (key === "bush" ? 17 : choices.length);
  return "tiles/forest/v1.2/" + choices[pick % choices.length] + ".png";
}
