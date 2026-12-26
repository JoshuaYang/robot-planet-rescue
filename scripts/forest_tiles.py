"""Slice the independent forest atlas and register its runtime derivatives."""
from hashlib import sha256
from pathlib import Path
import json
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
SOURCE = "design/forest/v1.1/atlas.png"
SHRUBS = "design/forest/v1.1/shrubs.png"
PREFIX = "tiles/forest/v1.1/"
NAMES = ("bush-a bush-b bush-c bush-d flowers-a flowers-b tree-a tree-b "
         "rock-a rock-b grass-a grass-b grass-c grass-d grass-e grass-f").split()


def register(index):
    atlas = Image.open(ROOT / SOURCE)
    shrubs = Image.open(ROOT / SHRUBS)
    bounds = [0, 314, 627, 941, 1254]
    assert atlas.size == (bounds[-1], bounds[-1])
    records = index["derivatives"]
    records[:] = [r for r in records if not r["path"].startswith(PREFIX)]
    for i, name in enumerate(NAMES):
        y, x = divmod(i, 4)
        box = [bounds[x]+3, bounds[y]+3, bounds[x+1]-3, bounds[y+1]-3]
        source, sheet = SOURCE, atlas
        if i in (0, 1, 2, 4):
            source, sheet = SHRUBS, shrubs
            row, col = divmod(min(i, 3), 2)
            box = [col*627, row*627, (col+1)*627, (row+1)*627]
        path = PREFIX + name + ".png"
        out = ROOT / "public/assets" / path
        out.parent.mkdir(parents=True, exist_ok=True)
        sheet.crop(box).resize((128, 128), Image.Resampling.LANCZOS).save(out)
        data = out.read_bytes()
        records.append(dict(path=path, source=source, crop=box, width=128, height=128,
                            bytes=len(data), sha256=sha256(data).hexdigest(),
                            status="processed", statusDetail="forest-v1.1",
                            walkable=name.startswith("grass"), anchor=[64,64]))
    index["forestV11"] = dict(source=SOURCE, sha256=sha256((ROOT / SOURCE).read_bytes()).hexdigest(),
                              shrubs=SHRUBS, shrubsHash=sha256((ROOT / SHRUBS).read_bytes()).hexdigest(),
                              reference="design/ui-mockups/v2/level-workspace-master.png")


def register_light(index):
    folder = "design/forest/v1.2/"
    prefix = "tiles/forest/v1.2/"
    records = index["derivatives"]
    records[:] = [r for r in records if not r["path"].startswith(prefix)]
    for sheet, names, columns in [
        ("atlas.png", NAMES, 4), ("leaves.png", ["sprig", "foliage"], 2)
    ]:
        source = folder + sheet
        image = Image.open(ROOT / source)
        for i, name in enumerate(names):
            y, x = divmod(i, columns)
            if columns == 4:
                edges = [round(k * image.width / 4) for k in range(5)]
                box = [edges[x]+3, edges[y]+3, edges[x+1]-3, edges[y+1]-3]
                size = (128, 128)
            else:
                split = round(image.width * 0.30)
                box = [0 if i == 0 else split, 0, split if i == 0 else image.width, image.height]
                size = (192, 192) if i == 0 else (480, 232)
            path = prefix + name + ".png"
            out = ROOT / "public/assets" / path
            out.parent.mkdir(parents=True, exist_ok=True)
            image.crop(box).resize(size, Image.Resampling.LANCZOS).save(out)
            data = out.read_bytes()
            records.append(dict(path=path, source=source, crop=box, width=size[0], height=size[1],
                                bytes=len(data), sha256=sha256(data).hexdigest(),
                                status="processed", statusDetail="forest-v1.2",
                                walkable=name.startswith("grass") if columns == 4 else None,
                                anchor=[size[0]//2,size[1]//2]))
    index["forestV12"] = {p:sha256((ROOT / folder / p).read_bytes()).hexdigest()
                          for p in ("atlas.png","leaves.png")}


def register_foliage(index):
    source = "design/forest/v1.3/leaves.png"
    image = Image.open(ROOT / source)
    split = image.width // 3
    for name, region in (("sprig", (0, 0, split, image.height)),
                         ("foliage", (split, 0, image.width, image.height))):
        part = image.crop(region)
        left, top, right, bottom = part.getchannel("A").point(lambda a: 255 if a > 75 else 0).getbbox()
        box = [region[0]+left, top, region[0]+right, bottom]
        sprite = image.crop(box)
        sprite.thumbnail((540, 256), Image.Resampling.LANCZOS)
        path = "tiles/forest/v1.3/" + name + ".png"
        out = ROOT / "public/assets" / path
        out.parent.mkdir(parents=True, exist_ok=True)
        sprite.save(out)
        data = out.read_bytes()
        records = index["derivatives"]
        records[:] = [entry for entry in records if entry["path"] != path]
        records.append(dict(path=path, source=source, crop=box, width=sprite.width, height=sprite.height,
                            bytes=len(data), sha256=sha256(data).hexdigest(), status="processed",
                            statusDetail="forest-v1.3-decoration", walkable=None,
                            anchor=[sprite.width//2,sprite.height//2]))


if __name__ == "__main__":
    path = ROOT / "docs/asset-index.json"
    index = json.loads(path.read_text())
    register_foliage(index)
    path.write_text(json.dumps(index, ensure_ascii=False, indent=2) + "\n")
