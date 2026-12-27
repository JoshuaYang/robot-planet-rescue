// Keep review sheets and historical variants available online only.
export function classroomAsset({ path }: { path: string }) {
  if (path === "characters/bobo-actions/collision.png") return false;
  if (path.startsWith("tiles/"))
    return (
      /^(tiles\/workspace\/|tiles\/forest\/v1\.[23]\/)/.test(path) &&
      !path.endsWith("v5/workshop/machine-broken.png")
    );
  if (/^characters\/bobo-(walk|idle)\//.test(path))
    return path.endsWith("/atlas.png");
  if (/^characters\/bobo-(actions|expressions)\//.test(path))
    return !path.endsWith("/atlas.png");
  if (path.startsWith("effects/")) return path === "effects/flame-full.png";
  return !/^(props\/|gems\/gems\/|badges\/badges\/hero\.png)/.test(path);
}

// Stable catalog IDs still refer to the source PNGs.
export function deliveryPath(path: string) {
  return path.endsWith(".png") && classroomAsset({ path })
    ? "lossless/" + path.slice(0, -4) + ".webp"
    : path;
}
