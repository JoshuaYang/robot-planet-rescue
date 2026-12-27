"""Generate classroom WebPs with libwebp and verify every RGBA byte."""
import json
import subprocess
import sys
from io import BytesIO
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
ASSETS = ROOT / "public" / "assets"


def mappings():
    # Use the same inclusion rules and filenames as Vite and the browser.
    script = """
      import { deliveryPath } from "./src/resources/classroomAssets.ts";
      import index from "./docs/asset-index.json" with {type: "json"};
      console.log(JSON.stringify(index.derivatives
        .map(({path}) => [path, deliveryPath(path)])
        .filter(([source, target]) => source !== target)));
    """
    result = subprocess.check_output(
        ["node", "--experimental-strip-types", "--input-type=module", "-e", script],
        cwd=ROOT,
    )
    return json.loads(result)


def convert(source, target, check):
    src, dest = ASSETS / source, ASSETS / target
    data = dest.read_bytes() if check else subprocess.check_output(
        ["cwebp", "-quiet", "-lossless", "-exact", "-m", "5", str(src), "-o", "-"]
    )
    with Image.open(src) as original, Image.open(BytesIO(data)) as encoded:
        if (encoded.format != "WEBP" or original.size != encoded.size
                or original.convert("RGBA").tobytes() != encoded.convert("RGBA").tobytes()
                or original.info.get("icc_profile") != encoded.info.get("icc_profile")):
            raise ValueError(f"Image mismatch: {source}")
    if not check:
        dest.parent.mkdir(parents=True, exist_ok=True)
        dest.write_bytes(data)
    return src.stat().st_size, len(data)


if __name__ == "__main__":
    if sys.argv[1:] not in ([], ["--check"]):
        sys.exit("Usage: python3 scripts/lossless-images.py [--check]")
    sizes = [convert(src, dest, "--check" in sys.argv) for src, dest in mappings()]
    before, after = map(sum, zip(*sizes))
    print(f"{len(sizes)} verified images: {before:,} -> {after:,} bytes")
