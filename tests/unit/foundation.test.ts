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
    expect(() => assetUrl("missing.png", "/")).toThrow("Unknown game asset");
  });
});
