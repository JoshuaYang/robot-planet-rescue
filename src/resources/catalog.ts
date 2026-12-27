import { deliveryPath } from "./classroomAssets";
import { resourceUrl } from "./embedded";
import index from "../../docs/asset-index.json";

export const assets = new Map(
  index.derivatives.map((asset) => [asset.path, asset]),
);
export const shellArt = {
  background: "backgrounds/planet-bg.webp",
  robot: "course-cover/v2/bobo-wave-hd.webp",
} as const;

export function assetUrl(
  path: string,
  base = import.meta.env.BASE_URL,
): string {
  if (path === "tiles/workspace/v5/workshop/machine-broken.png")
    path = "tiles/workspace/v6/workshop/machine-broken.png";
  if (!assets.has(path)) throw new Error(`Unknown game asset: ${path}`);
  return resourceUrl(deliveryPath(path), base);
}

export function rewardGemPath(gem: import("../domain/model").GemId) {
  return gem === "loop" ? "reward/v2/loop.png" : `gems/v2/${gem}.png`;
}

export function preloadImages(paths: readonly string[]) {
  return Promise.allSettled(
    paths.map(async (path) => {
      const image = new Image();
      image.src = assetUrl(path);
      await image.decode();
    }),
  );
}
