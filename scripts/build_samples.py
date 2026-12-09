#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""표본 지표 표 두 벌(한글·영문)을 만든다 — 결손이 많은 성과계획 / 측정 가능한 성과계획.

기관·수치는 모두 가상(한빛공단)이고 실제 개인정보는 없다.

실행: python3 scripts/build_samples.py
"""
from __future__ import annotations

import json
import pathlib

ROOT = pathlib.Path(__file__).resolve().parents[1]
DATA = ROOT / "data"

HEAD_KO = ["지표명", "산식", "목표", "측정주기", "자료원", "구분", "기준값"]
HEAD_EN = ["Indicator", "Formula", "Target", "Cadence", "Source", "Type", "Baseline"]

BUSY = [
    ("교육 이수율", "(이수 인원 ÷ 대상 인원) × 100", "85% 이상", "반기", "교육관리시스템", "결과", "78%"),
    ("교육 만족도", "설문 평균 점수", "4.5점", "연 1회", "설문 결과", "결과", "4.2점"),
    ("기록물 정리 건수", "정리 완료 건수", "1,200건", "월", "기록관리시스템", "산출", ""),
    ("정보공개 처리율", "(처리 건수 ÷ 접수 건수) × 100", "95%", "분기", "정보공개시스템", "결과", "91%"),
    ("직원 교육시간", "교육시간 합계 ÷ 인원", "20시간 이상", "연 1회", "교육관리시스템", "결과", "16시간"),
    ("업무 개선", "업무 개선", "개선", "수시", "내부", "", "-"),
    ("민원 처리 만족도", "만족 응답 수 ÷ 전체 응답 수 × 100", "90%", "분기", "민원시스템", "결과", "87%"),
    ("기록물 정리 건수", "검토 완료 건수", "900건", "월", "기록관리시스템", "산출", "800건"),
    ("자료 보존율", "(보존 건수 ÷ 전체 건수) × 100", "99.9%", "연 1회", "기록관리시스템", "결과", "99.9%"),
    ("고객 서비스", "고객 만족도 향상", "10% 향상", "반기", "설문 결과", "과정", "-"),
    ("예산 집행률", "(집행액 ÷ 예산액) × 100", "95%", "월", "예산시스템", "결과", "88%"),
]

CLEAN = [
    ("교육 이수율", "(이수 인원 ÷ 대상 인원) × 100", "85% 이상", "반기", "교육관리시스템", "결과", "78%"),
    ("교육 만족도", "만족 응답 수 ÷ 전체 응답 수 × 100", "90% 이상", "연 1회", "설문 결과", "결과", "86%"),
    ("기록물 정리 건수", "정리 완료 건수", "1,200건 이상", "분기", "기록관리시스템", "산출", "900건"),
    ("정보공개 처리율", "(처리 건수 ÷ 접수 건수) × 100", "95% 이상", "분기", "정보공개시스템", "결과", "91%"),
    ("직원 교육시간", "교육시간 합계 ÷ 인원", "20시간 이상", "연 1회", "교육관리시스템", "결과", "16시간"),
    ("자료 보존율", "(보존 건수 ÷ 전체 건수) × 100", "99.9% 이상", "연 1회", "기록관리시스템", "결과", "99.9%"),
    ("예산 집행률", "(집행액 ÷ 예산액) × 100", "95% 이상", "월간", "예산시스템", "결과", "88%"),
    ("민원 처리 만족도", "만족 응답 수 ÷ 유효 응답 수 × 100", "90% 이상", "분기", "민원시스템", "결과", "87%"),
]

BUSY_EN = [
    ("Training completion rate", "(trained staff ÷ target staff) × 100", "85% or more", "Half-yearly", "Training system", "Outcome", "78%"),
    ("Training satisfaction", "Average survey score", "4.5 points", "Yearly", "Survey results", "Outcome", "4.2 points"),
    ("Records filed", "Records filed", "1,200 cases", "Monthly", "Records system", "Output", ""),
    ("Disclosure handled rate", "(handled cases ÷ received cases) × 100", "95%", "Quarterly", "Disclosure system", "Outcome", "91%"),
    ("Staff training hours", "Total hours ÷ staff", "20 hours or more", "Yearly", "Training system", "Outcome", "16 hours"),
    ("Service improvement", "Service improvement", "improved", "As needed", "Internal", "", "-"),
    ("Complaint satisfaction", "Satisfied replies ÷ all replies × 100", "90%", "Quarterly", "Complaint system", "Outcome", "87%"),
    ("Records filed", "Records reviewed", "900 cases", "Monthly", "Records system", "Output", "800 cases"),
    ("Preservation rate", "(preserved items ÷ all items) × 100", "99.9%", "Yearly", "Records system", "Outcome", "99.9%"),
    ("Customer service", "Customer satisfaction improvement", "10% up", "Half-yearly", "Survey results", "Process", "-"),
    ("Budget execution rate", "(spent ÷ budget) × 100", "95%", "Monthly", "Budget system", "Outcome", "88%"),
]

CLEAN_EN = [
    ("Training completion rate", "(trained staff ÷ target staff) × 100", "85% or more", "Half-yearly", "Training system", "Outcome", "78%"),
    ("Training satisfaction", "Satisfied replies ÷ all replies × 100", "90% or more", "Yearly", "Survey results", "Outcome", "86%"),
    ("Records filed", "Records filed", "1,200 cases or more", "Quarterly", "Records system", "Output", "900 cases"),
    ("Disclosure handled rate", "(handled cases ÷ received cases) × 100", "95% or more", "Quarterly", "Disclosure system", "Outcome", "91%"),
    ("Staff training hours", "Total hours ÷ staff", "20 hours or more", "Yearly", "Training system", "Outcome", "16 hours"),
    ("Preservation rate", "(preserved items ÷ all items) × 100", "99.9% or more", "Yearly", "Records system", "Outcome", "99.9%"),
    ("Budget execution rate", "(spent ÷ budget) × 100", "95% or more", "Monthly", "Budget system", "Outcome", "88%"),
    ("Complaint satisfaction", "Satisfied replies ÷ valid replies × 100", "90% or more", "Quarterly", "Complaint system", "Outcome", "87%"),
]


def tsv_text(rows, header) -> str:
    out = ["\t".join(header)]
    for cells in rows:
        out.append("\t".join(cells))
    return "\n".join(out) + "\n"


def main() -> None:
    pairs = [
        ("sample-busy-ko.tsv", tsv_text(BUSY, HEAD_KO)),
        ("sample-clean-ko.tsv", tsv_text(CLEAN, HEAD_KO)),
        ("sample-busy-en.tsv", tsv_text(BUSY_EN, HEAD_EN)),
        ("sample-clean-en.tsv", tsv_text(CLEAN_EN, HEAD_EN)),
    ]
    for name, text in pairs:
        (DATA / name).write_text(text, encoding="utf-8")

    js = ["/*! 표본 — 모두 가상 기관(한빛공단)의 가상 성과지표. 실제 개인정보는 없다. */"]
    for const, name in [
        ("SAMPLE_BUSY_KO", "sample-busy-ko.tsv"),
        ("SAMPLE_CLEAN_KO", "sample-clean-ko.tsv"),
        ("SAMPLE_BUSY_EN", "sample-busy-en.tsv"),
        ("SAMPLE_CLEAN_EN", "sample-clean-en.tsv"),
    ]:
        text = (DATA / name).read_text(encoding="utf-8")
        js.append(f'export const {const} = {json.dumps(text, ensure_ascii=False)};')
    js.append(
        """
export function sample(kind, lang = 'ko') {
  const en = lang === 'en';
  if (kind === 'clean') return en ? SAMPLE_CLEAN_EN : SAMPLE_CLEAN_KO;
  return en ? SAMPLE_BUSY_EN : SAMPLE_BUSY_KO;
}
"""
    )
    (DATA / "samples.js").write_text("\n".join(js), encoding="utf-8")
    print(f"4개 표 → data/*.tsv, data/samples.js (결손 {len(BUSY)}행 · 측정가능 {len(CLEAN)}행)")


if __name__ == "__main__":
    main()
