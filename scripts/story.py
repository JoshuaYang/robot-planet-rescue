"""Extract native-resolution poses and portraits without resampling the approved sheet."""
import json
from hashlib import sha256
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
PREFIX = "story/v2/"
# Source rectangles include the gesture marks. Anchors sit between the feet.
POSES = {
    "wave": ((62, 23, 462, 433), (260, 424)),
    "surprise": ((61, 454, 415, 845), (252, 836)),
    "think": ((920, 12, 1270, 440), (1097, 431)),
    "approval": ((915, 448, 1302, 846), (1095, 834)),
}


# Equal atlas columns cut into the outer ears. Keep a common canvas
# centered on the head, including the asymmetric question mark and stars.
FACE_CENTERS = {
    "happy": (255, 233),
    "surprised": (258, 655),
    "thinking": (1094, 233),
    "confident": (1514, 655),
}


def register_story(index):
    records = index["derivatives"]
    records[:] = [r for r in records if not r["path"].startswith(PREFIX)]
    export_sheet(records, "bobo-actions", POSES)
    portraits = {
        "face-" + name: ((x-212, y-188, x+212, y+188), (x, y))
        for name, (x, y) in FACE_CENTERS.items()
    }
    export_sheet(records, "bobo-expressions", portraits)


def export_sheet(records, sheet_name, regions, prefix=PREFIX):
    source = f"design/originals/characters/{sheet_name}.png"
    sheet = Image.open(ROOT / source)
    for name, (box, (x, y)) in regions.items():
        path = prefix + name + ".webp"
        target = ROOT / "public/assets" / path
        target.parent.mkdir(parents=True, exist_ok=True)
        pose = sheet.crop(box)
        if name.startswith("face-"):
            left, top, right, bottom = pose.getchannel("A").point(
                lambda alpha: 255 if alpha >= 16 else 0
            ).getbbox()
            assert min(left, top, pose.width-right, pose.height-bottom) >= 6, name
        pose.save(target, lossless=True)
        data = target.read_bytes()
        records.append(dict(path=path, source=source, crop=box, width=pose.width,
                            height=pose.height, bytes=len(data), sha256=sha256(data).hexdigest(),
                            status="processed", statusDetail=prefix.strip("/").replace("/", "-"), anchor=[x-box[0], y-box[1]]))


if __name__ == "__main__":
    file = ROOT / "docs/asset-index.json"
    index = json.loads(file.read_text())
    register_story(index)
    file.write_text(json.dumps(index, ensure_ascii=False, indent=2)+"\n")
