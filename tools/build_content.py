#!/usr/bin/env python3
"""Render the training notes to HTML without changing facts, numbers, or links."""

import html
import json
import re
import sys
from pathlib import Path

import markdown
from markdown.extensions.toc import slugify

ROOT = Path(__file__).resolve().parents[1]
CONTENT = ROOT / "content"
OUT = ROOT / "data" / "pages.json"

PAGES = [
    ("about", "About", "README.md"),
    ("plan", "30-day plan", "plan.md"),
    ("science", "The science", "science.md"),
    ("courses", "Courses", "courses.md"),
    ("repos", "Repos", "repos.md"),
    ("social", "Social", "social.md"),
    ("drills", "Drill types", "drills.md"),
]

EXTENSIONS = ["tables", "fenced_code", "sane_lists", "toc"]
LIST_LINE = re.compile(r"^\s*(?:[-*+] |\d+\. )")


def loosen_blocks(text: str) -> str:
    """Keep source wording, but give Markdown the blank lines it needs for lists and quote lines."""
    lines = text.splitlines()
    out: list[str] = []
    for index, line in enumerate(lines):
        if LIST_LINE.match(line) and out and out[-1].strip() and not LIST_LINE.match(out[-1]) and not out[-1].lstrip().startswith(">"):
            out.append("")
        if (
            line.startswith(">")
            and line.strip() != ">"
            and out
            and out[-1].startswith(">")
            and out[-1].strip() != ">"
        ):
            out.append(">")
        out.append(line)
    return "\n".join(out) + "\n"


def render_markdown(text: str) -> str:
    def details_repl(match: re.Match) -> str:
        block = match.group(0)
        summary_match = re.search(r"<summary>.*?</summary>", block, re.S)
        summary = summary_match.group(0) if summary_match else ""
        inner = block
        if summary_match:
            inner = block[summary_match.end():]
        inner = inner.replace("</details>", "").strip()
        inner_html = markdown.markdown(inner, extensions=["tables", "fenced_code", "sane_lists"])
        return "\n\n<details>" + summary + "\n" + inner_html + "\n</details>\n\n"

    prepared = loosen_blocks(text)
    prepared = re.sub(r"<details>.*?</details>", details_repl, prepared, flags=re.S)
    rendered = markdown.markdown(prepared, extensions=EXTENSIONS)

    def quote_repl(match: re.Match) -> str:
        inner = match.group(1)
        if "What this means" in inner and "Say it better" in inner:
            parts = re.split(r"(?=<p><strong>Say it better</strong>)", inner, maxsplit=1)
            if len(parts) == 2:
                return (
                    f'<blockquote class="means">{parts[0]}</blockquote>\n'
                    f'<blockquote class="say">{parts[1]}</blockquote>'
                )
        if "Say it better" in inner:
            kind = "say"
        elif "What this means" in inner:
            kind = "means"
        else:
            kind = ""
        if not kind:
            return match.group(0)
        return f'<blockquote class="{kind}">{inner}</blockquote>'

    rendered = re.sub(r"<blockquote>(.*?)</blockquote>", quote_repl, rendered, flags=re.S)
    rendered = rendered.replace(
        "<p><strong>The point:</strong>",
        '<p class="point"><strong>The point:</strong>',
    )
    rendered = re.sub(
        r'<h2 id="words-to-own">Words to own</h2>',
        '<h2 class="words-title" id="words-to-own">Words to own</h2>',
        rendered,
    )
    rendered = rendered.replace("<table>", '<div class="table-scroll"><table>')
    rendered = rendered.replace("</table>", "</table></div>")
    rendered = lead_with_visual(rendered)
    rendered = fold_long_sections(rendered)
    return rendered


