import { describe, expect, it } from "vitest";
import {
  analyze, toCsv, parseTable, judgeFormula, judgeTarget, judgeIndicator,
  gradeOf, SIGNALS, VERSION,
} from "../assets/metricfit.js";
import { SAMPLE_BUSY_KO, SAMPLE_CLEAN_KO, SAMPLE_BUSY_EN, SAMPLE_CLEAN_EN } from "../data/samples.js";

describe("Metricfit — 칸 읽기", () => {
  it("산식이 셈이 되는지 가른다", () => {
    expect(judgeFormula("(이수 인원 ÷ 대상 인원) × 100").ok).toBe(true);
    expect(judgeFormula("정리 완료 건수").ok).toBe(true);
    expect(judgeFormula("").ok).toBe(false);
    expect(judgeFormula("업무 개선").vague).toBe(true);
    expect(judgeFormula("고객 만족도 향상").vague).toBe(true);
    expect(judgeFormula("Service improvement").vague).toBe(true);
  });

  it("목표에 단위가 있는지 가른다", () => {
    expect(judgeTarget("85% 이상").ok).toBe(true);
    expect(judgeTarget("1,200건").ok).toBe(true);
    expect(judgeTarget("20시간 이상").ok).toBe(true);
    expect(judgeTarget("20 hours or more").ok).toBe(true);
    expect(judgeTarget("개선").ok).toBe(false);
    expect(judgeTarget("").ok).toBe(false);
  });

  it("지표 한 줄을 일곱 칸으로 나눈다", () => {
    const row = { name: "교육 이수율", formula: "(이수 ÷ 대상) × 100", target: "85% 이상", cadence: "반기", source: "교육관리시스템", type: "결과", baseline: "78%" };
    const j = judgeIndicator(row);
    expect(j.formula).toBe(1);
    expect(j.unit).toBe(1);
    expect(j.baseline).toBe(1);
    expect(j.direction).toBe(1);
    expect(j.cadence).toBe(1);
    expect(j.source).toBe(1);
    expect(j.type).toBe(1);
  });

  it("수시·내부는 얇은 칸으로 센다", () => {
    const j = judgeIndicator({ name: "업무 개선", formula: "업무 개선", target: "개선", cadence: "수시", source: "내부", type: "", baseline: "-" });
    expect(j.cadence).toBe(0.5);
    expect(j.source).toBe(0.5);
    expect(j.type).toBe(0);
  });

  it("탭 표와 머리글 순서를 읽는다", () => {
    const text = "목표\t지표명\t산식\t측정주기\t자료원\n85% 이상\t이수율\t(이수÷대상)×100\t반기\t시스템\n";
    const { rows } = parseTable(text);
    expect(rows.length).toBe(1);
    expect(rows[0].name).toBe("이수율");
    expect(rows[0].target).toBe("85% 이상");
    expect(rows[0].cadence).toBe("반기");
  });
});

