"""Normalise the seven journey logos: trim margins, keep ratio, make edge-connected white transparent, export PNG."""
import uuid
from collections import deque
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / ".snapshot" / "media"
OUT.mkdir(parents=True, exist_ok=True)

SOURCES = [
    ("harbin", r"C:\Users\11247\AppData\Roaming\LarkShell\OptimizeImage\0b4f21d1-a5f1-4d7b-b8e7-860f308c5625.jpeg"),
    ("ecnu", r"C:\Users\11247\AppData\Roaming\LarkShell\sdk_storage\b9d9d0e9f0a3373c1f6ea43d2c220bae\resources\images\img_v3_0217s_f8e48aa6-6186-4619-bab7-b7d61483ceeg.jpg"),
    ("smg", r"C:\Users\11247\.workbuddy\clipboard-images\clipboard-2026-11-28T04-34-56-971Z-d5c026e6.png"),
    ("minglue", r"C:\Users\11247\AppData\Roaming\LarkShell\sdk_storage\b9d9d0e9f0a3373c1f6ea43d2c220bae\resources\images\img_v3_0217s_af77bf55-b558-4279-bb36-218ddca4fd2g.jpg"),
    ("iqiyi", r"C:\Users\11247\AppData\Roaming\LarkShell\sdk_storage\b9d9d0e9f0a3373c1f6ea43d2c220bae\resources\images\img_v3_0217s_48b0b4a6-3be8-4336-b03a-a9f4e2f3770g.jpg"),
    ("bilibili", r"C:\Users\11247\AppData\Roaming\LarkShell\sdk_storage\b9d9d0e9f0a3373c1f6ea43d2c220bae\resources\images\img_v3_0217s_2fabd7d7-fd96-4cf1-839c-a613cd4e434g.jpg"),
    ("mashang", r"C:\Users\11247\AppData\Roaming\LarkShell\sdk_storage\b9d9d0e9f0a3373c1f6ea43d2c220bae\resources\images\img_v3_0217s_2e2616b3-feb7-4a60-bcab-8828c67c2d5g.jpg"),
]

HEIGHT = 200  # uniform artwork height; width follows each logo's own ratio
PAD = 6       # transparent padding so artwork never touches the card edge
WHITE = (255, 255, 255)

def trim_blank(im):
    """Crop white margins tight to the artwork; never touch artwork pixels."""
    rgb = im.convert("RGB")
    mask = rgb.point(lambda p: 255 if p < 250 else 0).convert("L")
    bbox = mask.getbbox()
    if not bbox:
        return rgb
    l, t, r, b = bbox
    return rgb.crop((l, t, r, b))

def transparent_edges(im, threshold=248):
    """Make only white pixels connected to the image border transparent.

    White areas enclosed by artwork (e.g. inside the university seal or between
    letter strokes) stay untouched, so no text/icon pixels are modified.
    """
    im = im.convert("RGBA")
    w, h = im.size
    px = im.load()
    seen = [[False] * w for _ in range(h)]
    q = deque()
    def is_white(x, y):
        r, g, b, _ = px[x, y]
        return r >= threshold and g >= threshold and b >= threshold
    for x in range(w):
        for y in (0, h - 1):
            if not seen[y][x] and is_white(x, y):
                seen[y][x] = True
                q.append((x, y))
    for y in range(h):
        for x in (0, w - 1):
            if not seen[y][x] and is_white(x, y):
                seen[y][x] = True
                q.append((x, y))
    while q:
        x, y = q.popleft()
        r, g, b, _ = px[x, y]
        px[x, y] = (r, g, b, 0)
        for nx, ny in ((x+1,y), (x-1,y), (x,y+1), (x,y-1)):
            if 0 <= nx < w and 0 <= ny < h and not seen[ny][nx] and is_white(nx, ny):
                seen[ny][nx] = True
                q.append((nx, ny))
    return im

def normalise(src):
    im = trim_blank(Image.open(src))
    scale = HEIGHT / im.height
    w = max(1, round(im.width * scale))
    im = im.resize((w, HEIGHT), Image.LANCZOS)
    rgba = transparent_edges(im)
    canvas = Image.new("RGBA", (w + 2 * PAD, HEIGHT + 2 * PAD), (255, 255, 255, 0))
    canvas.alpha_composite(rgba, (PAD, PAD))
    return canvas

manifest = {}
for key, path in SOURCES:
    name = str(uuid.uuid5(uuid.NAMESPACE_URL, "journey-icon:" + key)) + ".png"
    normalise(path).save(OUT / name, "PNG", optimize=True)
    manifest[key] = name
    print(key, "->", name)

(ROOT / "scripts/import/journey-icons.json").write_text(
    __import__("json").dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8"
)
print("output:", OUT)