PAGE_VISUALS = {
    "Signal · 30-day starter plan": "Thirty days, five minutes, look then call.",
    "Signal · The science of spotting patterns": "Look, notice, then check the pattern.",
    "Signal · Courses and resources for learning to spot patterns": "Short reps beat long reading.",
    "Signal · Open-source GitHub repos": "Building blocks, not a ready-made trainer.",
    "Signal · Social media and community sources": "Community colour, not proof.",
    "Signal · Drill library": "The picture is the question.",
    "Signal": "See the pattern.",
}


def lead_with_visual(rendered: str) -> str:
    title = ""
    match = re.search(r"<h1[^>]*>(.*?)</h1>", rendered)
    if match:
        title = re.sub(r"<[^>]+>", "", match.group(1))
    caption = PAGE_VISUALS.get(title, "Look first, then read.")
    banner = (
        '<div class="page-visual" aria-hidden="true">'
        '<svg viewBox="0 0 360 120" xmlns="http://www.w3.org/2000/svg">'
        '<rect width="360" height="120" fill="#E7F0F8"/>'
        '<circle cx="72" cy="60" r="22" fill="#1F5A9A"/>'
        '<rect x="112" y="38" width="200" height="16" rx="8" fill="#C9D8E8"/>'
        '<rect x="112" y="66" width="148" height="16" rx="8" fill="#D4E4F2"/>'
        f'<text x="180" y="108" text-anchor="middle" fill="#1D1D1F" font-size="12" '
        f'font-family="-apple-system,BlinkMacSystemFont,sans-serif">{html.escape(caption)}</text>'
        "</svg></div>"
    )
    if match:
        return rendered[: match.end()] + "\n" + banner + rendered[match.end() :]
    return banner + rendered


def fold_long_sections(rendered: str) -> str:
    parts = re.split(r"(<h2\b[^>]*>.*?</h2>)", rendered)
    if len(parts) < 3:
        return rendered
    out = [parts[0]]
    index = 1
    first = True
    while index < len(parts):
        heading = parts[index]
        body = parts[index + 1] if index + 1 < len(parts) else ""
        if first or "words-to-own" in heading or "Words to own" in heading:
            out.append(heading)
            out.append(body)
            first = False
        else:
            out.append(f"<details><summary>{heading}</summary>\n{body}\n</details>")
        index += 2
    return "".join(out)


def textify(fragment: str) -> str:
    stripped = re.sub(r"<[^>]+>", " ", fragment)
    stripped = html.unescape(stripped)
    return re.sub(r"\s+", " ", stripped)


def check_fidelity(source: str, rendered: str, name: str) -> None:
    urls = re.findall(r"https?://[^\s<>)\]]+", source)
    missing_urls = []
    for url in urls:
        clean = url.rstrip(".,);")
        if clean not in rendered and clean.replace("&", "&amp;") not in rendered:
            missing_urls.append(clean)
    if missing_urls:
        raise SystemExit(f"{name}: missing URLs: {missing_urls}")

    visible = textify(rendered)
    numbers = set(re.findall(r"\d+(?:\.\d+)?", source))
    missing_numbers = sorted(
        (n for n in numbers if n not in visible and n not in rendered),
        key=lambda n: (len(n), n),
    )
    if missing_numbers:
        raise SystemExit(f"{name}: missing numbers: {missing_numbers}")

    source_items = len(re.findall(r"(?m)^\s*(?:[-*+] |\d+\. )", source))
    rendered_items = rendered.count("<li>")
    if rendered_items < source_items:
        raise SystemExit(f"{name}: lists collapsed ({rendered_items} items, source has {source_items})")


def main() -> None:
    pages = {}
    for key, title, filename in PAGES:
        source = (CONTENT / filename).read_text(encoding="utf-8")
        rendered = render_markdown(source)
        check_fidelity(source, rendered, filename)
        pages[key] = {"title": title, "html": rendered}
        ids = re.findall(r'id="([^"]+)"', rendered)
        print(f"{filename}: {len(rendered)} chars, {len(ids)} ids")
    OUT.write_text(json.dumps(pages, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"wrote {OUT}")


if __name__ == "__main__":
    sys.exit(main() or 0)
