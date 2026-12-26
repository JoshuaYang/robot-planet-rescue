"""Build the seven mission map assets from independent PNG originals."""
from hashlib import sha256
import json
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
PREFIX = "mission-map/v2/"


def register_mission_map(index):
    folder = ROOT / "design" / PREFIX
    records = index["derivatives"]
    records[:] = [r for r in records if not r["path"].startswith(PREFIX)]
    sources = index["missionMapV2"] = {}
    for name in ("sky", "training", "forest", "mine", "checkpoint", "workshop", "base"):
        source = folder / (name + ".png")
        sources[source.name] = sha256(source.read_bytes()).hexdigest()
        image = Image.open(source)
        box = [0, 0, *image.size]
        if name != "sky":
            assert image.mode == "RGBA" and image.getchannel("A").getextrema() == (0, 255)
            box = list(image.getchannel("A").getbbox())
            image = image.crop(box)
            image.thumbnail((960, 720), Image.Resampling.LANCZOS)
        path = PREFIX + name + ".webp"
        target = ROOT / "public/assets" / path
        target.parent.mkdir(parents=True, exist_ok=True)
        image.save(target, quality=94, method=6)
        data = target.read_bytes()
        records.append(dict(path=path, source=str(source.relative_to(ROOT)), crop=box,
                            width=image.width, height=image.height, bytes=len(data),
                            sha256=sha256(data).hexdigest(), status="processed",
                            statusDetail="mission-map-v2", anchor=[image.width//2, image.height//2]))


if __name__ == "__main__":
    file = ROOT / "docs/asset-index.json"
    index = json.loads(file.read_text())
    register_mission_map(index)
    file.write_text(json.dumps(index, ensure_ascii=False, indent=2)+"\n")