describe("Metricfit — 표본 판정", () => {
  it("결손이 많은 표본은 81.7 B", () => {
    const r = analyze(SAMPLE_BUSY_KO);
    expect(r.ok).toBe(true);
    expect(r.score).toBe(81.7);
    expect(r.grade).toBe("B");
    expect(r.axes).toEqual({
      formula: 16.4, unit: 13.6, baseline: 10.9, direction: 3.6,
      cadence: 9.5, source: 9.5, duplicate: 9.1, type: 9.1,
    });
    expect(Math.round(SIGNALS.reduce((a, s) => a + r.axes[s.key], 0) * 10) / 10).toBe(81.7);
  });

  it("지표·측정 가능·결손 칸을 센다", () => {
    const r = analyze(SAMPLE_BUSY_KO);
    expect(r.stats.indicators).toBe(11);
    expect(r.stats.complete).toBe(2);
    expect(r.stats.missing).toBe(9);
    expect(r.stats.gaps).toBe(14);
    expect(r.stats.duplicates).toBe(1);
    expect(r.stats.coverage).toBe(81.8);
  });

  it("결손마다 지적 코드가 있고 지표 행을 가리킨다", () => {
    const r = analyze(SAMPLE_BUSY_KO);
    const codes = new Set(r.findings.map((f) => f.code));
    for (const code of ["formula_vague", "no_unit", "no_baseline", "no_direction", "cadence_loose", "source_loose", "dup_name", "no_type"]) {
      expect(codes.has(code), code).toBe(true);
    }
    const dir = r.findings.find((f) => f.code === "no_direction");
    expect(dir.rows).toContain(3);
    expect(dir.data.count).toBe(7);
  });

  it("가장 약한 지표는 30.0점이다", () => {
    const r = analyze(SAMPLE_BUSY_KO);
    const worst = [...r.items].sort((a, b) => a.score - b.score)[0];
    expect(worst.name).toBe("업무 개선");
    expect(worst.score).toBe(30);
    expect(worst.issues).toContain("formula_vague");
    expect(worst.issues).toContain("no_unit");
  });

  it("측정 가능한 표본은 100.0 A+ 이고 지적이 없다", () => {
    const r = analyze(SAMPLE_CLEAN_KO);
    expect(r.score).toBe(100);
    expect(r.grade).toBe("A+");
    expect(r.findings.length).toBe(0);
    expect(r.stats.complete).toBe(8);
    expect(r.stats.gaps).toBe(0);
  });

  it("영문 표본도 같은 점수로 판정한다", () => {
    const r = analyze(SAMPLE_BUSY_EN);
    expect(r.score).toBe(81.7);
    expect(r.grade).toBe("B");
    expect(r.stats.gaps).toBe(14);
    const clean = analyze(SAMPLE_CLEAN_EN);
    expect(clean.score).toBe(100);
    expect(clean.findings.length).toBe(0);
  });
});

describe("Metricfit — 규칙 하나씩", () => {
  const head = "지표명,산식,목표,측정주기,자료원,구분,기준값\n";
  const run = (body) => analyze(head + body);

  it("같은 이름의 지표를 중복으로 센다", () => {
    const r = run("이수율,(이수÷대상)×100,85% 이상,반기,시스템,결과,78%\n이수율,(이수÷대상)×100,90% 이상,반기,시스템,결과,78%\n");
    expect(r.stats.duplicates).toBe(1);
    expect(r.findings.some((f) => f.code === "dup_name")).toBe(true);
  });

  it("같은 산식의 다른 이름도 중복으로 센다", () => {
    const r = run("이수율,(이수÷대상)×100,85% 이상,반기,시스템,결과,78%\n참여율,(이수÷대상)×100,85% 이상,반기,시스템,결과,78%\n");
    expect(r.findings.some((f) => f.code === "dup_formula")).toBe(true);
  });

  it("방향 표기가 없으면 지적한다", () => {
    const r = run("이수율,(이수÷대상)×100,85%,반기,시스템,결과,78%\n");
    expect(r.findings.some((f) => f.code === "no_direction")).toBe(true);
    expect(r.items[0].credit.direction).toBe(0);
  });

  it("지표가 너무 많으면 지적한다", () => {
    const rows = Array.from({ length: 13 }, (_, i) => `지표${i},(a÷b)×100,${80 + i}% 이상,분기,시스템,결과,70%`).join("\n");
    const r = run(rows + "\n");
    expect(r.findings.some((f) => f.code === "too_many")).toBe(true);
  });

  it("빈 표는 empty 오류를 준다", () => {
    expect(analyze("   ").error).toBe("empty");
  });
});

describe("Metricfit — 내보내기와 공개값", () => {
  it("CSV는 지표 수보다 한 줄 많다", () => {
    const r = analyze(SAMPLE_BUSY_KO);
    const csv = toCsv(r, "ko");
    expect(csv.charCodeAt(0)).toBe(0xfeff);
    expect(csv.trim().split("\n").length).toBe(r.stats.indicators + 1);
  });

  it("등급·버전이 공개돼 있다", () => {
    expect(VERSION).toBe("1.0.0");
    expect(gradeOf(95)).toBe("A+");
    expect(gradeOf(81.7)).toBe("B");
    expect(gradeOf(59)).toBe("D");
    expect(SIGNALS.length).toBe(8);
  });
});
