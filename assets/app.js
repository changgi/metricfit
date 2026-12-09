/*!
 * app.js — Metricfit 화면. 셈은 metricfit.js, 이 파일은 입력·그리기·내보내기만 한다.
 */
import { analyze, toCsv, SIGNALS, VERSION, RULE_DATE } from "./metricfit.js";
import { sample } from "../data/samples.js";

const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const EN = document.documentElement.lang === "en";
const NF = new Intl.NumberFormat(EN ? "en-US" : "ko-KR");

let state = null;
let filter = "all";

const d1 = (v) => Number(v).toFixed(1);

const T = {
  ko: {
    ready: (s) => `지표 ${NF.format(s.stats.indicators)}개 · 측정 가능 ${NF.format(s.stats.complete)}개 · 빠진 칸 ${NF.format(s.stats.gaps)}개`,
    empty: "지표 표를 기다리는 중입니다.",
    noDoc: "판정할 지표가 없습니다.",
    emptyTable: "표에 읽을 지표가 없습니다.",
    scoreNote: (v) => `규칙 ${v}`,
    axesNote: (p) => `${p} / 8 신호`,
    sev: { high: "높음", med: "보통", low: "낮음" },
    noFindings: "지적한 칸이 없습니다. 남은 것은 목표값이 타당한지 사람이 보는 몫입니다.",
    axes: SIGNALS.reduce((o, s) => ({ ...o, [s.key]: s.ko }), {}),
    code: {
      no_formula: {
        title: () => "산식이 없습니다",
        text: (d) => `${d.names.join(", ")}에 산식이 비어 있습니다. 연말에 같은 방식으로 다시 셀 수 없습니다.`,
      },
      formula_vague: {
        title: () => "산식이 셈이 되지 않습니다",
        text: (d) => `${d.names.join(", ")}의 산식이 “개선·향상”처럼 뜻만 있고 셈이 없습니다. 분자·분모나 세는 단위를 넣으세요.`,
      },
      no_unit: {
        title: () => "목표에 단위가 없습니다",
        text: (d) => `${d.names.join(", ")}의 목표에 숫자·단위가 없습니다. “85% 이상”, “1,200건”처럼 단위를 붙이세요.`,
      },
      no_baseline: {
        title: () => "기준선(현재값)이 없습니다",
        text: (d) => `${d.names.join(", ")}에 기준값이 없습니다. 지금 몇인지 없으면 개선폭을 말할 수 없습니다.`,
      },
      no_direction: {
        title: () => "개선 방향이 없습니다",
        text: (d) => `${d.names.join(", ")}의 목표에 “이상·이하·증가·감소”가 없어 높을수록 좋은지 낮을수록 좋은지 알 수 없습니다.`,
      },
      no_cadence: {
        title: () => "측정주기가 없습니다",
        text: (d) => `${d.names.join(", ")}에 측정주기가 없습니다. 월·분기·반기 가운데 하나를 정해야 연말에 채점합니다.`,
      },
      cadence_loose: {
        title: () => "측정주기가 “수시”입니다",
        text: (d) => `${d.names.join(", ")}가 수시로 되어 있습니다. 수시는 채점 시점을 정하지 않은 것과 같습니다.`,
      },
      no_source: {
        title: () => "자료원이 없습니다",
        text: (d) => `${d.names.join(", ")}에 자료원이 없습니다. 어떤 시스템·조사에서 숫자를 가져오는지 적으세요.`,
      },
      source_loose: {
        title: () => "자료원이 “내부”뿐입니다",
        text: (d) => `${d.names.join(", ")}의 자료원이 내부로만 적혀 있습니다. 시스템 이름이나 조사 이름까지 적어야 같은 숫자를 다시 꺼낼 수 있습니다.`,
      },
      dup_name: {
        title: () => "같은 이름의 지표가 둘입니다",
        text: (d) => `${d.names.join(", ")}가 같은 이름으로 반복됩니다. 하나로 합치거나 이름을 구분하세요.`,
      },
      dup_formula: {
        title: () => "같은 산식의 지표가 둘입니다",
        text: (d) => `${d.names.join(", ")}의 산식이 같습니다. 같은 것을 두 번 세면 성과가 두 배로 보입니다.`,
      },
      no_type: {
        title: () => "지표 구분이 없습니다",
        text: (d) => `${d.names.join(", ")}에 결과·산출·과정 구분이 없습니다. 구분이 없으면 무엇을 성과로 볼지 흐려집니다.`,
      },
      too_many: {
        title: () => "지표가 너무 많습니다",
        text: (d) => `지표가 ${NF.format(d.count)}개입니다. ${NF.format(d.limit)}개를 넘으면 관리가 어려워집니다. 성과를 가장 잘 보여 주는 지표부터 남기세요.`,
      },
    },
    fixLost: (v) => `−${d1(v)}점`,
    fixEmpty: "잃은 점수가 없습니다. 남은 것은 목표값을 사람이 보는 몫입니다.",
    fixNote: (n) => `결손 ${NF.format(n)}칸`,
    next: {
      formula: "산식 칸을 “(분자 ÷ 분모) × 100” 꼴로 채웁니다. 셈이 어려운 지표는 세는 단위(건·명·시간)로 바꿔 씁니다.",
      unit: "목표를 “85% 이상”, “1,200건 이상”처럼 숫자와 단위, 방향을 함께 적습니다.",
      baseline: "기준값 칸에 작년 실적이나 올해 현재값을 적습니다. 없으면 첫해는 기준선을 만드는 해로 정합니다.",
      direction: "목표에 “이상·이하”, 또는 “증가·감소”를 붙여 어느 쪽이 좋은지 밝힙니다.",
      cadence: "측정주기를 월·분기·반기 가운데 하나로 정합니다. “수시”는 채점 시점을 정하지 않은 것과 같습니다.",
      source: "자료원을 시스템 이름·조사 이름까지 적습니다. “내부”만으로는 같은 숫자를 다시 꺼낼 수 없습니다.",
      duplicate: "같은 이름·같은 산식의 지표를 하나로 합칩니다. 성과를 두 번 세지 않도록 합니다.",
      type: "지표마다 결과·산출·과정을 적습니다. 결과지표가 성과를 보여 주고, 산출·과정은 이유를 설명합니다.",
    },
    report: (r) => {
      const L = [];
      L.push(`지표 ${NF.format(r.stats.indicators)}개를 여덟 신호에 견주었습니다.`);
      L.push(`일곱 칸을 모두 채운 지표는 ${NF.format(r.stats.complete)}개이고, 빠진 칸은 모두 ${NF.format(r.stats.gaps)}개입니다(채움률 ${d1(r.stats.coverage)}%).`);
      L.push(`산식이 없거나 셈이 되지 않는 지표 ${NF.format(r.findings.filter((f) => f.code === "no_formula" || f.code === "formula_vague").reduce((a, f) => a + f.data.count, 0))}개, 방향이 없는 지표 ${NF.format(r.findings.filter((f) => f.code === "no_direction").reduce((a, f) => a + f.data.count, 0))}개, 기준선이 없는 지표 ${NF.format(r.findings.filter((f) => f.code === "no_baseline").reduce((a, f) => a + f.data.count, 0))}개입니다.`);
      L.push(`판정은 ${r.score.toFixed(1)} ${r.grade}입니다: ${SIGNALS.map((s) => `${s.ko} ${d1(r.axes[s.key])}/${s.max}`).join(" · ")}.`);
      L.push(`이 도구는 지표의 칸만 봅니다. 사업 목표와의 적합성, 목표값의 타당성, 측정 비용은 판정하지 못합니다. 채점 기준과 목표값은 담당 부서와 성과관리 부서가 함께 정할 몫입니다.`);
      return L;
    },
    copied: "복사했습니다.",
    copyFail: "복사하지 못했습니다. 문장을 골라 직접 복사해 주세요.",
    savedMd: "Markdown을 저장했습니다.",
    savedCsv: "CSV를 저장했습니다.",
    fileBig: "파일이 2MB를 넘습니다. 필요한 부분만 붙여넣어 주세요.",
    fileOk: (n) => `${NF.format(n)}줄을 읽었습니다.`,
    fileError: "파일을 읽지 못했습니다.",
    mapNote: (n) => `${NF.format(n)}지표 · 통과선 60`,
    matrixNote: (n) => `${NF.format(n)}지표 × 7칸`,
    matrixHint: (g) => (g ? `합계 ${NF.format(g)}칸이 비어 있습니다. 빈 칸이 많은 지표부터 05 할 일의 순서대로 채우세요.` : "일곱 칸이 모두 차 있습니다."),
    band: {
      ready: "그대로 내도 되는 계획 — 남은 것은 목표값 확인",
      partial: "손볼 칸이 있는 계획 — 산식과 방향부터",
      poor: "먼저 고칠 칸이 많은 계획 — 산식·단위·기준선",
    },
    ok: "채움",
    loose: "보완",
    miss: "빈칸",
    element: { formula: "산식", unit: "단위", baseline: "기준선", direction: "방향", cadence: "주기", source: "자료원", type: "구분", duplicate: "중복" },
    itemIssues: { no_formula: "산식", formula_vague: "산식 모호", no_unit: "단위", no_baseline: "기준선", no_direction: "방향", no_cadence: "주기", no_source: "자료원", no_type: "구분", dup_name: "이름 중복", dup_formula: "산식 중복" },
  },
  en: {
    ready: (s) => `${NF.format(s.stats.indicators)} indicators · ${NF.format(s.stats.complete)} measurable · ${NF.format(s.stats.gaps)} gaps`,
    empty: "Waiting for an indicator table.",
    noDoc: "No indicator to judge.",
    emptyTable: "The table has no readable indicator.",
    scoreNote: (v) => `rules ${v}`,
    axesNote: (p) => `${p} / 8 signals`,
    sev: { high: "High", med: "Medium", low: "Low" },
    noFindings: "No gap was flagged. What remains is a person judging whether the target is fair.",
    axes: SIGNALS.reduce((o, s) => ({ ...o, [s.key]: s.en }), {}),
    code: {
      no_formula: {
        title: () => "No formula",
        text: (d) => `${d.names.join(", ")} leave the formula empty. The number cannot be counted the same way at year end.`,
      },
      formula_vague: {
        title: () => "The formula does not compute",
        text: (d) => `${d.names.join(", ")} carry words such as “improve” with no arithmetic. Add a numerator and denominator, or a unit to count.`,
      },
      no_unit: {
        title: () => "The target has no unit",
        text: (d) => `${d.names.join(", ")} give a target without a number and unit. Write “85% or more” or “1,200 cases”.`,
      },
      no_baseline: {
        title: () => "No baseline",
        text: (d) => `${d.names.join(", ")} have no current value. Without it the improvement cannot be stated.`,
      },
      no_direction: {
        title: () => "No direction",
        text: (d) => `${d.names.join(", ")} say nothing about whether higher or lower is better. Add “or more”, “or less”, increase or decrease.`,
      },
      no_cadence: {
        title: () => "No cadence",
        text: (d) => `${d.names.join(", ")} have no measurement cadence. Choose monthly, quarterly or half-yearly so year end can be scored.`,
      },
      cadence_loose: {
        title: () => "Cadence is “as needed”",
        text: (d) => `${d.names.join(", ")} are measured as needed, which is the same as having no scoring date.`,
      },
      no_source: {
        title: () => "No data source",
        text: (d) => `${d.names.join(", ")} do not say which system or survey the number comes from.`,
      },
      source_loose: {
        title: () => "Source is only “internal”",
        text: (d) => `${d.names.join(", ")} name an internal source only. Name the system or survey so the same number can be retrieved.`,
      },
      dup_name: {
        title: () => "Two indicators share a name",
        text: (d) => `${d.names.join(", ")} repeat the same name. Merge them or tell them apart.`,
      },
      dup_formula: {
        title: () => "Two indicators share a formula",
        text: (d) => `${d.names.join(", ")} use the same formula. Counting one achievement twice doubles it.`,
      },
      no_type: {
        title: () => "No indicator type",
        text: (d) => `${d.names.join(", ")} are not marked outcome, output or process. Without that it is unclear what counts as a result.`,
      },
      too_many: {
        title: () => "Too many indicators",
        text: (d) => `The plan carries ${NF.format(d.count)} indicators. Above ${NF.format(d.limit)} they are hard to manage — keep the ones that best show the result.`,
      },
    },
    fixLost: (v) => `−${d1(v)} pts`,
    fixEmpty: "No points lost. What remains is a person judging the target.",
    fixNote: (n) => `${NF.format(n)} gaps`,
    next: {
      formula: "Fill the formula as “(numerator ÷ denominator) × 100”. Where arithmetic is hard, count a unit instead (cases, people, hours).",
      unit: "Write the target as “85% or more” or “1,200 cases or more” — number, unit and direction together.",
      baseline: "Put last year's result or this year's current value in the baseline cell. Without one, make the first year the year that sets it.",
      direction: "Add “or more” or “or less”, or increase and decrease, so it is clear which way is better.",
      cadence: "Set the cadence to monthly, quarterly or half-yearly. “As needed” is the same as having no scoring date.",
      source: "Name the system or the survey. “Internal” alone cannot retrieve the same number.",
      duplicate: "Merge indicators that share a name or a formula, so one achievement is not counted twice.",
      type: "Mark each indicator outcome, output or process. Outcomes show the result; outputs and processes explain it.",
    },
    report: (r) => {
      const L = [];
      L.push(`${NF.format(r.stats.indicators)} indicators were judged against eight signals.`);
      L.push(`${NF.format(r.stats.complete)} fill all seven cells and ${NF.format(r.stats.gaps)} cells are empty in all (coverage ${d1(r.stats.coverage)}%).`);
      L.push(`${NF.format(r.findings.filter((f) => f.code === "no_formula" || f.code === "formula_vague").reduce((a, f) => a + f.data.count, 0))} indicators have no computable formula, ${NF.format(r.findings.filter((f) => f.code === "no_direction").reduce((a, f) => a + f.data.count, 0))} have no direction, and ${NF.format(r.findings.filter((f) => f.code === "no_baseline").reduce((a, f) => a + f.data.count, 0))} have no baseline.`);
      L.push(`The verdict is ${r.score.toFixed(1)} ${r.grade}: ${SIGNALS.map((s) => `${s.en} ${d1(r.axes[s.key])}/${s.max}`).join(" · ")}.`);
      L.push(`This tool sees the cells only. It cannot judge whether the indicator fits the programme goal, whether the target is achievable, or what measurement costs. The scoring rule and the target belong to the programme and performance offices.`);
      return L;
    },
    copied: "Copied.",
    copyFail: "Could not copy. Select the text and copy it yourself.",
    savedMd: "Markdown saved.",
    savedCsv: "CSV saved.",
    fileBig: "The file is over 2 MB. Paste only the part you need.",
    fileOk: (n) => `Read ${NF.format(n)} rows.`,
    fileError: "Could not read the file.",
    mapNote: (n) => `${NF.format(n)} indicators · pass line 60`,
    matrixNote: (n) => `${NF.format(n)} indicators × 7 cells`,
    matrixHint: (g) => (g ? `${NF.format(g)} cells are empty. Start with the indicator that has the most gaps, in the order of 05.` : "All seven cells are filled."),
    band: {
      ready: "A plan you can issue — check the targets and go",
      partial: "Cells to fix — formula and direction first",
      poor: "Many cells to fix — formula, unit and baseline",
    },
    ok: "Filled",
    loose: "Thin",
    miss: "Empty",
    element: { formula: "Formula", unit: "Unit", baseline: "Baseline", direction: "Direction", cadence: "Cadence", source: "Source", type: "Type", duplicate: "Duplicate" },
    itemIssues: { no_formula: "Formula", formula_vague: "Vague", no_unit: "Unit", no_baseline: "Baseline", no_direction: "Direction", no_cadence: "Cadence", no_source: "Source", no_type: "Type", dup_name: "Name reuse", dup_formula: "Formula reuse" },
  },
};

