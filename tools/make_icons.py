#!/usr/bin/env python3
"""Draw the Signal icon: three ascending bars on an off-white tile."""

from pathlib import Path

from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[1]
INK = (65, 92, 120)
PAPER = (244, 245, 247)


def draw(size: int, pad: float) -> Image.Image:
    image = Image.new("RGB", (size, size), PAPER)
    pen = ImageDraw.Draw(image)
    margin = size * pad
    usable = size - 2 * margin
    gap = usable * 0.1
    bar_w = (usable - 2 * gap) / 3
    heights = (0.46, 0.7, 0.96)
    bottom = size - margin
    for index, height in enumerate(heights):
        left = margin + index * (bar_w + gap)
        top = bottom - usable * height
        radius = max(2, bar_w / 2)
        pen.rounded_rectangle([left, top, left + bar_w, bottom], radius=radius, fill=INK)
    return image


def main() -> None:
    icons = ROOT / "icons"
    icons.mkdir(exist_ok=True)
    draw(180, 0.18).save(icons / "icon-180.png")
    draw(192, 0.16).save(icons / "icon-192.png")
    draw(512, 0.16).save(icons / "icon-512.png")
    draw(512, 0.24).save(icons / "icon-maskable-512.png")
    draw(32, 0.12).save(ROOT / "favicon.png")
    print("icons written")


if __name__ == "__main__":
    main()
