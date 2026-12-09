/*!
 * i18n.template.js v2.1 — KO/EN bilingual overlay, zero network requests.
 *
 *   <script src="./i18n.js" data-base="ko" data-slot=".topbar__inner" data-theme="light" defer></script>
 *
 * Language resolution, highest priority first:
 *   1. URL            ?lang=ko | ?lang=en      (explicit; remembered for this browser)
 *   2. localStorage   i18n-lang                (the visitor pressed KO | EN)
 *   3. automatic      timezone Asia/Seoul or navigator.language "ko*" → ko, else en
 * Search/preview bots are left on the base language so the Korean original stays indexed.
 *
 * The KO/EN control sits in the header (data-slot); on ≤640px, or inside a header that
 * has backdrop-filter/transform, it moves to <body> as a fixed 44×44 pill (a fixed child
 * of a filtered element would be positioned by that element, not the viewport).
 * <html lang> and data-lang are set synchronously so hub-nav.js (which watches them)
 * follows without extra wiring.
 *
 * Dictionary keys are Korean strings exactly as rendered; values are the English edition.
 * Inline markup (<em>, <b>, <a>) is allowed in values.
 */
(function () {
  'use strict';

  var DICT = {
"01 — 지표": "01 — Indicators",
"02 — 판정": "02 — Verdict",
"03 — 지도": "03 — Map",
"04 — 결손": "04 — Gaps",
"05 — 할 일": "05 — To do",
"06 — 보고서": "06 — Report",
"07 — 규칙": "07 — Rules",
"11지표 · 7열": "11 indicators · 7 columns",
"CSV 저장": "Save CSV",
"GitHub 저장소": "GitHub repository",
"MIT 라이선스": "MIT licence",
"Markdown 저장": "Save Markdown",
"Metricfit 홈": "Metricfit home",
"© 2026 송창기 · MIT License · 개인정보 처리 없음(no server)": "© 2026 Song Chang-gi · MIT License · no personal data (no server)",
"· 외부 CDN 0 · 정적 페이지": "· no external CDN · static page",
"“85% 이상”처럼 단위와 방향이 함께 있어야 하고, “90%”처럼 숫자만 있으면 방향을 알 수 없어 지적합니다. 기준선(현재값)이 없으면 개선폭을 말할 수 없고, 측정주기와 자료원이 비면 연말에 누가 어떤 자료로 채점하는지 정해지지 않은 것입니다.": "“85% or more” carries the unit and the direction together; a bare “90%” leaves the direction unknown, so it is flagged. Without a baseline the improvement cannot be stated, and an empty cadence or source leaves it undecided who scores the indicator, from which data, at year end.",
"결손": "Gaps",
"결손 14칸": "14 empty cells",
"결손 요소": "cells",
"결손 표": "Gap table",
"고객 서비스": "Customer service",
"구분": "Type",
"규칙": "Rules",
"기준선": "Baseline",
"낮음": "Low",
"내 지표 넣기": "Try my own table",
"높음": "High",
"단위": "Unit",
"막대 하나가 지표 하나이고, 길이는 그 지표가 여덟 신호에서 얻은 점수입니다. 60점 선을 넘지 못한 지표는 붉게 표시합니다. 아래 표는 일곱 결손 요소를 지표마다 견줍니다.": "One bar is one indicator, measured by the points it won from the eight signals. An indicator below the 60 point line turns red. The table below compares the seven cells for every indicator.",
"만든 사람": "About the maker",
"목표 단위": "Target unit",
"목표에는 단위·방향·기준선이 붙는다": "A target carries a unit, a direction and a baseline",
"무엇을 세고, 무엇은 세지 않는가": "What is counted, what is not",
"문장 복사": "Copy text",
"바닥글 링크": "Footer links",
"바로 판정하기": "Try the sample",
"발견한 것": "What was found",
"방향": "Direction",
"방향 없음": "No direction",
"버전": "version",
"보고서": "Report",
"보통": "Medium",
"붙여넣은 표는 브라우저 안에서만 읽고, 판정이 끝나면 아무것도 저장하지 않습니다. 내려받는 보고서·CSV는 사용자가 직접 저장할 때만 만들어집니다. 표본은 모두 가상 기관의 가상 성과계획입니다.": "The pasted table is read inside the browser and nothing is stored when the verdict ends. The report and CSV are produced only when you download them. Every sample is a fictional performance plan of a fictional institution.",
"비우기": "Clear",
"빠진 칸": "Empty cells",
"사용 안내": "How to use",
"산식": "Formula",
"산식·기준선": "Formula, baseline",
"산식·단위·기준선": "Formula, unit, baseline",
"산식·단위·기준선·방향·주기·자료원·구분 일곱 칸입니다. 채운 칸은 표시하고, 빈 칸은 그 지표가 연말에 채점되지 못하는 이유가 됩니다. 마지막 중복 열은 같은 이름·산식이 겹치는지를 따로 보여 줍니다.": "Seven cells: formula, unit, baseline, direction, cadence, source and type. A filled cell is marked; an empty one is the reason the indicator cannot be scored at year end. The last column shows separately whether a name or a formula repeats.",
"산식은 셈이 되어야 한다": "A formula has to compute",
"산식이 비었거나 “업무 개선”, “역량 강화”처럼 셈 없이 뜻만 있는 말이면 측정 불가로 봅니다. 분자와 분모, 또는 세는 단위(건·명·시간)가 있어야 연말에 같은 방식으로 다시 셀 수 있습니다.": "An empty formula, or words such as “improve the service” with no arithmetic, count as unmeasurable. A numerator and denominator, or a unit to count (cases, people, hours), is what lets the same number be counted the same way at year end.",
"성과계획서의 지표 표를 그대로 넣으면 지표마다 여덟 신호 — 산식, 목표 단위, 기준선, 개선 방향, 측정주기, 자료원, 지표 구분, 중복 — 를 견주어 어느 지표를 연말에 채점할 수 없게 되는지 가려냅니다. 빠진 칸은 지표 이름과 함께 짚고, 고칠 순서를 남깁니다. 표는 저장되지도 전송되지도 않습니다.": "Paste the indicator table of a performance plan and Metricfit weighs each indicator against eight signals — formula, target unit, baseline, direction of improvement, cadence, data source, indicator type and duplicates — then names which indicators cannot be scored at year end. The empty cells are listed with the indicator name, and the order to fix them is left behind. The table is neither stored nor sent.",
"성과계획서의 지표 표에서 산식·단위·기준선·방향·주기·자료원·구분·중복을 여덟 신호로 견주어, 연말에 채점할 수 없는 지표와 빠진 칸을 짚는 정적 페이지입니다. 표를 저장하거나 어디로 보내지 않습니다.": "A static page that weighs the formula, unit, baseline, direction, cadence, source, type and duplicates of a performance plan's indicators against eight signals and names the indicators and cells that cannot be scored at year end. The table is neither stored nor sent anywhere.",
"성과지표": "Performance indicators",
"성과지표 측정 판정": "Performance indicator verdict",
"손볼 곳 있음": "Some work to do",
"숫자에 조건을 붙여": "Numbers with their conditions",
"심각도 필터": "Severity filter",
"어느 지표부터 손볼까": "Which indicator to fix first",
"업무 개선": "Service improvement",
"엑셀에서 지표 표를 복사해 붙여넣으면 탭으로 나뉜 그대로 읽습니다. CSV로 저장해 올려도 됩니다. 필요한 열은 지표명·산식·목표·측정주기·자료원이고, 구분(결과·산출·과정)과 기준값(현재값)은 있으면 함께 판정합니다. 열 이름을 알아보고 순서가 달라도 찾아 읽습니다.": "Copy the indicator table from a spreadsheet: the tabs are read as they are, and a CSV file works too. The columns you need are indicator, formula, target, cadence and source; type (outcome, output, process) and baseline (current value) are judged when present. Column names are detected even when their order differs.",
"여덟 신호": "Eight signals",
"여덟 신호 가운데 넷": "Four of the eight signals",
"예: 지표명·산식·목표·측정주기·자료원·구분·기준값 — 산식은 “(이수 인원 ÷ 대상 인원) × 100”처럼 쓰고, 목표는 “85% 이상”처럼 단위와 방향을 함께 적으면 좋습니다.": "Example: indicator, formula, target, cadence, source, type, baseline — write the formula as “(trained ÷ target) × 100”, and the target as “85% or more” with its unit and direction.",
"이 도구는 브라우저에서 지표 표를 셉니다. JavaScript를 켜 주세요.": "This tool counts the indicator table in your browser. Please turn JavaScript on.",
"이 도구는 지표의 칸만 봅니다. 그 지표가 사업 목표와 맞는지, 목표값이 달성 가능한지, 측정에 드는 비용이 적절한지는 판정하지 못합니다. 채점 기준과 목표값은 담당 부서와 성과관리 부서가 함께 정할 몫입니다.": "This tool sees the cells only. It cannot judge whether the indicator fits the programme goal, whether the target is achievable, or whether measurement costs are reasonable. The scoring rule and the target belong to the programme office and the performance office together.",
"이 지표는": "Is this indicator",
"이번에 고칠 세 가지": "Three things to fix now",
"인쇄 · PDF": "Print · PDF",
"자료원": "Source",
"전송": "sent",
"전체": "All",
"점 만점": "points",
"점수": "Score",
"점수는 여덟 신호의 합입니다. 점수와 별도로, 이 도구가 보지 못하는 것(지표가 사업 목표와 맞는지, 목표값이 타당한지, 측정 비용이 얼마인지)을 늘 함께 적습니다.": "The score is the sum of eight signals. Apart from the score, the tool always states what it cannot see: whether the indicator fits the programme goal, whether the target is fair, and what measurement costs.",
"점수를 가장 많이 잃은 신호부터 정합니다. 고친 뒤 같은 표를 다시 넣어 점수와 결손 칸이 어떻게 움직이는지 남기세요.": "Start with the signal that lost the most points. After fixing, paste the same table again and note how the score and the empty cells moved.",
"주기": "Cadence",
"주요 섹션": "Main sections",
"중복": "Duplicates",
"중복 지표": "Duplicate indicators",
"지도": "Map",
"지표": "Indicators",
"지표 표": "Indicator table",
"지표 표 넣기로 바로 가기": "Skip to the indicator table",
"지표 표를 그대로 넣으세요": "Paste the indicator table as it is",
"지표마다 그 숫자가 나온 조건(지표 수·규칙 버전)을 함께 적습니다. 이 보고서는 목표값을 바꾸지 않고, 고칠 칸과 근거만 남깁니다.": "Every number carries the conditions it came from — the indicator count and the rule version. This report does not change a target; it leaves the cells to fix and the reason.",
"지표마다 어디가 비었나": "Which cell is empty, indicator by indicator",
"지표별 점수": "Score by indicator",
"채울 칸을 지표마다 견주기": "Which cells to fill, indicator by indicator",
"채점 불가": "Cannot be scored",
"측정 가능": "Measurable",
"측정 정합 점수": "Measurement score",
"측정되는가": "measurable?",
"판정": "Verdict",
"판정 규칙": "Verdict rules",
"판정 기준": "Verdict rules",
"판정 신호": "signals",
"판정하기": "Judge",
"표 파일 고르기": "Choose a table file",
"표는 남지 않는다": "The table stays nowhere",
"표본 · 한빛공단 성과계획": "Sample · Hanbit Corporation performance plan",
"표본 — 결손이 많은 계획": "Sample — a plan with many gaps",
"표본 — 측정 가능한 계획": "Sample — a measurable plan",
"표본 성과계획 판정 요약": "Sample performance plan verdict summary",
"할 일": "To do",
"확인 목록": "Check list"
};
  var RULES = [];
  var TITLE_EN = "Metricfit — Is this indicator measurable?";
  var META_EN = {"og:locale": "en_US", "og:title": "Is this indicator measurable?", "og:description": "Eight signals for a performance indicator — formula, unit, baseline, direction, cadence, source, type and duplicates. The table never leaves the browser.", "twitter:title": "Metricfit — Is this indicator measurable?", "twitter:description": "Find the indicators that cannot be scored at year end. In the browser only.", "description": "Paste the indicator table of a performance plan and Metricfit weighs eight signals — formula, target unit, baseline, direction, cadence, source, indicator type and duplicates — then names the indicators and cells that cannot be scored at year end. The table never leaves the browser."};
  var SITE_CSS = "";

  var KO = /[\uac00-\ud7af]/;
  var KO_G = /[\uac00-\ud7af]/g;
  var LS_KEY = 'i18n-lang';
  var BOT = /bot|crawl|spider|slurp|bingpreview|facebookexternalhit|embedly|pinterest|kakaotalk|telegrambot|whatsapp|discordbot/i;

  var script = document.currentScript || document.querySelector('script[src*="i18n.js"]');
  var ds = (script && script.dataset) || {};
  var slotSel = ds.slot || '';
  var baseLang = (ds.base || 'ko').toLowerCase().slice(0, 2) === 'en' ? 'en' : 'ko';
  if (ds.key) LS_KEY = ds.key;

  var params = null;
  try { params = new URLSearchParams(location.search); } catch (e) { params = null; }

  function paramLang() {
    try {
      var v = String((params && params.get('lang')) || '').toLowerCase();
      return v === 'en' || v === 'ko' ? v : '';
    } catch (e) { return ''; }
  }

  function storedLang() {
    try {
      var v = String(localStorage.getItem(LS_KEY) || '').toLowerCase();
      return v === 'en' || v === 'ko' ? v : '';
    } catch (e) { return ''; }
  }

  function remember(lang) {
    try { localStorage.setItem(LS_KEY, lang); } catch (e) { /* private mode */ }
  }

  function autoLang() {
    try {
      if (BOT.test(navigator.userAgent || '')) return baseLang;
      var tz = '';
      try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { tz = ''; }
      var nav = String(navigator.language || navigator.userLanguage || '').toLowerCase();
      if (tz === 'Asia/Seoul' || nav.indexOf('ko') === 0) return 'ko';
      return 'en';
    } catch (e) { return baseLang; }
  }

  var qLang = paramLang();
  var lang, source;
  if (qLang) {
    lang = qLang;
    source = 'url';
    remember(lang);          // a shared ?lang=en link keeps its language on later pages
  } else {
    var s = storedLang();
    if (s) { lang = s; source = 'stored'; }
    else { lang = autoLang(); source = 'auto'; }
  }
  var isEN = lang === 'en';

  /* 계열 내비(hub-nav.js)가 실행 순서와 무관하게 같은 언어를 보도록 즉시 동기화한다. */
  try {
    document.documentElement.lang = lang;
    document.documentElement.setAttribute('data-lang', lang);
    document.documentElement.setAttribute('data-i18n-source', source);
  } catch (e) { /* noop */ }

  function norm(s) { return String(s == null ? '' : s).replace(/\s+/g, ' ').trim(); }

  function lookup(s) {
    var k = norm(s);
    if (!k || !KO.test(k)) return null;
    return Object.prototype.hasOwnProperty.call(DICT, k) ? DICT[k] : null;
  }

  /* Dynamic strings (counts, dates, numbers) — an ordered rule list per site. */
  /* 억원 → KRW with a readable magnitude (437억원 → KRW 43.7bn, 74,000억원 → KRW 7.4tn). */
  function eok(n) {
    if (!isFinite(n)) return null;
    var v, u;
    if (n >= 10000) { v = n / 10000; u = 'tn'; }
    else if (n >= 10) { v = n / 10; u = 'bn'; }
    else { v = n * 100; u = 'm'; }
    var d = v >= 100 ? 0 : 1;
    return 'KRW ' + v.toFixed(d).replace(/\.0$/, '') + u;
  }

  function ruleify(s) {
    if (!KO.test(s)) return null;
    var out = s;
    for (var i = 0; i < RULES.length; i++) {
      var r = RULES[i], fmt = r[3] || '';
      try {
        if (fmt === 'eok') {
          out = out.replace(new RegExp(r[0], r[1] || 'g'), function (m, g1) {
            var t = eok(parseFloat(String(g1).replace(/,/g, '')));
            return t == null ? m : t;
          });
        } else {
          out = out.replace(new RegExp(r[0], r[1] || 'g'), r[2]);
        }
      } catch (e) { /* noop */ }
    }
    /* Accept a partial rule pass when most of the Korean is gone — the echo of a
       user's own query (?q=진료기록부) legitimately stays in Korean. */
    if (out === s) return null;
    var before = (s.match(KO_G) || []).length, after = (out.match(KO_G) || []).length;
    return !after || after <= before * 0.4 ? out : null;
  }

  var ATTRS = ['placeholder', 'aria-label', 'title', 'alt', 'aria-description'];

  function applyAttrs(root) {
    var els = root.querySelectorAll('[placeholder],[aria-label],[title],[alt],[aria-description]');
    for (var i = 0; i < els.length; i++) {
      var el = els[i], tag = (el.tagName || '').toLowerCase();
      if (tag === 'script' || tag === 'style') continue;
      for (var j = 0; j < ATTRS.length; j++) {
        var a = ATTRS[j], v = el.getAttribute(a);
        if (!v || !KO.test(v)) continue;
        var t = lookup(v) || ruleify(v);
        if (t != null) el.setAttribute(a, t);
      }
    }
  }

  /* A text node inside <pre>/<code> can hold several lines; translate line by line so the
     terminal layout and its indentation survive. */
  function applyLines(n) {
    var raw = n.nodeValue;
    if (raw.indexOf('\n') < 0) return null;
    var lines = raw.split('\n'), hit = false;
    for (var i = 0; i < lines.length; i++) {
      var m = lines[i].match(/^(\s*)([\s\S]*?)(\s*)$/);
      if (!m || !KO.test(m[2])) continue;
      var t = lookup(m[2]) || ruleify(m[2]);
      if (t != null) { lines[i] = m[1] + t + m[3]; hit = true; }
    }
    return hit ? lines.join('\n') : null;
  }

  function applyTextNodes(root) {
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    var jobs = [], n, t, r;
    while ((n = walker.nextNode())) {
      if (!n.nodeValue || !KO.test(n.nodeValue)) continue;
      var parent = (n.parentNode && n.parentNode.nodeName || '').toLowerCase();
      if (parent === 'script' || parent === 'style') continue;   /* JS/CSS 문자열은 건드리지 않는다 */
      t = lookup(n.nodeValue);
      if (t != null) { jobs.push([n, t, 1]); continue; }
      var pl = applyLines(n);
      if (pl != null) { jobs.push([n, pl, 0]); continue; }
      r = ruleify(n.nodeValue);
      if (r != null) jobs.push([n, r, 0]);
    }
    for (var i = 0; i < jobs.length; i++) {
      if (!jobs[i][2]) { jobs[i][0].nodeValue = jobs[i][1]; continue; }
      var raw = jobs[i][0].nodeValue;
      var lead = (raw.match(/^\s*/) || [''])[0];
      var trail = (raw.match(/\s*$/) || [''])[0];
      jobs[i][0].nodeValue = lead + jobs[i][1] + trail;
    }
  }

  /* Block pass: a sentence split by inline markup (<b>, <br>, <em>) is matched whole.
     Only an element that holds Korean in its *own* text nodes qualifies — a decorative
     container (<div class="ph"><span class="dots">…</span><b>실측 규모</b></div>) whose
     Korean sits inside styled children keeps its structure; the child is translated by
     the text-node pass instead. Interactive or media descendants are never replaced
     unless the EN edition carries its own <a>/<button> markup. */
  var BLOCK_SEL = 'h1,h2,h3,h4,h5,h6,p,li,td,th,summary,figcaption,dt,dd,blockquote,caption,label,div,strong,em,b,small';
  var GUARD = 'a,button,input,select,textarea,img,svg,video,iframe,audio,[role="button"],[onclick]';

  function ownText(el) {
    var s = '';
    for (var n = el.firstChild; n; n = n.nextSibling) {
      if (n.nodeType === 3) s += n.nodeValue;
    }
    return s;
  }

  function applyBlocks(root) {
    var els = root.querySelectorAll(BLOCK_SEL);
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (!el.children.length) continue;
      if (!KO.test(ownText(el))) continue;
      if (!KO.test(el.textContent)) continue;
      var t = lookup(el.innerText) || lookup(el.textContent);
      if (t == null) continue;
      if (el.querySelector(GUARD) && t.indexOf('<a ') === -1 && t.indexOf('<button') === -1) continue;
      el.innerHTML = t;
    }
  }

  function setMeta() {
    if (!isEN) return;
    if (TITLE_EN && document.title !== TITLE_EN) document.title = TITLE_EN;
    for (var k in META_EN) {
      if (!Object.prototype.hasOwnProperty.call(META_EN, k)) continue;
      var el = document.querySelector('meta[name="' + k + '"],meta[property="' + k + '"]');
      if (el) el.setAttribute('content', META_EN[k]);
    }
  }

  var applying = false;
  function applyAll() {
    if (applying) return;
    applying = true;
    try {
      if (document.body) {
        applyBlocks(document.body);
        applyTextNodes(document.body);
        applyAttrs(document.body);
      }
      setMeta();
    } finally { applying = false; }
  }

  /* ── KO/EN control — header slot, fixed pill as fallback ─────────────────── */
  var CSS = '' +
    '.ls{--ls-line:rgba(127,127,127,.42);--ls-hover:rgba(127,127,127,.14);--ls-on:rgba(127,127,127,.20);' +
    '--ls-ink:#0f172a;color:var(--ls-ink);' +
    'display:inline-flex;align-items:center;gap:0;flex:0 0 auto;padding:2px;border:1px solid var(--ls-line);' +
    'border-radius:999px;font:800 12px/1 ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,"Apple SD Gothic Neo","Malgun Gothic",sans-serif;' +
    'letter-spacing:.04em;vertical-align:middle}' +
    '.ls[data-ink="light"]{--ls-ink:#f5f7fa;--ls-line:rgba(255,255,255,.46);--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24)}' +
    '.ls a{display:inline-flex;align-items:center;justify-content:center;min-width:44px;min-height:44px;padding:0 10px;' +
    'border-radius:999px;color:var(--ls-ink);text-decoration:none;transition:background-color .18s,color .18s}' +
    '.ls a:hover{background:var(--ls-hover)}' +
    '.ls a:focus-visible{outline:2px solid currentColor;outline-offset:2px}' +
    '.ls a[aria-current="true"]{background:var(--ls-on);text-decoration:underline;text-underline-offset:3px;text-decoration-thickness:2px}' +
    '.ls-sep{width:1px;height:14px;background:var(--ls-line)}' +
    '.ls .ls-d{display:contents}' +
    '.ls .ls-m{display:none}' +
    '@media (max-width:640px){.ls .ls-d{display:none}.ls .ls-m{display:inline-flex}}' +
    /* 떠 있는 필: backdrop-filter/transform 이 걸린 헤더 안에서는 position:fixed 의 기준이
       그 헤더가 되므로 body 로 옮겨 단다. 어두운 판 위에서도 4.5:1 이 넘는 밝은 잉크. */
    '.ls[data-placed="float"]{position:fixed;left:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:2147483000;' +
    '--ls-ink:#f8fafc;--ls-line:rgba(255,255,255,.46);--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24);' +
    'background:rgba(18,22,30,.92);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);' +
    'box-shadow:0 6px 22px rgba(0,0,0,.28)}' +
    '.ls[data-placed="float"] a{min-width:44px;min-height:44px}' +
    '#ls-fixed{position:fixed;left:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:2147483000;' +
    'background:rgba(18,22,30,.92);color:#f8fafc;--ls-ink:#f8fafc;--ls-line:rgba(255,255,255,.46);' +
    '--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24);' +
    '-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);box-shadow:0 6px 22px rgba(0,0,0,.28)}' +
    '#ls-fixed a{min-width:44px;min-height:44px}' +
    '#ls-fixed[data-inv="1"]{background:rgba(255,255,255,.94);color:#0f172a;--ls-ink:#0f172a;' +
    '--ls-line:rgba(15,23,42,.20);--ls-hover:rgba(15,23,42,.06);--ls-on:rgba(15,23,42,.12)}' +
    '@media print{.ls,#ls-fixed{display:none}}';

  function hrefFor(target) {
    var u;
    try { u = new URL(location.href); } catch (e) {
      return target === 'en' ? '?lang=en' : '?lang=ko';
    }
    u.searchParams.set('lang', target);   /* KO 쪽도 lang=ko 로 못 박아 공유·재방문에 같은 언어가 뜨게 */
    return u.pathname + (u.search || '') + u.hash;
  }

  function esc(s) { return String(s).replace(/"/g, '%22').replace(/</g, '%3C'); }

  function buildSwitch() {
    if (document.getElementById('ls-fixed') || document.querySelector('.ls')) return;
    var st = document.createElement('style');
    st.textContent = CSS + SITE_CSS;
    document.head.appendChild(st);

    var box = document.createElement('div');
    box.className = 'ls';
    box.setAttribute('data-ink', ds.ink || 'dark');
    box.setAttribute('role', 'group');
    box.setAttribute('aria-label', isEN ? 'Language' : 'Language / 언어');
    box.innerHTML =
      '<span class="ls-d">' +
      '<a href="' + esc(hrefFor('ko')) + '" lang="ko" hreflang="ko" data-set="ko"' + (isEN ? '' : ' aria-current="true"') + '>KO</a>' +
      '<span class="ls-sep" aria-hidden="true"></span>' +
      '<a href="' + esc(hrefFor('en')) + '" lang="en" hreflang="en" data-set="en"' + (isEN ? ' aria-current="true"' : '') + '>EN</a>' +
      '</span>' +
      '<a class="ls-m" href="' + esc(hrefFor(isEN ? 'ko' : 'en')) + '" lang="' + (isEN ? 'ko' : 'en') + '"' +
      ' data-set="' + (isEN ? 'ko' : 'en') + '" hreflang="' + (isEN ? 'ko' : 'en') + '"' +
      ' aria-label="' + (isEN ? 'View in Korean' : 'View in English') + '">' +
      (isEN ? 'KO' : 'EN') + '</a>';

    /* 토글 클릭 = 수동 선택 → localStorage 에 남겨 다음 페이지·재방문에도 유지. */
    box.addEventListener('click', function (e) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var a = e.target;
      while (a && a !== box && !(a.getAttribute && a.getAttribute('data-set'))) a = a.parentNode;
      if (a && a !== box) remember(a.getAttribute('data-set'));
    });

    var host = null;
    if (slotSel) {
      try { host = document.querySelector(slotSel); } catch (e) { host = null; }
    }

    function narrow() {
      try { return window.matchMedia('(max-width:640px)').matches; } catch (e) { return false; }
    }
    /* 헤더에 backdrop-filter 가 있으면 fixed 자식이 뷰포트가 아니라 그 헤더 기준으로
       놓인다 → body 로 옮긴다(transform 은 애니메이션 중인 헤더까지 끌어내지 않도록 보지 않는다). */
    function filtered(el) {
      try {
        var cs = window.getComputedStyle(el);
        var v = cs.backdropFilter || cs.webkitBackdropFilter || '';
        return !!v && v !== 'none';
      } catch (e) { return false; }
    }
    function place() {
      if (!host) {
        box.id = 'ls-fixed';
        box.setAttribute('data-placed', 'float');
        if (box.parentNode !== document.body) document.body.appendChild(box);
        return;
      }
      var float = narrow() || filtered(host);
      var target = float ? document.body : host;
      if (box.parentNode !== target) target.appendChild(box);
      box.setAttribute('data-placed', float ? 'float' : 'header');
    }
    place();
    if (window.matchMedia) {
      try {
        var mq = window.matchMedia('(max-width:640px)');
        if (mq.addEventListener) mq.addEventListener('change', place);
        else if (mq.addListener) mq.addListener(place);
      } catch (e) { /* noop */ }
    }
    window.addEventListener('resize', place, { passive: true });
  }

  function start() {
    if (isEN) applyAll();
    buildSwitch();
    if (!isEN) return;
    // dynamic content (React views, hub-nav, tab panels) — re-apply as it appears
    var pending = false;
    var obs = new MutationObserver(function () {
      if (pending) return;
      pending = true;
      setTimeout(function () { pending = false; applyAll(); }, 60);
    });
    obs.observe(document.body, { childList: true, subtree: true, characterData: true });
  }

  function boot() {
    var delay = Number(ds.delay || 0);
    if (ds.when === 'load') setTimeout(start, delay || 150);
    else start();
  }
  if (document.readyState === 'complete') boot();
  else if (ds.when === 'load') window.addEventListener('load', boot);
  else if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
