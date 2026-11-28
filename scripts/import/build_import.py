import html
import json
import re
import uuid
from pathlib import Path

BASE = Path(__file__).resolve().parent / "sources"
OUT = Path(__file__).resolve().parent
OUT.mkdir(exist_ok=True)

def clean(text):
    text = re.sub(r"<[^>]+>", "", text)
    return html.unescape(text).strip()

def slugify(text):
    text = re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")
    return (text or "item")[:78]

def make_entry(kind, slug, title, link, category="", summary="", details=None):
    uid = str(uuid.uuid5(uuid.NAMESPACE_URL, kind + ":" + slug))
    return {
        "id": uid,
        "kind": kind,
        "slug": slug,
        "status": "draft",
        "featured": False,
        "position": 0,
        "category": category,
        "date": "",
        "cover": "",
        "link": link,
        "zh": {"title": title, "summary": summary, "body": "", "details": details or {}},
        "en": {"title": "", "summary": "", "body": "", "details": {}},
    }

items = []

# 1. WeChat articles
text = (BASE / "小新的转行日记_文章清单.html").read_text(encoding="utf-8")
for block in re.findall(r"<li>.*?</li>", text, re.S):
    href = re.search(r'href="([^"]+)"', block)
    cat = re.search(r'<span class="cat">([^<]*)</span>', block)
    title = re.search(r'<p class="title">.*?</span>(.*?)</a>', block, re.S)
    if not (href and title):
        continue
    link = html.unescape(href.group(1))
    title_text = clean(title.group(1))
    category = clean(cat.group(1)) if cat else ""
    slug = "wx-" + slugify(link.split("sn=")[-1][:32] if "sn=" in link else title_text)
    items.append(make_entry("articles", slug, title_text, link, category=category))

# 2. Bilibili videos (two lists)
for filename, category in [
    ("B站_小新的转行日记_视频清单.html", "小新的转行日记"),
    ("空城计算器_B站播放量前15视频.html", "空城计算器"),
]:
    text = (BASE / filename).read_text(encoding="utf-8")
    for block in re.findall(r"<tr>.*?</tr>", text, re.S):
        href = re.search(r'href="([^"]+)"', block)
        bv = re.search(r'<span class="bv">([^<]+)</span>', block)
        title = re.search(r'<td class="title"><a [^>]*>(.*?)</a>', block, re.S)
        if not (href and title):
            continue
        link = html.unescape(href.group(1))
        bv_text = clean(bv.group(1)) if bv else ""
        slug = "bv-" + slugify(bv_text or link)
        items.append(make_entry(
            "videos", slug, clean(title.group(1)), link,
            category=category, details={"BV号": bv_text},
        ))

# 3. GitHub projects
text = (BASE / "renduermai_GitHub项目清单.html").read_text(encoding="utf-8")
for block in re.findall(r"<li>.*?</li>", text, re.S):
    href = re.search(r'<span class="name"><a href="([^"]+)"', block)
    name = re.search(r'<span class="name"><a [^>]*>(.*?)</a>', block)
    desc = re.search(r'<div class="desc">(.*?)</div>', block, re.S)
    if not (href and name):
        continue
    link = html.unescape(href.group(1))
    name_text = clean(name.group(1))
    summary = clean(desc.group(1)) if desc else ""
    summary = summary.replace("（无描述）", "").strip()
    slug = "gh-" + slugify(name_text)
    items.append(make_entry("projects", slug, name_text, link, category="GitHub", summary=summary))

# stable ordering inside each kind
for kind in ("articles", "videos", "projects"):
    group = [x for x in items if x["kind"] == kind]
    for i, item in enumerate(group):
        item["position"] = i

counts = {kind: len([x for x in items if x["kind"] == kind]) for kind in ("articles", "videos", "projects")}

def sql_literal(value):
    return "'" + str(value).replace("'", "''") + "'"

lines = [
    "-- GENERATED 2026-11-28 · review before running in Supabase SQL Editor",
    "-- Safe mode: keep a backup and archive media instead of physically deleting objects.",
    "begin;",
    "create table if not exists public.profile_entries_backup_20261128 as select * from public.profile_entries;",
    "create table if not exists public.profile_media_backup_20261128 as select * from public.profile_media;",
    "delete from public.profile_entries;",
    "update public.profile_media set archived=true;",
    "",
]
for item in items:
    cols = ["id", "kind", "slug", "status", "featured", "position", "category", "date", "cover", "link", "zh", "en"]
    vals = [
        sql_literal(item["id"]), sql_literal(item["kind"]), sql_literal(item["slug"]),
        sql_literal(item["status"]), "false", str(item["position"]),
        sql_literal(item["category"]), sql_literal(item["date"]), sql_literal(item["cover"]),
        sql_literal(item["link"]),
        sql_literal(json.dumps(item["zh"], ensure_ascii=False)),
        sql_literal(json.dumps(item["en"], ensure_ascii=False)),
    ]
    lines.append("insert into public.profile_entries (" + ",".join(cols) + ") values (" + ",".join(vals) + ");")
lines += ["commit;", ""]

(OUT / "items.json").write_text(json.dumps(items, ensure_ascii=False, indent=2), encoding="utf-8")
(OUT / "seed.sql").write_text("\n".join(lines), encoding="utf-8")
print(json.dumps({"counts": counts, "total": len(items), "out": str(OUT)}, ensure_ascii=False))
