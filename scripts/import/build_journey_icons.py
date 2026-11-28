"""Copy the user-supplied journey logos verbatim into the snapshot media folder.

IMPORTANT: the user explicitly asked to use their images as-is. Do NOT crop,
resize, or make the background transparent. Source paths are the exact files
the user supplied on 2026-11-28. Keep in sync with journey-icons.json (UUID
names) and build_publish_source.py (order).
"""
import json
import shutil
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / ".snapshot" / "media"
OUT.mkdir(parents=True, exist_ok=True)

# Order matches the experience section:
# 哈理工, 华东师大, SMG, 明略, 爱奇艺, bilibili, 马上消费
SOURCES = [
    ("harbin", r"E:\chromeDownload\ChatGPT 图像 2026年11月28日 13_25_07-1.png"),
    ("bilibili", r"E:\chromeDownload\ChatGPT 图像 2026年11月28日 13_25_13-5.png"),
    ("smg", r"E:\chromeDownload\东方卫视红色标志图标.png"),
    ("minglue", r"E:\chromeDownload\ChatGPT 图像 2026年11月28日 13_25_09-3.png"),
    ("iqiyi", r"E:\chromeDownload\ChatGPT 图像 2026年11月28日 13_25_11-4.png"),
    ("ecnu", r"E:\chromeDownload\ChatGPT 图像 2026年11月28日 13_25_09-2.png"),
    ("mashang", r"E:\chromeDownload\ChatGPT 图像 2026年11月28日 13_25_14-6.png"),
]

manifest_path = ROOT / "scripts/import/journey-icons.json"
manifest = json.loads(manifest_path.read_text(encoding="utf-8"))

for key, path in SOURCES:
    source = Path(path)
    if not source.exists():
        raise SystemExit("Missing source image: " + path)
    stem = manifest[key].rsplit(".", 1)[0]
    name = stem + source.suffix.lower()
    shutil.copyfile(source, OUT / name)
    manifest[key] = name
    print(key, "->", name)

manifest_path.write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")
print("output:", OUT)