const t = T[EN ? "en" : "ko"];
const signalName = (key) => t.axes[key] || key;
const ELEMENTS = ["formula", "unit", "baseline", "direction", "cadence", "source", "type", "duplicate"];

function renderEmpty() {
  for (const id of ["#score", "#grade"]) $(id).textContent = "—";
  $("#gate").textContent = t.noDoc;
  $("#gate").dataset.pass = "0";
  for (const id of ["#c-high", "#c-med", "#c-low", "#k-indicators"]) $(id).textContent = "0";
  for (const id of ["#k-complete", "#k-gaps", "#k-dup"]) $(id).textContent = "—";
  for (const id of ["#axis-bars", "#findings", "#indicator-chart", "#fix-cards", "#fix-list", "#report-body"]) $(id).innerHTML = "";
  $("#matrix-table tbody").innerHTML = "";
  $("#map-note").textContent = "—";
  $("#matrix-note").textContent = "—";
  $("#matrix-hint").textContent = "—";
}

function run() {
  state = analyze($("#doc-text").value);
  render();
}

function render() {
  const r = state;
  if (!r || r.ok === false) {
    if (r && r.error === "empty") $("#input-status").textContent = t.emptyTable;
    renderEmpty();
    return;
  }
  $("#input-status").textContent = t.ready(r);
  $("#score").textContent = r.score.toFixed(1);
  $("#grade").textContent = r.grade;
  $("#grade").dataset.grade = r.grade;
  $("#score-note").textContent = t.scoreNote(r.ruleDate);
  const full = SIGNALS.filter((s) => r.axes[s.key] >= s.max * 0.9).length;
  $("#axes-note").textContent = t.axesNote(full);
  $("#gate").textContent = t.band[r.band];
  $("#gate").dataset.pass = r.band === "ready" ? "1" : "0";
  $("#c-high").textContent = String(r.stats.highCount);
  $("#c-med").textContent = String(r.stats.medCount);
  $("#c-low").textContent = String(r.stats.lowCount);
  $("#k-indicators").textContent = NF.format(r.stats.indicators);
  $("#k-complete").textContent = NF.format(r.stats.complete);
  $("#k-gaps").textContent = NF.format(r.stats.gaps);
  $("#k-dup").textContent = NF.format(r.stats.duplicates);

  renderAxes(r);
  renderFindings(r);
  renderChart(r);
  renderMatrix(r);
  renderFixes(r);
  renderReport(r);
}

