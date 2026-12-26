import { expect, it } from "vitest";
import { levels } from "../../src/levels/catalog";
import { workspaceTile } from "../../src/resources/workspaceTiles";
import { assets } from "../../src/resources/catalog";
it("maps both difficulties to stable cached art and keeps crystals exclusive to live ore", () => {
  for (const pair of [
    levels.training,
    levels.mine,
    levels.checkpoint,
    levels.workshop,
  ]) {
    for (const level of [pair.basic, pair.advanced]) {
      const { columns, cells } = level.map;
      const before = JSON.stringify(cells);
      cells.flat().forEach((cell, index) => {
        if (cell.mechanism) return;
        const tile = () =>
          workspaceTile(cell.tile, index, columns, !!cell.ore, !!cell.scenery);
        const path = tile();
        expect(tile()).toBe(path);
        expect(assets.has(path)).toBe(true);
        expect(path.endsWith("crystal.png")).toBe(!!cell.ore);
        if (cell.ore)
          expect(
            workspaceTile(cell.tile, index, columns, false, false),
          ).toContain("/floor-");
      });
      expect(JSON.stringify(cells)).toEqual(before);
    }
  }
});
