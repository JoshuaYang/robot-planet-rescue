import { classroomPaths } from "../../src/resources/publishedAssets";
import { describe, expect, it } from "vitest";
import { assetUrl, assets, shellArt } from "../../src/resources/catalog";
import { transition } from "../../src/scenes/machine";

describe("scene transitions", () => {
  it("lets current and previously ended celebrations revisit the map or cover", () => {
    for (const scene of ["celebration", "ended"] as const) {
      expect(transition(scene, "levels")).toBe("map");
      expect(transition(scene, "back")).toBe("cover");
    }
  });
  it("starts and returns without treating unrelated events as transitions", () => {
    expect(transition("cover", "start")).toBe("story");
    expect(transition("story", "finishStory")).toBe("map");
    expect(transition("map", "enter")).toBe("workspace");
    expect(transition("workspace", "levels")).toBe("map");
    expect(transition("cover", "start", true)).toBe("ready");
    expect(transition("ready", "back")).toBe("cover");
    expect(transition("cover", "back")).toBe("cover");
    expect(transition("ready", "start")).toBe("ready");
  });
});
describe("asset catalog", () => {
  it("uses the registered art and respects a deployment subdirectory", () => {
    expect(assets.has(shellArt.robot)).toBe(true);
    expect(assetUrl(shellArt.background, "/classroom/")).toBe(
      "/classroom/assets/backgrounds/planet-bg.webp",
    );
    expect(assetUrl("spaceship/spaceship.png", "/classroom/")).toBe(
      "/classroom/assets/lossless/spaceship/spaceship.webp",
    );
    expect(
      assetUrl("tiles/workspace/v5/workshop/machine-broken.png", "/"),
    ).toBe("/assets/lossless/tiles/workspace/v6/workshop/machine-broken.webp");
    expect(() => assetUrl("missing.png", "/")).toThrow("Unknown game asset");
  });
});

it("ships current classroom art and keeps retired illustrations out of offline packages", () => {
  const published = new Set(classroomPaths.map((path) => "assets/" + path));
  expect(published.size).toBe(classroomPaths.length);
  for (const path of [
    "characters/portraits/avatar-confused.png",
    "characters/bobo-actions/v2/collision.webp",
    "characters/bobo-expressions/excited.png",
    "tiles/workspace/v5/training/generator.png",
    "tiles/workspace/v5/workshop/machine-broken.png",
    "tiles/workspace/v5/workshop/machine-fixed.png",
    "tiles/workspace/v5/checkpoint/door-open.png",
    "tiles/workspace/v5/checkpoint/light-green.png",
    "effects/flame-full.png",
  ]) {
    expect(published.has(assetUrl(path, "")), path).toBe(true);
  }
  for (const path of [
    "story/v2/wave.webp",
    "characters/portraits/cover-wave.png",
    "characters/bobo-actions/wave.png",
    "characters/bobo-expressions/happy.png",
  ]) {
    expect(assets.has(path)).toBe(true);
    expect(published.has(assetUrl(path, "")), path).toBe(false);
  }
});
