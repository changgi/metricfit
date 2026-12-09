#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Metricfit 아이콘·공유 카드(og.png 1200×630)를 만든다. 화면과 같은 팔레트, Pillow 만 사용.

실행: python3 scripts/make_og.py
"""
from __future__ import annotations

import pathlib

from PIL import Image, ImageDraw, ImageFont

ROOT = pathlib.Path(__file__).resolve().parents[1]
ASSETS = ROOT / "assets"

FONT_SANS = ["/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Regular.otf", "/usr/share/fonts/truetype/nanum/NanumGothic.ttf"]
FONT_SANS_B = ["/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Bold.otf", "/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Regular.otf", "/usr/share/fonts/truetype/nanum/NanumGothicBold.ttf"]
FONT_SERIF_B = ["/usr/share/fonts/pickle-hwp/NotoSerifCJKkr-Bold.otf", "/usr/share/fonts/pickle-hwp/NotoSerifCJKkr-Regular.otf", "/usr/share/fonts/truetype/nanum/NanumMyeongjoBold.ttf"]
FONT_MONO = ["/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf"]

PAPER = (245, 242, 233)
CARD = (255, 253, 247)
INK = (22, 29, 47)
INK2 = (42, 51, 71)
MUT = (74, 83, 102)
FAINT = (95, 89, 76)
RULE = (215, 210, 196)
NAVY = (36, 71, 61)
SIGNAL = (161, 63, 38)
GREEN = (28, 92, 70)
AMBER = (125, 98, 8)
TRACK = (231, 226, 212)


def _font(paths, size):
    for p in paths:
        if pathlib.Path(p).exists():
            try:
                return ImageFont.truetype(p, size)
            except OSError:
                continue
    return ImageFont.load_default()


def sans(size):
    return _font(FONT_SANS, size)


def sans_b(size):
    return _font(FONT_SANS_B, size)


def serif_b(size):
    return _font(FONT_SERIF_B, size)


def mono(size):
    return _font(FONT_MONO, size)


SVG = (
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" role="img" aria-label="Metricfit">\n'
    '<rect width="64" height="64" rx="13" fill="#24473d"/>\n'
    '<rect x="13" y="36" width="9" height="16" rx="2" fill="#c7d8cf"/>\n'
    '<rect x="27" y="28" width="9" height="24" rx="2" fill="#e2ece7"/>\n'
    '<rect x="41" y="18" width="9" height="34" rx="2" fill="#f6f3e9"/>\n'
    '<path d="M10 26h44" stroke="#c45c3a" stroke-width="2.6" stroke-dasharray="4 3" stroke-linecap="round"/>\n'
    "</svg>\n"
)


def icons() -> None:
    (ASSETS / "favicon.svg").write_text(SVG, encoding="utf-8")
    for size, name in [(32, "favicon-32.png"), (180, "apple-touch-icon.png"), (192, "icon-192.png"), (512, "icon-512.png")]:
        img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
        d = ImageDraw.Draw(img)
        s = size / 64
        d.rounded_rectangle([0, 0, size - 1, size - 1], radius=int(size * 13 / 64), fill=NAVY)
        for x, y, w, h, col in [(13, 36, 9, 16, (199, 216, 207)), (27, 28, 9, 24, (226, 236, 231)), (41, 18, 9, 34, (246, 243, 233))]:
            d.rounded_rectangle([x * s, y * s, (x + w) * s, (y + h) * s], radius=max(1, int(2 * s)), fill=col)
        for i in range(0, 44, 7):
            d.line([(10 + i) * s, 26 * s, (13 + i) * s, 26 * s], fill=(196, 92, 58), width=max(1, int(2.6 * s)))
        img.save(ASSETS / name)


def og_card() -> None:
    W, H = 1200, 630
    img = Image.new("RGB", (W, H), PAPER)
    d = ImageDraw.Draw(img)
    for x in range(0, W, 40):
        d.line([x, 0, x, H], fill=(238, 234, 224), width=1)
    for y in range(0, H, 40):
        d.line([0, y, W, y], fill=(238, 234, 224), width=1)
    d.rectangle([0, 0, W, 10], fill=NAVY)

    d.rounded_rectangle([64, 54, 118, 108], radius=12, fill=NAVY)
    for x, y, w, h, col in [(76, 84, 6, 12, (199, 216, 207)), (88, 76, 6, 20, (226, 236, 231)), (100, 68, 6, 28, (246, 243, 233))]:
        d.rectangle([x, y, x + w, y + h], fill=col)
    for i in range(0, 20, 5):
        d.line([74 + i, 66, 77 + i, 66], fill=(196, 92, 58), width=2)
    d.text((136, 50), "Metricfit", font=serif_b(40), fill=INK)
    d.text((138, 106), "성과지표 측정 판정 · measurable metrics", font=sans(17), fill=MUT)

    d.text((64, 168), "이 지표는", font=serif_b(56), fill=INK)
    d.text((64, 238), "측정되는가", font=serif_b(56), fill=INK)
    d.text((64, 330), "산식·단위·기준선·방향·주기·자료원을 여덟 신호로 견주어", font=sans(22), fill=INK2)
    d.text((64, 366), "연말에 채점할 수 없는 지표를 짚습니다. 표는 브라우저 안에서만.", font=sans(22), fill=INK2)

    d.rounded_rectangle([742, 116, 1142, 524], radius=18, fill=CARD, outline=RULE, width=2)
    d.text((770, 140), "표본 · 한빛공단 성과계획", font=sans_b(18), fill=INK)

    d.rounded_rectangle([770, 176, 834, 238], radius=10, fill=(245, 237, 214), outline=AMBER, width=2)
    d.text((792, 190), "B", font=serif_b(34), fill=AMBER)
    d.text((852, 176), "81.7", font=serif_b(44), fill=NAVY)
    d.text((984, 200), "/ 100", font=mono(19), fill=FAINT)
    d.text((852, 226), "11지표 · 결손 14칸 · 측정 가능 2", font=sans(14), fill=MUT)

    cols = ["산식", "단위", "기준선", "방향"]
    x0 = 770
    for i, c in enumerate(cols):
        d.text((x0 + 176 + i * 46, 268), c, font=sans_b(10), fill=MUT)
    rows = [
        ("교육 이수율", ["✓", "✓", "✓", "✓"]),
        ("교육 만족도", ["✓", "✓", "✓", "—"]),
        ("기록물 정리", ["✓", "✓", "—", "—"]),
        ("업무 개선", ["—", "—", "—", "✓"]),
        ("예산 집행률", ["✓", "✓", "✓", "—"]),
    ]
    y = 286
    for name, marks in rows:
        d.text((770, y + 3), name, font=sans(12), fill=INK2)
        for i, m in enumerate(marks):
            cx = x0 + 176 + i * 46
            col = (226, 239, 231) if m == "✓" else (247, 230, 224)
            d.rounded_rectangle([cx, y, cx + 30, y + 20], radius=5, fill=col)
            d.text((cx + 10, y + 3), m, font=sans_b(11), fill=GREEN if m == "✓" else SIGNAL)
        y += 38

    d.text((770, 470), "방향이 비어 있는 지표 7개 · 산식이 셈이 안 되는 지표 2개", font=sans(13), fill=MUT)

    d.text((64, 536), "changgi.github.io/metricfit · MIT · no server", font=mono(19), fill=MUT)
    img.save(ROOT / "og.png")


if __name__ == "__main__":
    icons()
    og_card()
    print("icons + og.png written")
