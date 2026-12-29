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


PAGE_ART = {
    "Signal": {
        "src": "./media/spt-01.webp",
        "alt": "A hardware shop doorway with a worn stone step.",
    },
    "Signal · 30-day starter plan": {
        "src": "./media/extra-plan-shoe-repairs.webp",
        "alt": "A shoe repairs stall inside Cardiff Market.",
        "credit": ("Sionk", "CC BY-SA 4.0", "https://creativecommons.org/licenses/by-sa/4.0", "https://commons.wikimedia.org/wiki/File:Shoe_Repairs_Cardiff_Market.jpg"),
    },
    "Signal · The science of spotting patterns": {
        "src": "./media/spt-10.webp",
        "alt": "A bright high street with a bakery, chemist and post office.",
    },
    "Signal · Courses and resources for learning to spot patterns": {
        "src": "./media/extra-courses-bookshop.webp",
        "alt": "Wenlock Books, an old timber-framed bookshop.",
        "credit": ("MichaelMaggs", "CC BY-SA 3.0", "https://creativecommons.org/licenses/by-sa/3.0", "https://commons.wikimedia.org/wiki/File:Bookshop_in_Much_Wenlock.jpg"),
    },
    "Signal · Open-source GitHub repos": {
        "src": "./media/spt-02.webp",
        "alt": "A cobbler bench with shoe lasts on the wall.",
    },
    "Signal · Social media and community sources": {
        "src": "./media/extra-social-yard.webp",
        "alt": "A quiet yard beside an open barn.",
    },
    "Signal · Drill library": {
        "src": "./media/extra-drills-ironmonger.webp",
        "alt": "The crowded interior of a traditional ironmonger.",
        "credit": ("Peter Facey", "CC BY-SA 2.0", "https://creativecommons.org/licenses/by-sa/2.0", "https://commons.wikimedia.org/wiki/File:Interior_detail_of_Streets_Ironmongers,_Brockenhurst_-_geograph.org.uk_-_170725.jpg"),
    },
}

PAGE_TILES = {
    "Signal": [("Look", "The picture comes first."), ("Call", "Say what you see."), ("Check", "A clue is a guess.")],
    "Signal · 30-day starter plan": [("5 min", "One short drill a day."), ("12", "Baseline calls."), ("30", "Days, then choose.")],
    "Signal · The science of spotting patterns": [("See", "Practice trains the eye."), ("Chunk", "Experts store patterns."), ("Check", "Intuition needs feedback.")],
    "Signal · Courses and resources for learning to spot patterns": [("Start", "Short reps first."), ("Price", "Checked on the page."), ("Ask", "Nothing bought without your OK.")],
    "Signal · Open-source GitHub repos": [("Tools", "Building blocks."), ("Stars", "As GitHub showed them."), ("Fit", "None is a ready trainer.")],
    "Signal · Social media and community sources": [("Colour", "Not proof."), ("Low", "Most items stay low."), ("Named", "Experts rated Medium.")],
    "Signal · Drill library": [("Look", "The picture is the question."), ("Tap", "Or choose a short call."), ("Reveal", "Then one next step.")],
}


def credit_html(credit: tuple[str, str, str, str] | None) -> str:
    if not credit:
        return ""
    author, licence, licence_url, source = credit
    return (
        f'<p class="credit">{html.escape(author)} · '
        f'<a href="{html.escape(licence_url)}" target="_blank" rel="noopener noreferrer">{html.escape(licence)}</a>'
        f' · <a href="{html.escape(source)}" target="_blank" rel="noopener noreferrer">source</a></p>'
    )


def lead_with_visual(rendered: str) -> str:
    title = ""
    match = re.search(r"<h1[^>]*>(.*?)</h1>", rendered)
    if match:
        title = re.sub(r"<[^>]+>", "", match.group(1))
    art = PAGE_ART.get(title, PAGE_ART["Signal"])
    tiles = PAGE_TILES.get(title, PAGE_TILES["Signal"])
    tile_html = "".join(
        f'<div class="idea-tile"><strong>{html.escape(name)}</strong><span>{html.escape(detail)}</span></div>'
        for name, detail in tiles
    )
    banner = (
        '<div class="page-visual">'
        f'<img src="{html.escape(art["src"])}" alt="{html.escape(art["alt"])}">'
        f'{credit_html(art.get("credit"))}'
        "</div>"
        f'<div class="idea-tiles">{tile_html}</div>'
    )
    if match:
        rendered = rendered[: match.end()] + "\n" + banner + rendered[match.end() :]
    else:
        rendered = banner + rendered
    return fold_lead(rendered)


def fold_lead(rendered: str) -> str:
    marker = '<div class="idea-tiles">'
    start = rendered.find(marker)
    if start < 0:
        return rendered
    end = rendered.find("</div>", start)
    # idea-tiles contains nested divs; find the closing of the tiles block
    depth = 0
    index = start
    while index < len(rendered):
        if rendered.startswith("<div", index):
            depth += 1
            index = rendered.find(">", index) + 1
            continue
        if rendered.startswith("</div>", index):
            depth -= 1
            index += 6
            if depth == 0:
                break
            continue
        index += 1
    lead = rendered[index:].lstrip()
    cuts = [lead.find("<h2"), lead.find("<details>")]
    cuts = [cut for cut in cuts if cut >= 0]
    cut = min(cuts) if cuts else -1
    if cut <= 0:
        return rendered
    open_html = lead[:cut].strip()
    if not open_html:
        return rendered
    folded = f'<details class="lead-notes"><summary>Read the notes</summary>\n{open_html}\n</details>\n'
    return rendered[:index] + "\n" + folded + lead[cut:]


def fold_long_sections(rendered: str) -> str:
    parts = re.split(r"(<h2\b[^>]*>.*?</h2>)", rendered)
    if len(parts) < 3:
        return rendered
    out = [parts[0]]
    index = 1
    while index < len(parts):
        heading = parts[index]
        body = parts[index + 1] if index + 1 < len(parts) else ""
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
