#!/usr/bin/env python3
"""Create individual Guandu strategic-point PNGs from the original Issue #7 atlas."""
from io import BytesIO
from pathlib import Path
from urllib.request import Request, urlopen
from PIL import Image

SOURCE_URL = "https://github.com/user-attachments/assets/528259de-1ae1-4082-9703-fd4c5d1a7147"
EXPECTED_SIZE = (2688, 1512)
# 원본 아틀라스는 패널마다 여백 폭이 조금씩 다르다.
# 각 A형 패널의 실제 아트 경계를 개별 측정해 크림색 종이 여백이 섞이지 않도록 자른다.
CROPS = {
    "gate-horizontal": (562, 51, 951, 426),
    "gate-vertical": (1693, 51, 2069, 426),
    "supply-depot-horizontal": (563, 549, 951, 926),
    "supply-depot-vertical": (1693, 549, 2069, 925),
    "port-horizontal": (563, 1053, 951, 1430),
    "port-vertical": (1692, 1053, 2069, 1429),
}
OUT = Path(__file__).resolve().parents[1] / "src" / "assets" / "guandu-strategic-points"

request = Request(SOURCE_URL, headers={"User-Agent": "samguk-mable-atlas-builder"})
with urlopen(request, timeout=60) as response:
    raw = response.read()
image = Image.open(BytesIO(raw)).convert("RGBA")
if image.size != EXPECTED_SIZE:
    raise SystemExit(f"Unexpected Guandu atlas size: {image.size}, expected {EXPECTED_SIZE}")

OUT.mkdir(parents=True, exist_ok=True)
for name, bounds in CROPS.items():
    crop = image.crop(bounds)
    expected = (bounds[2] - bounds[0], bounds[3] - bounds[1])
    if crop.size != expected:
        raise SystemExit(f"Invalid crop size for {name}: {crop.size}, expected {expected}")
    destination = OUT / f"{name}.png"
    crop.save(destination, format="PNG", optimize=True)
    check = Image.open(destination)
    if check.size != expected or check.format != "PNG":
        raise SystemExit(f"Failed to verify cropped image: {destination}")
    print(f"{destination.name}: {check.size[0]}x{check.size[1]} ({destination.stat().st_size} bytes)")