function renderAxes(r) {
  const box = $("#axis-bars");
  box.innerHTML = "";
  for (const s of SIGNALS) {
    const v = r.axes[s.key];
    const row = document.createElement("div");
    row.className = "axis";
    row.dataset.on = v >= s.max * 0.9 ? "1" : "0";
    const name = document.createElement("span");
    name.className = "axis__name";
    name.textContent = signalName(s.key);
    const track = document.createElement("span");
    track.className = "axis__track";
    const fill = document.createElement("i");
    fill.style.width = `${Math.max(0, Math.min(100, (v / s.max) * 100))}%`;
    track.appendChild(fill);
    const val = document.createElement("span");
    val.className = "axis__val";
    val.textContent = `${v.toFixed(1)} / ${s.max}`;
    row.append(name, track, val);
    box.appendChild(row);
  }
}

function renderFindings(r) {
  const box = $("#findings");
  box.innerHTML = "";
  const list = r.findings.filter((f) => filter === "all" || f.severity === filter);
  if (!list.length) {
    const li = document.createElement("li");
    li.className = "finding--empty";
    li.textContent = t.noFindings;
    box.appendChild(li);
    return;
  }
  for (const f of list) {
    const c = t.code[f.code] || { title: () => f.code, text: () => "" };
    const li = document.createElement("li");
    li.dataset.sev = f.severity;
    const badge = document.createElement("span");
    badge.className = "sev";
    badge.dataset.sev = f.severity;
    badge.textContent = t.sev[f.severity];
    const body = document.createElement("div");
    body.className = "finding__body";
    const head = document.createElement("div");
    head.className = "finding__head";
    const h = document.createElement("b");
    h.className = "finding__title";
    h.textContent = c.title(f.data);
    head.appendChild(h);
    const where = document.createElement("span");
    where.className = "finding__line";
    where.textContent = f.rows.slice(0, 8).join(", ") + (f.rows.length > 8 ? (EN ? ` +${f.rows.length - 8}` : ` 외 ${f.rows.length - 8}`) : "");
    head.appendChild(where);
    const p = document.createElement("p");
    p.className = "finding__text";
    p.textContent = c.text(f.data);
    body.append(head, p);
    li.append(badge, body);
    box.appendChild(li);
  }
}

