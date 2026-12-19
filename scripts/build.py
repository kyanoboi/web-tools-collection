#!/usr/bin/env python3
"""
Generate README.md (English), README_ZH.md (Chinese), and docs/data.js
from the canonical bilingual dataset data/resources.json.

Usage:
    python3 scripts/build.py
"""
from collections import defaultdict
import json
import os
import re
from urllib.parse import urlparse

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA_PATH = os.path.join(ROOT, "data", "resources.json")
DOCS_DIR = os.path.join(ROOT, "docs")


def slugify_anchor(text: str) -> str:
    """Match GitHub Markdown heading anchor generation (including emoji leading hyphen)."""
    s = text.lower()
    s = re.sub(r"[^\w\s\u4e00-\u9fff-]", "", s)
    s = re.sub(r" ", "-", s)
    return s


def short_link_label(url: str) -> str:
    """Produce a concise, uniform Markdown link label for a URL."""
    parsed = urlparse(url)
    host = parsed.netloc.lower()
    if host.startswith("www."):
        host = host[4:]
    if host == "github.com":
        parts = [p for p in parsed.path.split("/") if p]
        if len(parts) >= 2 and parts[0] != "topics":
            return "GitHub"
        return host + parsed.path
    return host


def format_tags(tag_ids, tags_meta, lang: str) -> str:
    if not tag_ids:
        return "—"
    return " ".join(f"`{tags_meta[t][lang]}`" for t in tag_ids)


def validate(data: dict) -> None:
    tags = data["tags"]
    cat_map = {c["id"]: {s["id"] for s in c["subcategories"]} for c in data["categories"]}
    seen = set()
    for it in data["items"]:
        url_key = it["url"].strip().rstrip("/")
        if url_key in seen:
            raise ValueError(f"Duplicate URL detected: {it['url']}")
        seen.add(url_key)
        if it["cat"] not in cat_map:
            raise ValueError(f"Unknown category '{it['cat']}' on {it['name_en']}")
        if it["sub"] not in cat_map[it["cat"]]:
            raise ValueError(f"Unknown subcategory '{it['sub']}' on {it['name_en']}")
        for t in it["tags"]:
            if t not in tags:
                raise ValueError(f"Unknown tag '{t}' on {it['name_en']}")
        for field in ("name_en", "name_zh", "desc_en", "desc_zh", "url"):
            if not it.get(field):
                raise ValueError(f"Missing '{field}' on item: {it}")


def render_table(items, tags_meta, lang: str) -> list[str]:
    if lang == "en":
        lines = ["| Name | Link | Description | Tags |", "| --- | --- | --- | --- |"]
    else:
        lines = ["| 名称 | 链接 | 说明 | 标签 |", "| --- | --- | --- | --- |"]
    name_k = f"name_{lang}"
    desc_k = f"desc_{lang}"
    for it in items:
        label = short_link_label(it["url"])
        name = it[name_k].replace("|", "\\|")
        desc = it[desc_k].replace("|", "\\|")
        tags = format_tags(it["tags"], tags_meta, lang)
        lines.append(f"| {name} | [{label}]({it['url']}) | {desc} | {tags} |")
    return lines


