"""Register the full-resolution cover artwork without changing the originals."""
from hashlib import sha256
import json
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
PREFIX = "course-cover/v2/"


def register_course_cover(index):
    records = index["derivatives"]
    records[:] = [r for r in records if not r["path"].startswith(PREFIX)]
    sources = index["courseCoverV2"] = {}
    for name in ("background", "logo", "bobo-wave-hd"):
        source = ROOT / "design" / PREFIX / (name + ".png")
        sources[source.name] = sha256(source.read_bytes()).hexdigest()
        image = Image.open(source)
        if name != "background":
            assert image.mode == "RGBA" and image.getchannel("A").getextrema() == (0, 255)
        path = PREFIX + name + ".webp"
        target = ROOT / "public/assets" / path
        target.parent.mkdir(parents=True, exist_ok=True)
        image.save(target, lossless=name != "background", quality=95, method=4)
        data = target.read_bytes()
        records.append(dict(path=path, source=str(source.relative_to(ROOT)),
                            crop=[0, 0, *image.size], width=image.width, height=image.height,
                            bytes=len(data), sha256=sha256(data).hexdigest(), status="processed",
                            statusDetail="course-cover-v2", anchor=[image.width//2, image.height//2]))

    # The procedural wave is exported separately by scripts/cover-wave.mjs.
    wave = PREFIX + "wave-frames.webp"
    data = (ROOT / "public/assets" / wave).read_bytes()
    records.append(dict(path=wave, source="design/course-cover/v2/bobo-wave-hd.png",
                        crop=[640, 416, 1184, 960], width=3808, height=3808,
                        bytes=len(data), sha256=sha256(data).hexdigest(), status="processed",
                        statusDetail="cover-wave", atlas=dict(columns=7, rows=7, cellSize=544,
                                                             frames=45, fps=16)))


if __name__ == "__main__":
    file = ROOT / "docs/asset-index.json"
    index = json.loads(file.read_text())
    register_course_cover(index)
    file.write_text(json.dumps(index, ensure_ascii=False, indent=2)+"\n")
