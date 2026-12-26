"""Versioned classroom art. Run with Pillow from any working directory."""
from pathlib import Path
from hashlib import sha256
import json
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "design/workspace/v5"
PREFIX = "tiles/workspace/v5/"
LEVELS = ["training", "mine", "checkpoint", "workshop"]
OBJECTS = [
    "crate wall battery generator", "rocks cliff gravel crystal",
    "wall door-closed door-open terminal", "crate tools machine-broken machine-fixed",
]


def register_workspace(index):
    records = index["derivatives"]
    records[:] = [r for r in records if not r["path"].startswith(PREFIX)]
    for sheet in ("floors", "props"):
        source = SOURCE / (sheet + ".png")
        atlas = Image.open(source).convert("RGBA")
        assert atlas.size == (1254, 1254)
        for row, level in enumerate(LEVELS):
            for col in range(4):
                floor = sheet == "floors"
                name = f"floor-{col}" if floor else OBJECTS[row].split()[col]
                cut = 4 if floor else 0
                box = [round(313.5*col)+cut, round(313.5*row)+cut,
                       round(313.5*(col+1))-cut, round(313.5*(row+1))-cut]
                art = atlas.crop(box)
                if floor:
                    art = art.resize((128,128),Image.Resampling.LANCZOS)
                else:
                    art.thumbnail((113,113), Image.Resampling.LANCZOS)
                    layer = Image.new("RGBA",(128,128))
                    layer.alpha_composite(art, ((128-art.width)//2,(128-art.height)//2))
                    art = layer
                path = f"{PREFIX}{level}/{name}.png"
                target = ROOT / "public/assets" / path
                target.parent.mkdir(parents=True,exist_ok=True)
                art.save(target)
                data = target.read_bytes()
                records.append(dict(path=path,source=str(source.relative_to(ROOT)),crop=box,
                                    width=128,height=128,bytes=len(data),sha256=sha256(data).hexdigest(),
                                    status="processed",statusDetail="workspace-v5",anchor=[64,64]))
    lights = SOURCE / "signals.png"
    icons = Image.open(lights).convert("RGBA")
    assert icons.size == (1774, 887)
    for i, color in enumerate(("red","green")):
        box = [887*i,0,887*(i+1),887]
        path = PREFIX + "checkpoint/light-" + color + ".png"
        target = ROOT / "public/assets" / path
        icons.crop(box).resize((128,128),Image.Resampling.LANCZOS).save(target)
        data=target.read_bytes()
        records.append(dict(path=path,source=str(lights.relative_to(ROOT)),crop=box,width=128,height=128,
                            bytes=len(data),sha256=sha256(data).hexdigest(),status="processed",
                            statusDetail="workspace-v5",anchor=[64,64]))
    index["workspaceV5"] = {f.name:sha256(f.read_bytes()).hexdigest()
                            for f in (SOURCE/"props.png",SOURCE/"floors.png",lights)}
    register_ornaments(index)
    from map_art import register_map_art
    register_map_art(index)
    for level in LEVELS:
        board = Image.new("RGB",(1024,384))
        for i in range(24):
            x,y = i%8*128,i//8*128
            folder = ROOT / "public/assets" / PREFIX / level
            board.paste(Image.open(folder/f"floor-{i%4}.png"),(x,y))
            if i<8 or i>=20:
                item=Image.open(folder/(OBJECTS[LEVELS.index(level)].split()[i%4]+".png"))
                board.paste(item,(x,y),item)
        if level=="checkpoint":
            for x, color in enumerate(("red","green")):
                light=Image.open(folder/("light-"+color+".png"))
                board.paste(light,(x*128,256),light)
        board.save(SOURCE/(level+".png"))


def register_ornaments(index):
    source = ROOT / "design/workspace/ornaments-v1/atlas.png"
    image = Image.open(source)
    assert image.size == (1774, 887) and image.mode == "RGBA"
    prefix = "ui/workspace/ornaments-v1/"
    records = index["derivatives"]
    records[:] = [record for record in records if not record["path"].startswith(prefix)]
    rows = [(0, 288), (288, 578), (578, 887)]
    for theme, (top, bottom) in zip(("mine", "checkpoint", "workshop"), rows):
        for name, left, right, size in (
            ("badge", 0, 485, (160, 160)), ("vignette", 492, 1774, (704, 180))
        ):
            art = image.crop((left, top, right, bottom))
            bounds = art.getchannel("A").point(lambda a: 255 if a > 26 else 0).getbbox()
            assert bounds
            x0, y0, x1, y1 = bounds
            box = [left + x0, top + y0, left + x1, top + y1]
            art = image.crop(box)
            art.thumbnail(size, Image.Resampling.LANCZOS)
            path = f"{prefix}{theme}/{name}.png"
            target = ROOT / "public/assets" / path
            target.parent.mkdir(parents=True, exist_ok=True)
            art.save(target)
            data = target.read_bytes()
            records.append(dict(path=path, source=str(source.relative_to(ROOT)), crop=box,
                                width=art.width,height=art.height,bytes=len(data),
                                sha256=sha256(data).hexdigest(),status="processed",
                                statusDetail="workspace-ornament",anchor=[art.width//2,art.height//2]))


if __name__ == "__main__":
    file = ROOT / "docs/asset-index.json"
    index = json.loads(file.read_text())
    register_workspace(index)
    file.write_text(json.dumps(index,ensure_ascii=False,indent=2)+"\n")