def render_readme(data: dict, lang: str) -> str:
    meta = data["meta"]
    tags_meta = data["tags"]
    categories = data["categories"]
    items = data["items"]
    total = len(items)
    cat_count = len(categories)
    oss_count = sum(1 for it in items if "oss" in it["tags"])
    featured = [it for it in items if it.get("featured")]
    repo = meta["repo"]
    homepage = meta["homepage"]

    grouped = defaultdict(list)
    for it in items:
        grouped[(it["cat"], it["sub"])].append(it)

    lines: list[str] = []

    # Banner
    lines.append('<p align="center">')
    lines.append('  <a href="https://github.com/kyanoboi/web-tools-collection">')
    lines.append('    <img src="./assets/banner.svg" alt="Web Tools Collection Banner" width="100%">')
    lines.append('  </a>')
    lines.append('</p>')
    lines.append("")

    # Language switch + badges
    lines.append('<p align="center">')
    if lang == "en":
        lines.append('  <strong>English</strong> · <a href="./README_ZH.md">简体中文</a> · <a href="./docs/index.html">Live Directory Source</a> · <a href="' + homepage + '">Searchable Web App</a>')
    else:
        lines.append('  <a href="./README.md">English</a> · <strong>简体中文</strong> · <a href="./docs/index.html">在线导航源码</a> · <a href="' + homepage + '">可搜索导航站</a>')
    lines.append('</p>')
    lines.append("")

    lines.append('<p align="center">')
    lines.append(f'  <a href="https://github.com/{repo}/stargazers"><img src="https://img.shields.io/github/stars/{repo}?style=flat-square&color=f59e0b" alt="Stars"></a>')
    lines.append(f'  <img src="https://img.shields.io/badge/Resources-{total}-0ea5e9?style=flat-square" alt="Resources count">')
    lines.append(f'  <img src="https://img.shields.io/badge/Open_Source-{oss_count}-10b981?style=flat-square" alt="Open Source count">')
    lines.append(f'  <img src="https://img.shields.io/badge/Categories-{cat_count}-6366f1?style=flat-square" alt="Categories count">')
    lines.append(f'  <a href="https://github.com/{repo}/actions/workflows/link-check.yml"><img src="https://github.com/{repo}/actions/workflows/link-check.yml/badge.svg" alt="Link Check"></a>')
    lines.append(f'  <a href="./LICENSE"><img src="https://img.shields.io/badge/License-MIT-slate?style=flat-square" alt="License: MIT"></a>')
    lines.append(f'  <a href="./CONTRIBUTING.md"><img src="https://img.shields.io/badge/PRs-welcome-brightgreen?style=flat-square" alt="PRs Welcome"></a>')
    lines.append('</p>')
    lines.append("")

    # Intro
    if lang == "en":
        lines.append(
            f"> A bilingual (EN/ZH) curated collection of **{total} useful web tools, AI apps, open-source software, "
            f"learning resources, and delightful websites** — cleaned, categorized, tagged, and checked for dead links."
        )
        lines.append("")
        lines.append(f"🔎 **Prefer instant search & tag filtering?** Try the [searchable navigation site]({homepage}) (supports English / 中文 switching, dark mode, and bookmarks).")
    else:
        lines.append(
            f"> 面向全球的中英双语精选导航，收录 **{total} 个高价值 AI 工具、开源软件、在线效率神器、"
            f"学习资源与有趣网站**——统一排版、清晰分类、标签筛选、定期死链检测。"
        )
        lines.append("")
        lines.append(f"🔎 **想要更快的体验？** 欢迎使用 [可搜索网页导航站]({homepage})（支持中英切换、实时搜索、标签筛选、暗色模式与本地收藏）。")
    lines.append("")
    lines.append("---")
    lines.append("")

    # Editor's Picks
    if lang == "en":
        lines.append(f"## ⭐ Editor's Picks ({len(featured)})")
        lines.append("")
        lines.append("Handpicked standouts to start with:")
    else:
        lines.append(f"## ⭐ 精选推荐 ({len(featured)})")
        lines.append("")
        lines.append("初次来访建议先从这批最具代表性的宝藏网站开始：")
    lines.append("")
    lines.extend(render_table(featured, tags_meta, lang))
    lines.append("")
    lines.append("---")
    lines.append("")

    # Table of Contents
    if lang == "en":
        lines.append("## 📑 Contents")
    else:
        lines.append("## 📑 目录")
    lines.append("")
    for cat in categories:
        cat_total = sum(len(grouped[(cat["id"], s["id"])]) for s in cat["subcategories"])
        heading = f"{cat['icon']} {cat[f'name_{lang}']}"
        lines.append(f"- [{heading}](#{slugify_anchor(heading)}) ({cat_total})")
        for sub in cat["subcategories"]:
            scount = len(grouped[(cat["id"], sub["id"])])
            sub_heading = sub[f"name_{lang}"]
            lines.append(f"  - [{sub_heading}](#{slugify_anchor(sub_heading)}) ({scount})")
    if lang == "en":
        lines.append(f"- [🏷️ Tag Legend](#{slugify_anchor('🏷️ Tag Legend')})")
        lines.append(f"- [🤝 Contributing](#{slugify_anchor('🤝 Contributing')})")
        lines.append(f"- [📈 Star History](#{slugify_anchor('📈 Star History')})")
    else:
        lines.append(f"- [🏷️ 标签说明](#{slugify_anchor('🏷️ 标签说明')})")
        lines.append(f"- [🤝 参与贡献](#{slugify_anchor('🤝 参与贡献')})")
        lines.append(f"- [📈 Star History](#{slugify_anchor('📈 Star History')})")
    lines.append("")
    lines.append("---")
    lines.append("")

    # Category sections
    for cat in categories:
        heading = f"{cat['icon']} {cat[f'name_{lang}']}"
        lines.append(f"## {heading}")
        lines.append("")
        lines.append(cat[f"desc_{lang}"])
        lines.append("")
        for sub in cat["subcategories"]:
            sub_items = grouped[(cat["id"], sub["id"])]
            if not sub_items:
                continue
            lines.append(f"### {sub[f'name_{lang}']}")
            lines.append("")
            lines.extend(render_table(sub_items, tags_meta, lang))
            lines.append("")
        lines.append("---")
        lines.append("")

    # Tag legend
    if lang == "en":
        lines.append("## 🏷️ Tag Legend")
        lines.append("")
        lines.append("`OSS` Open Source · `Free` Free to use · `Web` Works in browser · `Local` Runs locally / offline · `Desktop` Desktop app · `CLI` Command-line tool · `ZH` Primarily Chinese · `EN` Primarily English")
    else:
        lines.append("## 🏷️ 标签说明")
        lines.append("")
        lines.append("`开源` 开源项目 · `免费` 免费可用 · `网页` 浏览器打开即用 · `本地` 本地/离线处理无需上传 · `桌面` 桌面端应用 · `命令行` CLI 工具 · `中文` 主要为中文 · `英文` 主要为英文")
    lines.append("")
    lines.append("---")
    lines.append("")

    # Contributing
    if lang == "en":
        lines.append("## 🤝 Contributing")
        lines.append("")
        lines.append(f"Found an awesome web tool or spotted a broken link? Both **PRs and Issues** are welcome!")
        lines.append("")
        lines.append(f"- Submit a new tool via [GitHub Issue](https://github.com/{repo}/issues/new/choose) or open a Pull Request.")
        lines.append("- Add your entry to [`data/resources.json`](./data/resources.json) and run `python3 scripts/build.py` to regenerate `README.md`, `README_ZH.md`, and the web directory.")
        lines.append("- Read the full guidelines in [CONTRIBUTING.md](./CONTRIBUTING.md).")
    else:
        lines.append("## 🤝 参与贡献")
        lines.append("")
        lines.append("发现了好用的工具网站，或发现某个链接失效了？欢迎通过 **Issue 或 PR** 一起维护！")
        lines.append("")
        lines.append(f"- 通过 [GitHub Issue 模板](https://github.com/{repo}/issues/new/choose) 推荐新资源或反馈死链。")
        lines.append("- 也可直接编辑 [`data/resources.json`](./data/resources.json)，运行 `python3 scripts/build.py` 自动同步生成 `README.md`、`README_ZH.md` 与网页导航数据。")
        lines.append("- 详情请查看 [CONTRIBUTING.md](./CONTRIBUTING.md)。")
    lines.append("")
    lines.append("---")
    lines.append("")

    # Star History
    lines.append("## 📈 Star History")
    lines.append("")
    lines.append(f'<a href="https://star-history.com/#{repo}&Date">')
    lines.append(f'  <img src="https://api.star-history.com/svg?repos={repo}&type=Date" alt="Star History Chart" width="100%">')
    lines.append('</a>')
    lines.append("")

    # Footer
    if lang == "en":
        lines.append(f"> Licensed under the [MIT License](./LICENSE). Last updated: **{meta['updated']}**. If this collection saves you time, consider giving it a ⭐!")
    else:
        lines.append(f"> 本仓库采用 [MIT License](./LICENSE) 开源协议。最近更新：**{meta['updated']}**。如果这份合集帮到了你，欢迎点个 ⭐ Star 支持！")
    lines.append("")

    return "\n".join(lines)


def main() -> None:
    with open(DATA_PATH, encoding="utf-8") as f:
        data = json.load(f)

    validate(data)

    # Generate README.md (EN) & README_ZH.md (ZH)
    with open(os.path.join(ROOT, "README.md"), "w", encoding="utf-8") as f:
        f.write(render_readme(data, "en"))
    with open(os.path.join(ROOT, "README_ZH.md"), "w", encoding="utf-8") as f:
        f.write(render_readme(data, "zh"))

    # Generate docs/data.js for zero-CORS static web directory
    os.makedirs(DOCS_DIR, exist_ok=True)
    with open(os.path.join(DOCS_DIR, "data.js"), "w", encoding="utf-8") as f:
        f.write("// Auto-generated by scripts/build.py from data/resources.json\n")
        f.write("window.RESOURCES_DATA = ")
        json.dump(data, f, ensure_ascii=False, separators=(",", ":"))
        f.write(";\n")

    print(
        f"Built README.md, README_ZH.md, and docs/data.js "
        f"({len(data['items'])} resources across {len(data['categories'])} categories)."
    )


if __name__ == "__main__":
    main()
