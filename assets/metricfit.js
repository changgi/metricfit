/*!
 * metricfit.js — 성과지표 측정 가능성 판정 엔진 (브라우저·Node 공용, 의존 0)
 *
 * 입력: 지표 표 CSV/TSV (지표명, 산식, 목표, 측정주기, 자료원, 구분, 기준값)
 * 출력: 여덟 신호 점수·결손 요소·중복 지표·지표별 판정
 */

export const VERSION = "1.0.0";
export const RULE_DATE = "2026-12-09";

export const SIGNALS = [
  { key: "formula", ko: "산식", en: "Formula", max: 20 },
  { key: "unit", ko: "목표 단위", en: "Target unit", max: 15 },
  { key: "baseline", ko: "기준선", en: "Baseline", max: 15 },
  { key: "direction", ko: "방향", en: "Direction", max: 10 },
  { key: "cadence", ko: "측정주기", en: "Cadence", max: 10 },
  { key: "source", ko: "자료원", en: "Source", max: 10 },
  { key: "duplicate", ko: "중복", en: "Duplicates", max: 10 },
  { key: "type", ko: "지표 구분", en: "Indicator type", max: 10 },
];

const UNITS = /(%p|%|퍼센트|프로|명|건|회|점|시간|일|원|천원|만원|억원|백만원|개|개소|곳|쪽|페이지|권|종|배|위|등|초|분|m|km|㎢|kg|톤|ℓ|리터|GB|TB|percent|point|hour|day|week|month|year|case|item|session|person|people|staff|visit|page|won|krw)/i;
const VAGUE = /(향상|제고|강화|확대|증대|증진|도모|노력|추진|개선|활성화|고도화|내실화|늘리|줄이|improve|enhance|strengthen|expand|promote|increase|reduce|effort|strive)/i;
const CADENCE_LOOSE = /^(수시|as needed|ad hoc|irregular)$/i;
const DIRECTION = /(증가|감소|확대|축소|향상|제고|이상|이하|이내|달성률|유지|증가율|감소율|상승|하락|억제|절감|단축|개선|or more|or less|at least|at most|increase|decrease|improve|reduce|maintain|up|down)/i;
const TYPE_OK = /^(결과|성과|산출|과정|outcome|output|process|result)/i;

const norm = (s) => String(s == null ? "" : s).replace(/\s+/g, " ").trim();
const lower = (s) => norm(s).toLowerCase();

const HEADER_HINTS = {
  name: ["지표명", "지표", "성과지표", "name", "indicator"],
  formula: ["산식", "계산식", "측정방법", "formula", "calculation"],
  target: ["목표", "목표값", "목표치", "target", "goal"],
  cadence: ["측정주기", "주기", "측정주기", "cadence", "frequency"],
  source: ["자료원", "출처", "데이터출처", "source", "data"],
  type: ["구분", "지표구분", "유형", "type", "kind"],
  baseline: ["기준값", "기준선", "현재값", "전년", "baseline", "current"],
};

function pick(cells, keys) {
  const low = cells.map((c) => lower(c));
  return low.findIndex((c) => keys.some((k) => c === k.toLowerCase() || c.startsWith(k.toLowerCase())));
}

export function parseTable(text) {
  const lines = String(text || "").split(/\r?\n/).filter((l) => l.trim());
  if (!lines.length) return { rows: [], delimiter: "," };
  const delimiter = lines[0].includes("\t") ? "\t" : lines[0].includes("|") ? "|" : ",";
  const split = (line) => line.split(delimiter).map((c) => c.trim().replace(/^"(.*)"$/, "$1"));
  const first = split(lines[0]);
  const hasHeader = first.some((c) => Object.values(HEADER_HINTS).flat().some((k) => lower(c).includes(k.toLowerCase())));
  let cols = { name: 0, formula: 1, target: 2, cadence: 3, source: 4, type: 5, baseline: 6 };
  let start = 0;
  if (hasHeader) {
    start = 1;
    const g = (keys, fallback) => {
      const i = pick(first, keys);
      return i >= 0 ? i : fallback;
    };
    cols = {
      name: g(HEADER_HINTS.name, 0),
      formula: g(HEADER_HINTS.formula, 1),
      target: g(HEADER_HINTS.target, 2),
      cadence: g(HEADER_HINTS.cadence, 3),
      source: g(HEADER_HINTS.source, 4),
      type: g(HEADER_HINTS.type, 5),
      baseline: g(HEADER_HINTS.baseline, 6),
    };
  }
  const rows = [];
  for (let i = start; i < lines.length; i += 1) {
    const cells = split(lines[i]);
    const name = cols.name >= 0 ? cells[cols.name] : "";
    if (!name) continue;
    const at = (k) => (cols[k] >= 0 ? norm(cells[cols[k]]) : "");
    rows.push({ line: i + 1, name, formula: at("formula"), target: at("target"), cadence: at("cadence"), source: at("source"), type: at("type"), baseline: at("baseline") });
  }
  return { rows, delimiter, header: hasHeader ? first : null };
}

