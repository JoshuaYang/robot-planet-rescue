"""Compare the approved cover (left) and the 1920×1080 browser capture (right)."""
from pathlib import Path
from PIL import Image

design = Path(__file__).resolve().parents[1] / "design"
review = design / "review/course-cover-v2"
master = design / "ui-mockups/v2/course-cover-master.png.png"
sheet = Image.new("RGB", (3856, 1080), "#07275d")
sheet.paste(Image.open(master).resize((1920, 1080), Image.Resampling.LANCZOS))
capture = Image.open(review / "cover.png")
assert capture.size == (1920, 1080)
sheet.paste(capture, (1936, 0))
sheet.save(review / "comparison.jpg", quality=96, subsampling=0)
