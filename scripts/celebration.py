"""Export the approved celebration pose at native resolution for the photo stage."""
import json
from story import ROOT, export_sheet

PREFIX = "celebration/v2/"


def register_celebration(index):
    records = index["derivatives"]
    records[:] = [r for r in records if not r["path"].startswith(PREFIX)]
    export_sheet(records, "bobo-actions", {
        "cheer": ((475, 10, 878, 415), (676, 399)),
    }, PREFIX)


if __name__ == "__main__":
    file = ROOT / "docs/asset-index.json"
    index = json.loads(file.read_text())
    register_celebration(index)
    file.write_text(json.dumps(index, ensure_ascii=False, indent=2)+"\n")