function renderChart(r) {
  const box = $("#indicator-chart");
  box.innerHTML = "";
  $("#map-note").textContent = t.mapNote(r.stats.indicators);
  for (const item of r.items) {
    const row = document.createElement("div");
    row.className = "srow";
    row.dataset.status = item.score >= 90 ? "watch" : item.score >= 60 ? "tight" : "over";
    const name = document.createElement("span");
    name.className = "srow__name";
    name.textContent = item.name.length > 16 ? `${item.name.slice(0, 15)}…` : item.name;
    name.title = item.name;
    const track = document.createElement("span");
    track.className = "srow__track";
    const fill = document.createElement("i");
    fill.style.width = `${Math.max(2, Math.min(100, item.score))}%`;
    track.appendChild(fill);
    const cap = document.createElement("b");
    cap.className = "srow__cap";
    cap.style.left = "60%";
    track.appendChild(cap);
    const val = document.createElement("span");
    val.className = "srow__val";
    val.textContent = `${d1(item.score)}`;
    row.append(name, track, val);
    box.appendChild(row);
  }
}

function renderMatrix(r) {
  const tb = $("#matrix-table tbody");
  tb.innerHTML = "";
  $("#matrix-note").textContent = t.matrixNote(r.stats.indicators);
  for (const item of r.items) {
    const tr = document.createElement("tr");
    const first = document.createElement("td");
    first.className = "name";
    first.textContent = item.name;
    tr.appendChild(first);
    for (const key of ELEMENTS) {
      const td = document.createElement("td");
      const v = item.credit[key];
      td.className = "cell";
      td.dataset.k = v >= 1 ? "ok" : v > 0 ? "loose" : "miss";
      td.textContent = v >= 1 ? "✓" : v > 0 ? "△" : "—";
      td.title = `${t.element[key]} — ${v >= 1 ? t.ok : v > 0 ? t.loose : t.miss}`;
      tr.appendChild(td);
    }
    if (item.score < 60) tr.className = "is-closest";
    tb.appendChild(tr);
  }
  $("#matrix-hint").textContent = t.matrixHint(r.stats.gaps);
}

