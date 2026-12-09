#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Metricfit 영문 사전을 만든다(키 = 화면에 보이는 한국어 그대로).

  python3 scripts/build_dict.py     → data/i18n-ko-en.json
"""
from __future__ import annotations

import json
import pathlib

ROOT = pathlib.Path(__file__).resolve().parents[1]

DICT = {
    "__title_en": "Metricfit — Is this indicator measurable?",
    "__meta": {
        "og:locale": "en_US",
        "og:title": "Is this indicator measurable?",
        "og:description": "Eight signals for a performance indicator — formula, unit, baseline, direction, cadence, source, type and duplicates. The table never leaves the browser.",
        "twitter:title": "Metricfit — Is this indicator measurable?",
        "twitter:description": "Find the indicators that cannot be scored at year end. In the browser only.",
        "description": "Paste the indicator table of a performance plan and Metricfit weighs eight signals — formula, target unit, baseline, direction, cadence, source, indicator type and duplicates — then names the indicators and cells that cannot be scored at year end. The table never leaves the browser.",
    },
    "__css": "",
    # ── 머리말 · 내비 ─────────────────────────────────────────────
    "Metricfit 홈": "Metricfit home",
    "성과지표 측정 판정": "Performance indicator verdict",
    "주요 섹션": "Main sections",
    "지표": "Indicators",
    "판정": "Verdict",
    "지도": "Map",
    "결손": "Gaps",
    "할 일": "To do",
    "보고서": "Report",
    "규칙": "Rules",
    "지표 표 넣기로 바로 가기": "Skip to the indicator table",
    # ── 히어로 ──────────────────────────────────────────────────
    "이 지표는": "Is this indicator",
    "측정되는가": "measurable?",
    "성과계획서의 지표 표를 그대로 넣으면 지표마다 여덟 신호 — 산식, 목표 단위, 기준선, 개선 방향, 측정주기, 자료원, 지표 구분, 중복 — 를 견주어 어느 지표를 연말에 채점할 수 없게 되는지 가려냅니다. 빠진 칸은 지표 이름과 함께 짚고, 고칠 순서를 남깁니다. 표는 저장되지도 전송되지도 않습니다.":
        "Paste the indicator table of a performance plan and Metricfit weighs each indicator against eight signals — formula, target unit, baseline, direction of improvement, cadence, data source, indicator type and duplicates — then names which indicators cannot be scored at year end. The empty cells are listed with the indicator name, and the order to fix them is left behind. The table is neither stored nor sent.",
    "바로 판정하기": "Try the sample",
    "내 지표 넣기": "Try my own table",
    "판정 규칙": "Verdict rules",
    "판정 신호": "signals",
    "결손 요소": "cells",
    "점 만점": "points",
    "전송": "sent",
    # ── 표본 카드 ────────────────────────────────────────────────
    "표본 성과계획 판정 요약": "Sample performance plan verdict summary",
    "표본 · 한빛공단 성과계획": "Sample · Hanbit Corporation performance plan",
    "11지표 · 7열": "11 indicators · 7 columns",
    "결손 14칸": "14 empty cells",
    "산식": "Formula",
    "목표 단위": "Target unit",
    "기준선": "Baseline",
    "방향": "Direction",
    "점수": "Score",
    "업무 개선": "Service improvement",
    "산식·단위·기준선": "Formula, unit, baseline",
    "고객 서비스": "Customer service",
    "산식·기준선": "Formula, baseline",
    "측정 가능": "Measurable",
    "방향 없음": "No direction",
    "중복": "Duplicates",
    "여덟 신호 가운데 넷": "Four of the eight signals",
    # ── 01 입력 ─────────────────────────────────────────────────
    "01 — 지표": "01 — Indicators",
    "지표 표를 그대로 넣으세요": "Paste the indicator table as it is",
    "엑셀에서 지표 표를 복사해 붙여넣으면 탭으로 나뉜 그대로 읽습니다. CSV로 저장해 올려도 됩니다. 필요한 열은 지표명·산식·목표·측정주기·자료원이고, 구분(결과·산출·과정)과 기준값(현재값)은 있으면 함께 판정합니다. 열 이름을 알아보고 순서가 달라도 찾아 읽습니다.":
        "Copy the indicator table from a spreadsheet: the tabs are read as they are, and a CSV file works too. The columns you need are indicator, formula, target, cadence and source; type (outcome, output, process) and baseline (current value) are judged when present. Column names are detected even when their order differs.",
    "성과지표": "Performance indicators",
    "표 파일 고르기": "Choose a table file",
    "표본 — 결손이 많은 계획": "Sample — a plan with many gaps",
    "표본 — 측정 가능한 계획": "Sample — a measurable plan",
    "판정하기": "Judge",
    "비우기": "Clear",
    "지표 표": "Indicator table",
    "예: 지표명·산식·목표·측정주기·자료원·구분·기준값 — 산식은 “(이수 인원 ÷ 대상 인원) × 100”처럼 쓰고, 목표는 “85% 이상”처럼 단위와 방향을 함께 적으면 좋습니다.":
        "Example: indicator, formula, target, cadence, source, type, baseline — write the formula as “(trained ÷ target) × 100”, and the target as “85% or more” with its unit and direction.",
    # ── 02 판정 ─────────────────────────────────────────────────
    "02 — 판정": "02 — Verdict",
    "어느 지표부터 손볼까": "Which indicator to fix first",
    "점수는 여덟 신호의 합입니다. 점수와 별도로, 이 도구가 보지 못하는 것(지표가 사업 목표와 맞는지, 목표값이 타당한지, 측정 비용이 얼마인지)을 늘 함께 적습니다.":
        "The score is the sum of eight signals. Apart from the score, the tool always states what it cannot see: whether the indicator fits the programme goal, whether the target is fair, and what measurement costs.",
    "측정 정합 점수": "Measurement score",
    "높음": "High",
    "보통": "Medium",
    "낮음": "Low",
    "여덟 신호": "Eight signals",
    "발견한 것": "What was found",
    "전체": "All",
    "심각도 필터": "Severity filter",
    # ── 03 지도 ─────────────────────────────────────────────────
    "03 — 지도": "03 — Map",
    "지표마다 어디가 비었나": "Which cell is empty, indicator by indicator",
    "막대 하나가 지표 하나이고, 길이는 그 지표가 여덟 신호에서 얻은 점수입니다. 60점 선을 넘지 못한 지표는 붉게 표시합니다. 아래 표는 일곱 결손 요소를 지표마다 견줍니다.":
        "One bar is one indicator, measured by the points it won from the eight signals. An indicator below the 60 point line turns red. The table below compares the seven cells for every indicator.",
    "지표별 점수": "Score by indicator",
    "손볼 곳 있음": "Some work to do",
    "채점 불가": "Cannot be scored",
    "빠진 칸": "Empty cells",
    "중복 지표": "Duplicate indicators",
    # ── 04 결손 ─────────────────────────────────────────────────
    "04 — 결손": "04 — Gaps",
    "채울 칸을 지표마다 견주기": "Which cells to fill, indicator by indicator",
    "산식·단위·기준선·방향·주기·자료원·구분 일곱 칸입니다. 채운 칸은 표시하고, 빈 칸은 그 지표가 연말에 채점되지 못하는 이유가 됩니다. 마지막 중복 열은 같은 이름·산식이 겹치는지를 따로 보여 줍니다.":
        "Seven cells: formula, unit, baseline, direction, cadence, source and type. A filled cell is marked; an empty one is the reason the indicator cannot be scored at year end. The last column shows separately whether a name or a formula repeats.",
    "결손 표": "Gap table",
    "단위": "Unit",
    "주기": "Cadence",
    "자료원": "Source",
    "구분": "Type",
    # ── 05 할 일 ────────────────────────────────────────────────
    "05 — 할 일": "05 — To do",
    "이번에 고칠 세 가지": "Three things to fix now",
    "점수를 가장 많이 잃은 신호부터 정합니다. 고친 뒤 같은 표를 다시 넣어 점수와 결손 칸이 어떻게 움직이는지 남기세요.":
        "Start with the signal that lost the most points. After fixing, paste the same table again and note how the score and the empty cells moved.",
    "확인 목록": "Check list",
    # ── 06 보고서 ───────────────────────────────────────────────
    "06 — 보고서": "06 — Report",
    "숫자에 조건을 붙여": "Numbers with their conditions",
    "지표마다 그 숫자가 나온 조건(지표 수·규칙 버전)을 함께 적습니다. 이 보고서는 목표값을 바꾸지 않고, 고칠 칸과 근거만 남깁니다.":
        "Every number carries the conditions it came from — the indicator count and the rule version. This report does not change a target; it leaves the cells to fix and the reason.",
    "문장 복사": "Copy text",
    "Markdown 저장": "Save Markdown",
    "CSV 저장": "Save CSV",
    "인쇄 · PDF": "Print · PDF",
    # ── 07 규칙 ─────────────────────────────────────────────────
    "07 — 규칙": "07 — Rules",
    "무엇을 세고, 무엇은 세지 않는가": "What is counted, what is not",
    "산식은 셈이 되어야 한다": "A formula has to compute",
    "산식이 비었거나 “업무 개선”, “역량 강화”처럼 셈 없이 뜻만 있는 말이면 측정 불가로 봅니다. 분자와 분모, 또는 세는 단위(건·명·시간)가 있어야 연말에 같은 방식으로 다시 셀 수 있습니다.":
        "An empty formula, or words such as “improve the service” with no arithmetic, count as unmeasurable. A numerator and denominator, or a unit to count (cases, people, hours), is what lets the same number be counted the same way at year end.",
    "목표에는 단위·방향·기준선이 붙는다": "A target carries a unit, a direction and a baseline",
    "“85% 이상”처럼 단위와 방향이 함께 있어야 하고, “90%”처럼 숫자만 있으면 방향을 알 수 없어 지적합니다. 기준선(현재값)이 없으면 개선폭을 말할 수 없고, 측정주기와 자료원이 비면 연말에 누가 어떤 자료로 채점하는지 정해지지 않은 것입니다.":
        "“85% or more” carries the unit and the direction together; a bare “90%” leaves the direction unknown, so it is flagged. Without a baseline the improvement cannot be stated, and an empty cadence or source leaves it undecided who scores the indicator, from which data, at year end.",
    "표는 남지 않는다": "The table stays nowhere",
    "붙여넣은 표는 브라우저 안에서만 읽고, 판정이 끝나면 아무것도 저장하지 않습니다. 내려받는 보고서·CSV는 사용자가 직접 저장할 때만 만들어집니다. 표본은 모두 가상 기관의 가상 성과계획입니다.":
        "The pasted table is read inside the browser and nothing is stored when the verdict ends. The report and CSV are produced only when you download them. Every sample is a fictional performance plan of a fictional institution.",
    "이 도구는 지표의 칸만 봅니다. 그 지표가 사업 목표와 맞는지, 목표값이 달성 가능한지, 측정에 드는 비용이 적절한지는 판정하지 못합니다. 채점 기준과 목표값은 담당 부서와 성과관리 부서가 함께 정할 몫입니다.":
        "This tool sees the cells only. It cannot judge whether the indicator fits the programme goal, whether the target is achievable, or whether measurement costs are reasonable. The scoring rule and the target belong to the programme office and the performance office together.",
    # ── 바닥글 ──────────────────────────────────────────────────
    "성과계획서의 지표 표에서 산식·단위·기준선·방향·주기·자료원·구분·중복을 여덟 신호로 견주어, 연말에 채점할 수 없는 지표와 빠진 칸을 짚는 정적 페이지입니다. 표를 저장하거나 어디로 보내지 않습니다.":
        "A static page that weighs the formula, unit, baseline, direction, cadence, source, type and duplicates of a performance plan's indicators against eight signals and names the indicators and cells that cannot be scored at year end. The table is neither stored nor sent anywhere.",
    "GitHub 저장소": "GitHub repository",
    "사용 안내": "How to use",
    "MIT 라이선스": "MIT licence",
    "판정 기준": "Verdict rules",
    "만든 사람": "About the maker",
    "© 2026 송창기 · MIT License · 개인정보 처리 없음(no server)": "© 2026 Song Chang-gi · MIT License · no personal data (no server)",
    "버전": "version",
    "· 외부 CDN 0 · 정적 페이지": "· no external CDN · static page",
    "이 도구는 브라우저에서 지표 표를 셉니다. JavaScript를 켜 주세요.": "This tool counts the indicator table in your browser. Please turn JavaScript on.",
    "바닥글 링크": "Footer links",
}


def main() -> None:
    path = ROOT / "data" / "i18n-ko-en.json"
    path.write_text(json.dumps(DICT, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    keys = [k for k in DICT if not k.startswith("__")]
    print(f"{len(keys)} keys → {path.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
