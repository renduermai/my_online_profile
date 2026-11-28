import json
import uuid
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
ITEMS = json.loads((ROOT / "scripts/import/items.json").read_text(encoding="utf-8"))
ICONS = json.loads((ROOT / "scripts/import/journey-icons.json").read_text(encoding="utf-8"))

def uid(key):
    return str(uuid.uuid5(uuid.NAMESPACE_URL, "profile:" + key))

def entry(kind, slug, title, en_title="", summary="", details=None, category="", position=0):
    return {
        "id": uid(kind + ":" + slug), "kind": kind, "slug": slug,
        "status": "published", "featured": False, "position": position,
        "category": category, "date": "", "cover": "", "link": "",
        "zh": {"title": title, "summary": summary, "body": "", "details": details or {}},
        "en": {"title": en_title, "summary": "", "body": "", "details": {}},
    }

source = {"demo": False, "modules": [], "items": []}

modules = [
    ("home", 0, "首页", "Home", "个人介绍", "Introduction"),
    ("timeline", 1, "我的经历", "Experience", "", ""),
    ("skills", 2, "我的技能", "Skills", "", ""),
    ("projects", 3, "我的项目", "Projects", "GitHub 开源项目", "GitHub projects"),
    ("articles", 4, "我的技术文章", "Tech Articles", "微信公众号推送", "WeChat articles"),
    ("videos", 5, "我的 B 站", "Bilibili", "", ""),
    ("tools", 6, "小工具", "Tools", "", ""),
]
for kind, pos, zh, en, dzh, den in modules:
    source["modules"].append({"id": kind, "kind": kind, "enabled": True, "position": pos,
                              "zh": zh, "en": en, "description": dzh, "description_en": den, "href": ""})

source["items"].append(entry("home", "home", "小新", "Shane",
    "零基础转行 AI，记录学习、项目与真实思考。", {"身份标签": "小新 · Shane"}))

# Order is the user's requested sequence, including the new SMG entry.
# (slug, 中文名, 英文名, 官网)
journey = [
    ("harbin", "哈尔滨理工", "Harbin Univ. of Sci. & Tech.", "https://www.hrbust.edu.cn"),
    ("ecnu", "华东师范大学", "East China Normal Univ.", "https://www.ecnu.edu.cn"),
    ("smg", "SMG", "SMG (Shanghai Media Group)", "https://www.smg.cn"),
    ("minglue", "明略科技", "Mininglamp Technology", "https://www.mininglamp.com"),
    ("iqiyi", "爱奇艺", "iQIYI", "https://www.iqiyi.com"),
    ("bilibili", "bilibili", "bilibili", "https://www.bilibili.com"),
    ("mashang", "马上消费", "Mashang Consumer Finance", "https://www.msxf.com"),
]
for i, (slug, title, en_title, site) in enumerate(journey):
    item = entry("timeline", "exp-" + slug, title, en_title, "介绍整理中", position=i)
    item["cover"] = "media:" + ICONS[slug]
    item["link"] = site
    source["items"].append(item)

skills = [("SQL", 80), ("Python", 70), ("Langchain", 75), ("RAG", 70),
          ("Langgraph/Langsmith", 50), ("Skill", 65), ("Excel", 70)]
for i, (name, pct) in enumerate(skills):
    source["items"].append(entry("skills", "skill-" + name.lower().replace("/", "-").replace(" ", "-"),
                                 name, "", "", {"掌握程度": str(pct)}, position=i))

for item in ITEMS:
    clean = dict(item)
    clean["status"] = "published"
    source["items"].append(clean)

out = ROOT / "scripts/import/publish-source.json"
out.write_text(json.dumps(source, ensure_ascii=False, indent=2), encoding="utf-8")
print(json.dumps({"out": str(out), "items": len(source["items"]), "modules": len(source["modules"])}, ensure_ascii=False))
