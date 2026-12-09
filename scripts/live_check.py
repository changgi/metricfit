#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""라이브 실조작 검증 — https://changgi.github.io/metricfit/ 에서 직접 눌러 확인한다.

사용법: python3 scripts/live_check.py [URL]
"""
from __future__ import annotations

import os
import pathlib
import re
import sys

for cand in (pathlib.Path("/workspace/pwlibs"), pathlib.Path.home() / "pwlibs"):
    if cand.exists():
        os.environ["LD_LIBRARY_PATH"] = str(cand) + ":" + os.environ.get("LD_LIBRARY_PATH", "")
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))

import sandbox_browser as sb  # noqa: E402
from playwright.sync_api import sync_playwright  # noqa: E402

HANGUL = re.compile(r"[\uac00-\ud7af]")


def main() -> int:
    url = (sys.argv[1] if len(sys.argv) > 1 else "https://changgi.github.io/metricfit/").rstrip("/") + "/"
    results: list[tuple[str, bool, str]] = []
    errors: list[str] = []

    def check(name, ok, detail=""):
        results.append((name, bool(ok), detail))
        print(("  ✓ " if ok else "  ✗ ") + name + (f" — {detail}" if detail else ""))

    with sync_playwright() as p:
        b = sb.launch(p, attempts=5, retry_wait=(0.5, 1.0, 2.0, 3.0))
        ctx = b.new_context(viewport={"width": 1920, "height": 1080}, accept_downloads=True)
        page = ctx.new_page()
        page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
        page.on("pageerror", lambda e: errors.append(str(e)))
        resp = page.goto(url, wait_until="load")
        page.wait_for_function("document.querySelector('#score').textContent.trim() !== '—'", timeout=30000)

        check("HTTP 200", resp is not None and resp.status == 200, str(resp.status if resp else "none"))
        check("h1 하나", page.locator("h1").count() == 1)
        check("표본 점수 81.7", page.inner_text("#score") == "81.7", page.inner_text("#score"))
        check("등급 B", page.inner_text("#grade") == "B", page.inner_text("#grade"))
        check("발견 8건", page.locator("#findings li").count() == 8, str(page.locator("#findings li").count()))
        check("여덟 신호 막대", page.locator("#axis-bars .axis").count() == 8)
        check("지표 막대 11", page.locator("#indicator-chart .srow").count() == 11)
        check("결손 표 11줄", page.locator("#matrix-table tbody tr").count() == 11)
        check("결손 칸 88", page.locator("#matrix-table td.cell").count() == 88)
        check("빠진 칸 14", page.inner_text("#k-gaps") == "14", page.inner_text("#k-gaps"))

        page.click('.seg[data-sev="high"]')
        page.wait_for_timeout(200)
        check("높음 필터 3건", page.locator("#findings li").count() == 3, str(page.locator("#findings li").count()))
        page.click('.seg[data-sev="all"]')

        with page.expect_download(timeout=20000) as dl:
            page.click("#export-csv")
        check("CSV 내려받기", dl.value.suggested_filename.endswith(".csv"), dl.value.suggested_filename)

        page.click("#sample-clean")
        page.wait_for_function("document.querySelector('#score').textContent.trim() === '100.0'", timeout=20000)
        page.wait_for_selector("#findings .finding--empty", timeout=10000)
        check("측정 가능 표본 100.0", page.inner_text("#score") == "100.0")
        check("A+ 등급", page.inner_text("#grade") == "A+")

        page2 = ctx.new_page()
        err2: list[str] = []
        page2.on("console", lambda m: err2.append(m.text) if m.type == "error" else None)
        page2.on("pageerror", lambda e: err2.append(str(e)))
        page2.goto(url + "?lang=en", wait_until="load")
        page2.wait_for_function("document.querySelector('#score').textContent.trim() !== '—'", timeout=30000)
        body = page2.inner_text("body")
        ratio = len(HANGUL.findall(body)) / max(1, len(re.findall(r"[A-Za-z\uac00-\ud7af]", body)))
        check("영문판 한글 0.001 미만", ratio < 0.001, f"{ratio:.4f}")
        check("영문 표본 점수 81.7", page2.inner_text("#score") == "81.7", page2.inner_text("#score"))
        check("영문판 콘솔 0", len(err2) == 0, "; ".join(err2[:2]))

        m = b.new_context(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True)
        mp = m.new_page()
        mp.goto(url, wait_until="load")
        mp.wait_for_timeout(1200)
        over = mp.evaluate("() => Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) - window.innerWidth")
        check("390px 넘침 0", over <= 0, f"{over}px")
        b.close()

    check("콘솔 오류 0", len([e for e in errors if "favicon" not in e.lower()]) == 0, "; ".join(errors[:3]))
    ok = sum(1 for _, passed, _ in results if passed)
    print(f"\n{ok}/{len(results)} 통과")
    return 0 if ok == len(results) else 1


if __name__ == "__main__":
    sys.exit(main())
