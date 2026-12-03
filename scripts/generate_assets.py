#!/usr/bin/env python3
"""
Generate 100% original, code-drawn transparent PNG assets for BugLens: Spot the Bug.
Zero external images, stock art, or third-party trademarks.
Requires: Pillow (pip install pillow)
"""

from __future__ import annotations

import math
from pathlib import Path
from PIL import Image, ImageDraw

OUT_DIR = Path(__file__).resolve().parent.parent / "Assets" / "Textures"
OUT_DIR.mkdir(parents=True, exist_ok=True)


def draw_dashed_circle(
    draw: ImageDraw.ImageDraw,
    cx: float,
    cy: float,
    radius: float,
    color: tuple[int, int, int, int],
    width: int = 8,
    segments: int = 16,
) -> None:
    step = 360.0 / segments
    for i in range(segments):
        if i % 2 == 0:
            start = i * step
            end = start + step * 0.62
            draw.arc(
                [cx - radius, cy - radius, cx + radius, cy + radius],
                start=start,
                end=end,
                fill=color,
                width=width,
            )


def make_bug_marker(
    filename: str,
    accent: tuple[int, int, int, int],
    glow: tuple[int, int, int, int],
    kind: str,
) -> None:
    size = 512
    img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    cx, cy = size // 2, size // 2

    # Outer translucent radar halo
    draw.ellipse([36, 36, size - 36, size - 36], fill=glow)
    draw_dashed_circle(draw, cx, cy, 212, accent, width=10, segments=20)

    # Corner targeting brackets (QA reticle aesthetic)
    bracket_len = 54
    b_pad = 64
    b_w = 12
    corners = [
        ((b_pad, b_pad), (b_pad + bracket_len, b_pad), (b_pad, b_pad + bracket_len)),
        ((size - b_pad, b_pad), (size - b_pad - bracket_len, b_pad), (size - b_pad, b_pad + bracket_len)),
        ((b_pad, size - b_pad), (b_pad + bracket_len, size - b_pad), (b_pad, size - b_pad - bracket_len)),
        ((size - b_pad, size - b_pad), (size - b_pad - bracket_len, size - b_pad), (size - b_pad, size - b_pad - bracket_len)),
    ]
    for p0, p1, p2 in corners:
        draw.line([p0, p1], fill=accent, width=b_w)
        draw.line([p0, p2], fill=accent, width=b_w)

    # Dark slate core badge
    draw.ellipse([112, 112, size - 112, size - 112], fill=(18, 22, 30, 238), outline=accent, width=12)

    if kind == "glitch":
        # Critical visual glitch: offset scan-bars + exclamation hazard
        draw.rectangle([168, 178, 348, 206], fill=(239, 68, 68, 220))
        draw.rectangle([152, 224, 330, 248], fill=(248, 113, 113, 210))
        draw.rectangle([184, 266, 360, 290], fill=(255, 255, 255, 235))
        draw.rectangle([164, 308, 304, 330], fill=(239, 68, 68, 200))
        # Center warning triangle outline
        tri = [(cx, 154), (344, 344), (168, 344)]
        draw.polygon(tri, outline=(255, 255, 255, 245), width=10)
        draw.rectangle([cx - 10, 212, cx + 10, 286], fill=(255, 255, 255, 255))
        draw.ellipse([cx - 12, 302, cx + 12, 326], fill=(255, 255, 255, 255))
    elif kind == "misplaced":
        # Major misplaced UI element: misaligned ghost wireframe vs shifted box
        draw.rounded_rectangle([162, 174, 304, 292], radius=16, outline=(148, 163, 184, 220), width=8)
        draw.rounded_rectangle([208, 220, 350, 338], radius=16, fill=(245, 158, 11, 230), outline=(255, 255, 255, 255), width=8)
        # Offset arrow
        draw.line([(186, 198), (242, 254)], fill=(255, 255, 255, 255), width=10)
        draw.polygon([(256, 268), (222, 260), (248, 234)], fill=(255, 255, 255, 255))
    elif kind == "label":
        # Minor broken label: tag outline with torn/missing text bars & "?"
        tag_pts = [(164, 204), (294, 204), (356, 256), (294, 308), (164, 308)]
        draw.polygon(tag_pts, fill=(14, 116, 144, 235), outline=(255, 255, 255, 255), width=9)
        draw.ellipse([306, 244, 330, 268], fill=(18, 22, 30, 255), outline=(255, 255, 255, 255), width=5)
        # Broken placeholder bars simulating [MISSING_KEY]
        draw.rectangle([188, 234, 240, 250], fill=(255, 255, 255, 245))
        draw.rectangle([248, 234, 286, 250], fill=(56, 189, 248, 255))
        draw.rectangle([188, 264, 276, 280], fill=(255, 255, 255, 200))

    img.save(OUT_DIR / filename, "PNG")


