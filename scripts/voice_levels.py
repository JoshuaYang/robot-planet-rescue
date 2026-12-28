"""Bake 50 ms RMS envelopes from the shipped voice clips for offline playback."""
from array import array
import json
import math
from pathlib import Path
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[1] / "src"
levels = {}
for folder in ("story", "classroom"):
    for path in sorted((ROOT / "audio" / folder).glob("*.mp3")):
        pcm = array("h", subprocess.check_output([
            "ffmpeg", "-v", "error", "-i", str(path), "-ar", "8000",
            "-ac", "1", "-f", "s16le", "-"
        ]))
        if sys.byteorder != "little":
            pcm.byteswap()
        envelope = []
        for start in range(0, len(pcm), 400):
            frame = pcm[start:start+400]
            rms = math.sqrt(sum(s*s for s in frame) / len(frame)) / 32768
            db = 20 * math.log10(max(rms, 1e-6))
            envelope.append(round(15 * min(1, max(0, (db + 42) / 29))))
        levels[path.stem] = "".join(format(level, "x") for level in envelope)
(ROOT / "services/voice-levels.json").write_text(json.dumps(levels, indent=2) + "\n")