function renderFixes(r) {
  const box = $("#fix-cards");
  box.innerHTML = "";
  const ranked = SIGNALS.map((s) => ({ s, lost: Math.round((s.max - r.axes[s.key]) * 10) / 10 })).sort((x, y) => y.lost - x.lost);
  const top = ranked.filter((x) => x.lost > 0.05).slice(0, 3);
  if (!top.length) {
    const p = document.createElement("p");
    p.className = "hint";
    p.textContent = t.fixEmpty;
    box.appendChild(p);
  }
  top.forEach(({ s, lost }, i) => {
    const card = document.createElement("article");
    card.className = "fixcard";
    const num = document.createElement("span");
    num.className = "fixcard__num";
    num.textContent = String(i + 1).padStart(2, "0");
    const h = document.createElement("h3");
    h.textContent = signalName(s.key);
    const lostEl = document.createElement("span");
    lostEl.className = "fixcard__lost";
    lostEl.textContent = t.fixLost(lost);
    const next = document.createElement("p");
    next.className = "fixcard__next";
    next.textContent = t.next[s.key];
    card.append(num, h, lostEl, next);
    box.appendChild(card);
  });

  const ol = $("#fix-list");
  ol.innerHTML = "";
  for (const f of r.findings.slice(0, 12)) {
    const li = document.createElement("li");
    const c = t.code[f.code] || { title: () => f.code, text: () => "" };
    li.textContent = `${c.title(f.data)} — ${c.text(f.data)}`;
    ol.appendChild(li);
  }
  $("#fix-note").textContent = t.fixNote(r.stats.gaps);
}