def make_panel_bg(
    filename: str,
    width: int,
    height: int,
    radius: int,
    fill: tuple[int, int, int, int],
    border: tuple[int, int, int, int],
    accent_bar: tuple[int, int, int, int] | None = None,
) -> None:
    img = Image.new("RGBA", (width, height), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    pad = 12
    draw.rounded_rectangle(
        [pad, pad, width - pad, height - pad],
        radius=radius,
        fill=fill,
        outline=border,
        width=6,
    )
    if accent_bar is not None:
        draw.rounded_rectangle(
            [pad + 3, pad + 3, width - pad - 3, pad + 26],
            radius=radius // 2,
            fill=accent_bar,
        )
    img.save(OUT_DIR / filename, "PNG")


def make_logo() -> None:
    size = 512
    img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    # Dark slate rounded app badge
    draw.rounded_rectangle([20, 20, size - 20, size - 20], radius=96, fill=(15, 23, 42, 255), outline=(56, 189, 248, 255), width=14)
    # Reticle ring
    cx, cy = 236, 236
    draw.ellipse([96, 96, 376, 376], fill=(30, 41, 59, 255), outline=(248, 250, 252, 255), width=16)
    # Magnifying handle
    draw.line([(336, 336), (434, 434)], fill=(239, 68, 68, 255), width=34)
    draw.ellipse([416, 416, 452, 452], fill=(239, 68, 68, 255))
    # Stylized geometric QA bug inside lens
    draw.ellipse([176, 174, 296, 304], fill=(239, 68, 68, 255), outline=(255, 255, 255, 255), width=8)
    draw.ellipse([204, 144, 268, 198], fill=(15, 23, 42, 255), outline=(255, 255, 255, 255), width=8)
    draw.line([(236, 194), (236, 302)], fill=(15, 23, 42, 255), width=8)
    # Bug legs
    for y_off in (206, 238, 270):
        draw.line([(146, y_off), (178, y_off)], fill=(248, 250, 252, 255), width=10)
        draw.line([(294, y_off), (326, y_off)], fill=(248, 250, 252, 255), width=10)
    # White spots on shell
    for sx, sy in [(208, 224), (264, 224), (210, 266), (262, 266)]:
        draw.ellipse([sx - 10, sy - 10, sx + 10, sy + 10], fill=(248, 250, 252, 255))

    img.save(OUT_DIR / "buglens_logo.png", "PNG")


def main() -> None:
    make_bug_marker("bug_glitch_critical.png", (239, 68, 68, 255), (239, 68, 68, 48), "glitch")
    make_bug_marker("bug_misplaced_major.png", (245, 158, 11, 255), (245, 158, 11, 48), "misplaced")
    make_bug_marker("bug_label_minor.png", (56, 189, 248, 255), (56, 189, 248, 48), "label")
    make_panel_bg(
        "hud_card_bg.png",
        1024,
        540,
        36,
        fill=(15, 23, 42, 238),
        border=(148, 163, 184, 255),
        accent_bar=(239, 68, 68, 255),
    )
    make_panel_bg(
        "hud_topbar_bg.png",
        1024,
        168,
        28,
        fill=(15, 23, 42, 224),
        border=(56, 189, 248, 230),
        accent_bar=None,
    )
    make_logo()
    print("Generated 6 original PNG assets in", OUT_DIR)


if __name__ == "__main__":
    main()
