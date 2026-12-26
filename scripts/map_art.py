"""Register the frozen map art without rebuilding earlier sheets."""
from pathlib import Path
from hashlib import sha256
import json
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
PREFIX = "tiles/workspace/v6/"


def register_map_art(index):
    records = index["derivatives"]
    records[:] = [r for r in records if not r["path"].startswith(PREFIX)]
    index["workspaceV6"] = {}
    for sheet in ("props", "floors"):
        source = ROOT / "design/workspace/v6" / (sheet + ".png")
        index["workspaceV6"][source.name] = sha256(source.read_bytes()).hexdigest()
        atlas = Image.open(source).convert("RGBA")
        assert atlas.size == (1254, 1254)
        if sheet == "props":
            xs, ys = [0, 426, 820, 1254], [0, 430, 803, 1254]
            names = ["checkpoint/server", "checkpoint/reactor", "checkpoint/circuit",
                     "workshop/parts", "workshop/gear", "workshop/repair",
                     "workshop/locker", "workshop/machine-broken", "mine/gravel"]
        else:
            xs = ys = [0, 627, 1254]
            names = [f"workshop/floor-{i}" for i in range(4)]
        for i, name in enumerate(names):
            y, x = divmod(i, len(xs)-1)
            box = [xs[x], ys[y], xs[x+1], ys[y+1]]
            art = atlas.crop(box)
            if sheet == "props":
                bounds = art.getchannel("A").point(lambda a: 255 if a > 20 else 0).getbbox()
                box = [v + box[j % 2] for j, v in enumerate(bounds)]
                art = atlas.crop(box)
                size = 111 if name.endswith("broken") else 99
                art.thumbnail((size, size), Image.Resampling.LANCZOS)
                tile = Image.new("RGBA", (128, 128))
                tile.alpha_composite(art, ((128-art.width)//2, (128-art.height)//2))
            else:
                tile = art.resize((128, 128), Image.Resampling.LANCZOS)
            path = PREFIX + name + ".png"
            target = ROOT / "public/assets" / path
            target.parent.mkdir(parents=True, exist_ok=True)
            tile.save(target)
            data = target.read_bytes()
            records.append(dict(path=path, source=str(source.relative_to(ROOT)), crop=box,
                                width=128, height=128, bytes=len(data), sha256=sha256(data).hexdigest(),
                                status="processed", statusDetail="workspace-v6", anchor=[64, 64]))


if __name__ == "__main__":
    file = ROOT / "docs/asset-index.json"
    index = json.loads(file.read_text())
    register_map_art(index)
    file.write_text(json.dumps(index, ensure_ascii=False, indent=2)+"\n")
