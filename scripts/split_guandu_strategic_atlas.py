#!/usr/bin/env python3
"""Create individual Guandu strategic-point PNGs from the original Issue #7 atlas."""
from io import BytesIO
from pathlib import Path
from urllib.request import Request, urlopen
from PIL import Image

SOURCE_URL = "https://github.com/user-attachments/assets/528259de-1ae1-4082-9703-fd4c5d1a7147"
EXPECTED_SIZE = (2688, 1512)
CELL = (390, 378)
X = {"horizontal": 565, "vertical": 1704}
Y = {"gate": 50, "supply-depot": 552, "port": 1060}
OUT = Path(__file__).resolve().parents[1] / "src" / "assets" / "guandu-strategic-points"

request = Request(SOURCE_URL, headers={"User-Agent": "samguk-mable-atlas-builder"})
with urlopen(request, timeout=60) as response:
    raw = response.read()
image = Image.open(BytesIO(raw)).convert("RGBA")
if image.size != EXPECTED_SIZE:
    raise SystemExit(f"Unexpected Guandu atlas size: {image.size}, expected {EXPECTED_SIZE}")

OUT.mkdir(parents=True, exist_ok=True)
for kind, y in Y.items():
    for orientation, x in X.items():
        crop = image.crop((x, y, x + CELL[0], y + CELL[1]))
        if crop.size != CELL:
            raise SystemExit(f"Invalid crop size for {kind}-{orientation}: {crop.size}")
        destination = OUT / f"{kind}-{orientation}.png"
        crop.save(destination, format="PNG", optimize=True)
        check = Image.open(destination)
        if check.size != CELL or check.format != "PNG":
            raise SystemExit(f"Failed to verify cropped image: {destination}")
        print(f"{destination.name}: {check.size[0]}x{check.size[1]} ({destination.stat().st_size} bytes)")