function numberIn(s) {
  return /-?\d+(?:[.,]\d+)?/.test(String(s || ""));
}

export function judgeFormula(formula) {
  const s = norm(formula);
  if (!s || /^[-–—]$/.test(s)) return { ok: false, vague: false };
  if (VAGUE.test(s) && !numberIn(s) && !/[=/(×+÷]/.test(s)) return { ok: false, vague: true };
  if (!/[=/(÷]/.test(s) && !UNITS.test(s) && !numberIn(s) && s.length < 6) return { ok: false, vague: true };
  return { ok: true, vague: false };
}

export function judgeTarget(target) {
  const s = norm(target);
  if (!s) return { ok: false };
  const m = s.match(/(-?\d+(?:[.,]\d+)?)\s*([%p명건회점시간일원개쪽권종배위등초분ℓ톤a-zA-Z]+)?/);
  if (!m) return { ok: false };
  if (!UNITS.test(s) && !/%/.test(s)) return { ok: false };
  return { ok: true };
}

export function judgeIndicator(row) {
  const f = judgeFormula(row.formula);
  const t = judgeTarget(row.target);
  const dir = DIRECTION.test(row.name) || DIRECTION.test(row.formula) || DIRECTION.test(row.target);
  const cad = !!norm(row.cadence);
  const cadLoose = CADENCE_LOOSE.test(norm(row.cadence));
  const src = !!norm(row.source) && !/^[-–—]$/.test(norm(row.source));
  const srcLoose = /^(내부|자체|기관|담당|부서|내부자료|internal|in-house|in house)$/i.test(norm(row.source));
  const base = numberIn(row.baseline) || /(전년|전월|기준|baseline)/i.test(row.baseline);
  const type = TYPE_OK.test(norm(row.type));
  return {
    formula: f.ok ? 1 : 0,
    formulaVague: f.vague,
    unit: t.ok ? 1 : 0,
    baseline: base ? 1 : 0,
    direction: dir ? 1 : 0,
    cadence: cad ? (cadLoose ? 0.5 : 1) : 0,
    cadenceLoose: cadLoose,
    source: src ? (srcLoose ? 0.5 : 1) : 0,
    sourceLoose: srcLoose,
    type: type ? 1 : 0,
    duplicate: 1,
  };
}

function finding(code, severity, rows, data) {
  return { code, severity, rows, data: data || {} };
}

export function analyze(text, opts = {}) {
  const { rows } = parseTable(text);
  if (!rows.length) return { ok: false, error: "empty" };
  const limit = Number(opts.maxIndicators || 12);

  const items = rows.map((r, i) => {
    const credit = judgeIndicator(r);
    return {
      i,
      line: r.line,
      name: r.name,
      formula: r.formula,
      target: r.target,
      cadence: r.cadence,
      source: r.source,
      type: r.type,
      baseline: r.baseline,
      credit,
      formulaVague: credit.formulaVague,
      cadenceLoose: credit.cadenceLoose,
      sourceLoose: credit.sourceLoose,
      dupName: false,
      dupFormula: false,
    };
  });

  const findings = [];
  const nameMap = new Map();
  const formMap = new Map();
  for (const it of items) {
    const nk = lower(it.name).replace(/[\s()[\],.]/g, "");
    const fk = lower(it.formula).replace(/\s+/g, "");
    const firstN = nameMap.get(nk);
    if (nk && firstN) {
      it.credit.duplicate = 0;
      it.dupName = true;
      firstN.dupGroup = firstN.dupGroup || [firstN.line];
      firstN.dupGroup.push(it.line);
    } else if (nk) nameMap.set(nk, it);
    if (fk && fk.length > 3) {
      const firstF = formMap.get(fk);
      if (firstF) {
        it.credit.duplicate = 0;
        it.dupFormula = true;
        firstF.formGroup = firstF.formGroup || [firstF.line];
        firstF.formGroup.push(it.line);
      } else formMap.set(fk, it);
    }
  }

  const byCode = {
    no_formula: items.filter((x) => !x.credit.formula && !x.formulaVague),
    formula_vague: items.filter((x) => x.formulaVague),
    no_unit: items.filter((x) => !x.credit.unit),
    no_baseline: items.filter((x) => !x.credit.baseline),
    no_direction: items.filter((x) => !x.credit.direction),
    no_cadence: items.filter((x) => !x.credit.cadence),
    cadence_loose: items.filter((x) => x.cadenceLoose),
    no_source: items.filter((x) => !x.credit.source),
    source_loose: items.filter((x) => x.sourceLoose),
    dup_name: items.filter((x) => x.dupName),
    dup_formula: items.filter((x) => x.dupFormula),
    no_type: items.filter((x) => !x.credit.type),
  };

  const push = (code, severity, list, extra) => {
    if (!list.length) return;
    findings.push(finding(code, severity, list.map((x) => x.line), { names: list.map((x) => x.name), count: list.length, ...(extra || {}) }));
  };
  push("no_formula", "high", byCode.no_formula);
  push("formula_vague", "high", byCode.formula_vague);
  push("no_unit", "high", byCode.no_unit);
  push("no_baseline", "med", byCode.no_baseline);
  push("no_direction", "med", byCode.no_direction);
  push("no_cadence", "med", byCode.no_cadence);
  push("cadence_loose", "low", byCode.cadence_loose);
  push("no_source", "med", byCode.no_source);
  push("source_loose", "low", byCode.source_loose);
  push("dup_name", "high", byCode.dup_name);
  push("dup_formula", "med", byCode.dup_formula);
  push("no_type", "low", byCode.no_type);
  if (items.length > limit) {
    findings.push(finding("too_many", "low", items.map((x) => x.line), { count: items.length, limit }));
  }

  const n = items.length;
  const axes = {};
  const credit = (key) => items.reduce((a, x) => a + x.credit[key], 0) / n;
  const map = {
    formula: credit("formula"),
    unit: credit("unit"),
    baseline: credit("baseline"),
    cadence: credit("cadence"),
    direction: credit("direction"),
    source: credit("source"),
    type: credit("type"),
    duplicate: credit("duplicate"),
  };
  let total = 0;
  for (const s of SIGNALS) {
    axes[s.key] = Math.round(map[s.key] * s.max * 10) / 10;
    total += axes[s.key];
  }
  const score = Math.round(total * 10) / 10;
  const grade = score >= 95 ? "A+" : score >= 85 ? "A" : score >= 75 ? "B" : score >= 60 ? "C" : "D";
  const band = score >= 90 ? "ready" : score >= 70 ? "partial" : "poor";

  const sevOrder = { high: 0, med: 1, low: 2 };
  findings.sort((a, b) => sevOrder[a.severity] - sevOrder[b.severity] || a.code.localeCompare(b.code));

  const ELEMENTS = ["formula", "unit", "baseline", "direction", "cadence", "source", "type"];
  const complete = items.filter((x) => ELEMENTS.every((k) => x.credit[k] >= 1) && x.credit.duplicate >= 1).length;

  const stats = {
    indicators: n,
    complete,
    missing: n - complete,
    gaps: ELEMENTS.reduce((a, k) => a + items.filter((x) => x.credit[k] === 0).length, 0),
    highCount: findings.filter((f) => f.severity === "high").length,
    medCount: findings.filter((f) => f.severity === "med").length,
    lowCount: findings.filter((f) => f.severity === "low").length,
    problems: findings.length,
    duplicates: items.filter((x) => x.credit.duplicate === 0).length,
  };
  stats.coverage = Math.round(((ELEMENTS.length * n - stats.gaps) / (ELEMENTS.length * n)) * 1000) / 10;

  stats.elements = ELEMENTS.map((k) => ({ key: k, ok: items.filter((x) => x.credit[k] >= 1).length, loose: items.filter((x) => x.credit[k] > 0 && x.credit[k] < 1).length, missing: items.filter((x) => x.credit[k] === 0).length }));

  return {
    ok: true,
    score,
    grade,
    band,
    axes,
    findings,
    items: items.map((x) => ({
      line: x.line,
      name: x.name,
      formula: x.formula,
      target: x.target,
      cadence: x.cadence,
      source: x.source,
      type: x.type,
      baseline: x.baseline,
      credit: x.credit,
      issues: [
        x.credit.formula ? "" : x.formulaVague ? "formula_vague" : "no_formula",
        x.credit.unit ? "" : "no_unit",
        x.credit.baseline ? "" : "no_baseline",
        x.credit.direction ? "" : "no_direction",
        x.credit.cadence ? "" : "no_cadence",
        x.credit.source ? "" : "no_source",
        x.credit.type ? "" : "no_type",
        x.credit.duplicate ? "" : x.dupName ? "dup_name" : "dup_formula",
      ].filter(Boolean),
      score: Math.round((x.credit.formula * 20 + x.credit.unit * 15 + x.credit.baseline * 15 + x.credit.direction * 10 + x.credit.cadence * 10 + x.credit.source * 10 + x.credit.duplicate * 10 + x.credit.type * 10) * 10) / 10,
    })),
    stats,
    ruleDate: RULE_DATE,
    version: VERSION,
  };
}

export function toCsv(state, lang = "ko") {
  const ko = lang !== "en";
  const head = ko
    ? ["행", "지표명", "산식", "목표", "측정주기", "자료원", "구분", "기준값", "지표 점수", "결손"]
    : ["Row", "Indicator", "Formula", "Target", "Cadence", "Source", "Type", "Baseline", "Score", "Gaps"];
  const lines = [head.join(",")];
  for (const x of state.items) {
    lines.push([x.line, x.name, x.formula, x.target, x.cadence, x.source, x.type, x.baseline, x.score, x.issues.join("|")].map((v) => `"${String(v).replace(/"/g, '""')}"`).join(","));
  }
  return "\uFEFF" + lines.join("\n");
}

export function gradeOf(score) {
  return score >= 95 ? "A+" : score >= 85 ? "A" : score >= 75 ? "B" : score >= 60 ? "C" : "D";
}