function renderReport(r) {
  const ol = $("#report-body");
  ol.innerHTML = "";
  for (const line of t.report(r)) {
    const li = document.createElement("li");
    li.textContent = line;
    ol.appendChild(li);
  }
}

function reportText() {
  if (!state || state.ok === false) return "";
  return t.report(state).map((l, i) => `${i + 1}. ${l}`).join("\n");
}

function download(name, text, type) {
  const blob = new Blob([text], { type });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

async function copyText(text, statusEl) {
  try {
    await navigator.clipboard.writeText(text);
    statusEl.textContent = t.copied;
  } catch (e) {
    statusEl.textContent = t.copyFail;
  }
}

function useSample(kind, focus = true) {
  $("#doc-text").value = sample(kind, EN ? "en" : "ko");
  run();
  if (focus) $("#doc-text").focus({ preventScroll: true });
}

function wire() {
  $("#run-btn").addEventListener("click", run);
  $("#clear-btn").addEventListener("click", () => {
    $("#doc-text").value = "";
    state = null;
    renderEmpty();
    $("#input-status").textContent = t.empty;
    $("#doc-text").focus();
  });
  $("#sample-busy").addEventListener("click", () => useSample("busy"));
  $("#sample-busy-2").addEventListener("click", () => useSample("busy"));
  $("#sample-clean").addEventListener("click", () => useSample("clean"));

  $("#file-input").addEventListener("change", async (e) => {
    const file = (e.target.files || [])[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      $("#input-status").textContent = t.fileBig;
      return;
    }
    try {
      const text = await file.text();
      $("#doc-text").value = text;
      $("#input-status").textContent = t.fileOk(text.split(/\r?\n/).filter((l) => l.trim()).length);
      run();
    } catch (err) {
      $("#input-status").textContent = t.fileError;
    }
  });

  $$(".seg").forEach((b) => {
    b.addEventListener("click", () => {
      filter = b.dataset.sev;
      $$(".seg").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      if (state && state.ok !== false) renderFindings(state);
    });
  });

  $("#copy-report").addEventListener("click", () => copyText(reportText(), $("#report-status")));
  $("#export-md").addEventListener("click", () => {
    if (!state || state.ok === false) return;
    const md = `# ${EN ? "Measurement verdict — Metricfit" : "성과지표 판정 — Metricfit"}\n\n` + t.report(state).map((l) => `- ${l}`).join("\n") + "\n";
    download("metricfit-report.md", md, "text/markdown;charset=utf-8");
    $("#report-status").textContent = t.savedMd;
  });
  $("#export-csv").addEventListener("click", () => {
    if (!state || state.ok === false) return;
    download("metricfit-indicators.csv", toCsv(state, EN ? "en" : "ko"), "text/csv;charset=utf-8");
    $("#report-status").textContent = t.savedCsv;
  });
  $("#print-report").addEventListener("click", () => window.print());
}

wire();
useSample("busy", false);
