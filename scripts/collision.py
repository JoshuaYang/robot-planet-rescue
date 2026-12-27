"""Export the entire collision pose, including the ear across the atlas boundary."""
import json
from story import ROOT, export_sheet

PREFIX = "characters/bobo-actions/v2/"


def register_collision(index):
    records = index["derivatives"]
    path = PREFIX + "collision.webp"
    records[:] = [record for record in records if record["path"] != path]
    export_sheet(records, "bobo-actions", {
        "collision": ((1307, 4, 1747, 444), (1527, 433)),
    }, PREFIX)


if __name__ == "__main__":
    file = ROOT / "docs/asset-index.json"
    index = json.loads(file.read_text())
    register_collision(index)
    file.write_text(json.dumps(index, ensure_ascii=False, indent=2) + "\n")
