"""Assemble review sheets from existing map assets and Chrome screenshots."""
from pathlib import Path
from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parents[1]
folder = ROOT / "design/review/mission-map-v2"
assets = ROOT / "public/assets/mission-map/v2"
comparison = Image.new("RGB", (2576, 720), "#061c43")
for x, source in [(0, ROOT / "design/ui-mockups/v2/mission-map-master.png"),
                  (1296, folder / "0.png")]:
    comparison.paste(Image.open(source).resize((1280, 720), Image.Resampling.LANCZOS), (x, 0))
comparison.save(folder / "comparison.jpg", quality=96, subsampling=0)

preview = Image.new("RGB", (1560, 1010), "#102956")
sky = Image.open(assets / "sky.webp")
preview.paste(ImageOps.contain(sky, (780, 440)), (390, 0))
for i, name in enumerate(("training", "forest", "mine", "workshop", "base", "checkpoint")):
    island = Image.open(assets / (name + ".webp"))
    island.thumbnail((450, 266), Image.Resampling.LANCZOS)
    preview.paste(island, (260 + i % 3 * 520 - island.width//2,
                           580 + i//3 * 284 - island.height//2), island)
preview.save(folder / "assets.jpg", quality=95, subsampling=0)
