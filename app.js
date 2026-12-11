(function () {
  "use strict";

  const SVG_NS = "http://www.w3.org/2000/svg";
  const TAU = Math.PI * 2;

  const COLORS = {
    single: "#4d6a54",
    target: "#b74334",
    source: "#66788a",
    both: "#c28a31",
    transparent: "#4d6a54",
    reformulated: "#b74334",
    review: "#c28a31",
  };

  const CATEGORY_KEYS = {
    single: "category_single",
    target: "category_target",
    source: "category_source",
    both: "category_both",
  };

  const MODE_KEYS = {
    transparent: "mode_transparent",
    reformulated: "mode_reformulated",
    review: "mode_review",
  };

  const FAMILY_KEYS = {
    mania: "family_mania",
    phobia: "family_phobia",
    psychosis: "family_psychosis",
    other: "family_other",
  };

  const SENSITIVE_RULES = [
    {
      key: "sexual",
      pattern: /(?:sexual|erotic|\bsex\b|masturb|orgasm|nymph|satyriasis|venereal|syphilis|gonorr|fetish|bestial|zoophil|incest|rape|prostitut|sadism|masochism|lust|情慾|色情|性慾|淫|交媾|強姦|獸姦|性交|生殖|月經|戀物|花柳|梅毒|淋病|勃起|女化|男化|性虐待|自慰|賣淫)/iu,
    },
    {
      key: "violence",
      pattern: /(?:homicid|suicid|murder|violen|pyromania|incendiar|kill|殺|自殺|放火|縱火|暴力|虐待)/iu,
    },
    {
      key: "stigmatising",
      pattern: /(?:idiot|moron|imbecile|cretin|degenerat|pervert|白癡|癡愚|愚人|低能|精神薄弱|變態|邪惡)/iu,
    },
    {
      key: "substance",
      pattern: /(?:alcohol|opium|morphin|cocain|cannabis|bromin|ether|narcotic|酒癖|鴉片|嗎啡|古柯鹼|大麻|麻醉劑|藥癮)/iu,
    },
    {
      key: "ethnic",
      pattern: /(?:malay|racial|馬來人|種族)/iu,
    },
  ];

  const params = new URLSearchParams(window.location.search);
  const isZh = () => window.i18n?.language === "zh-Hant" || document.documentElement.lang === "zh-Hant";
  const t = (key) => window.i18n?.t(key) ?? key;

  const state = {
    records: [],
    filtered: [],
    query: params.get("q") ?? "",
    mode: params.get("mode") ?? "all",
    category: params.get("category") ?? "all",
    checked: params.get("checked") ?? "all",
    family: params.get("family") ?? "all",
    sensitive: params.get("sensitive") === "show" ? "show" : "hide",
    sortKey: params.get("sort") ?? "id",
    sortDir: params.get("dir") === "desc" ? "desc" : "asc",
    challengeId: params.get("challenge") ? Number(params.get("challenge")) : null,
    challengeAnswer: null,
    page: 1,
    pageSize: 20,
    chordThreshold: 1,
    ringDepth: 2,
    heatmapMode: "count",
  };

  const elements = {
    search: document.getElementById("search-input"),
    clear: document.getElementById("clear-controls"),
    emptyClear: document.getElementById("empty-clear"),
    visibleCount: document.getElementById("visible-count"),
    hiddenSensitiveNote: document.getElementById("hidden-sensitive-note"),
    activeQuery: document.getElementById("active-query"),
    chord: document.getElementById("chord-chart"),
    chartTooltip: document.getElementById("chart-tooltip"),
    rings: document.getElementById("rings-chart"),
    heatmap: document.getElementById("heatmap-chart"),
    chordThreshold: document.getElementById("chord-threshold"),
    chordThresholdValue: document.getElementById("chord-threshold-value"),
    ringDepth: document.getElementById("ring-depth"),
    heatmapMode: document.getElementById("heatmap-mode"),
    tableBody: document.getElementById("corpus-body"),
    table: document.getElementById("corpus-table"),
    gridSort: document.getElementById("grid-sort"),
    gridEquivalence: document.getElementById("grid-equivalence"),
    pageSize: document.getElementById("page-size"),
    prevPage: document.getElementById("prev-page"),
    nextPage: document.getElementById("next-page"),
    pageStatus: document.getElementById("page-status"),
    exportCsv: document.getElementById("export-csv"),
    exportCount: document.getElementById("export-count"),
    emptyState: document.getElementById("empty-state"),
    statRecords: document.getElementById("stat-records"),
    statDirect: document.getElementById("stat-direct"),
    statModulation: document.getElementById("stat-modulation"),
    statReview: document.getElementById("stat-review"),
    profileDirect: document.getElementById("profile-direct-count"),
    profileModulation: document.getElementById("profile-modulation-count"),
    profileReview: document.getElementById("profile-review-count"),
    maniaTotal: document.getElementById("mania-total-count"),
    maniaPi: document.getElementById("mania-pi-count"),
    maniaKuang: document.getElementById("mania-kuang-count"),
    maniaMixed: document.getElementById("mania-mixed-count"),
    maniaReframed: document.getElementById("mania-reframed-count"),
    maniaPiSegment: document.getElementById("mania-pi-segment"),
    maniaKuangSegment: document.getElementById("mania-kuang-segment"),
    maniaMixedSegment: document.getElementById("mania-mixed-segment"),
    maniaReframedSegment: document.getElementById("mania-reframed-segment"),
    maniaFilter: document.getElementById("mania-filter"),
    challengeId: document.getElementById("challenge-id"),
    challengePattern: document.getElementById("challenge-pattern"),
    challengeSource: document.getElementById("challenge-source"),
    challengeTarget: document.getElementById("challenge-target"),
    challengeFeedback: document.getElementById("challenge-feedback"),
    challengeFeedbackTitle: document.getElementById("challenge-feedback-title"),
    challengeFeedbackBody: document.getElementById("challenge-feedback-body"),
    challengeNext: document.getElementById("challenge-next"),
    challengeOpen: document.getElementById("challenge-open"),
  };

  function splitTerms(value) {
    return String(value ?? "")
      .split(/\s*[;；]\s*/u)
      .map((term) => term.trim())
      .filter(Boolean);
  }

  function splitTargets(value) {
    return String(value ?? "")
      .split(/\s*[，；;]\s*/u)
      .map((term) => term.trim())
      .filter(Boolean);
  }

  function patternFromCounts(enCount, zhCount) {
    if (enCount === 1 && zhCount === 1) return "single";
    if (enCount === 1) return "target";
    if (zhCount === 1) return "source";
    return "both";
  }

  function techniqueFromCategory(category) {
    if (category === "L") return "transparent";
    if (category === "F") return "reformulated";
    return "review";
  }

  function hasSuffix(term, suffix) {
    return (term.match(/[a-z-]+/giu) ?? []).some((word) => {
      const value = word.toLocaleLowerCase();
      return value === suffix || value.endsWith(suffix);
    });
  }

  function classifyFamily(record) {
    const terms = splitTerms(record.source_text);
    if (terms.some((term) => hasSuffix(term, "mania"))) return "mania";
    if (terms.some((term) => hasSuffix(term, "phobia"))) return "phobia";
    if (terms.some((term) => hasSuffix(term, "psychosis"))) return "psychosis";
    return "other";
  }

  function classifySensitive(record) {
    const text = `${record.source_text} ${record.target_text}`;
    return SENSITIVE_RULES
      .filter((rule) => rule.pattern.test(text))
      .map((rule) => rule.key);
  }

  function enrich(record) {
    const enCount = Number(record.n_en_variants) || splitTerms(record.source_text).length || 1;
    const zhCount = Number(record.n_zh_variants) || splitTargets(record.target_text).length || 1;
    const sensitivity = classifySensitive(record);

    return {
      ...record,
      enCount,
      zhCount,
      pattern: patternFromCounts(enCount, zhCount),
      mode: techniqueFromCategory(record.category),
      family: classifyFamily(record),
      sensitivity,
      checked: record.human_checked === "yes",
      searchText: [
        record.id,
        record.source_text,
        record.target_text,
        record.category,
        record.notes,
        classifyFamily(record),
        sensitivity.join(" "),
      ].join(" ").toLocaleLowerCase(),
    };
  }

  function hydrateStateFromUrl() {
    const current = new URLSearchParams(window.location.search);
    state.query = current.get("q") ?? "";
    state.mode = current.get("mode") ?? "all";
    state.category = current.get("category") ?? "all";
    state.checked = current.get("checked") ?? "all";
    state.family = current.get("family") ?? "all";
    state.sensitive = current.get("sensitive") === "show" ? "show" : "hide";
    state.sortKey = current.get("sort") ?? "id";
    state.sortDir = current.get("dir") === "desc" ? "desc" : "asc";
    state.challengeId = current.get("challenge") ? Number(current.get("challenge")) : null;
    state.challengeAnswer = null;
    if (!["all", "transparent", "reformulated", "review"].includes(state.mode)) state.mode = "all";
    if (!["all", "single", "target", "source", "both"].includes(state.category)) state.category = "all";
    if (!["all", "yes", "no"].includes(state.checked)) state.checked = "all";
    if (!["all", "mania", "phobia", "psychosis", "other"].includes(state.family)) state.family = "all";
    elements.search.value = state.query;
  }

  function matchesFilters(record, { ignoreSensitive = false } = {}) {
    if (state.mode !== "all" && record.mode !== state.mode) return false;
    if (state.category !== "all" && record.pattern !== state.category) return false;
    if (state.checked === "yes" && !record.checked) return false;
    if (state.checked === "no" && record.checked) return false;
    if (state.family !== "all" && record.family !== state.family) return false;
    if (!ignoreSensitive && state.sensitive === "hide" && record.sensitivity.length) return false;
    if (state.query.trim()) {
      const tokens = state.query.toLocaleLowerCase().trim().split(/\s+/u);
      if (!tokens.every((token) => record.searchText.includes(token))) return false;
    }
    return true;
  }

  function sortRecords(records) {
    const direction = state.sortDir === "asc" ? 1 : -1;
    return [...records].sort((a, b) => {
      const valueFor = (record) => {
        if (state.sortKey === "checked") return Number(record.checked);
        if (state.sortKey === "mode") return t(MODE_KEYS[record.mode]);
        if (state.sortKey === "category") return t(CATEGORY_KEYS[record.pattern]);
        if (state.sortKey === "family") return t(FAMILY_KEYS[record.family]);
        if (state.sortKey === "sensitivity") return record.sensitivity.join(", ");
        return record[state.sortKey];
      };
      const aValue = valueFor(a);
      const bValue = valueFor(b);
      if (typeof aValue === "number" && typeof bValue === "number") {
        return (aValue - bValue) * direction;
      }
      return String(aValue ?? "").localeCompare(String(bValue ?? ""), isZh() ? "zh-Hant" : "en", {
        numeric: true,
        sensitivity: "base",
      }) * direction;
    });
  }

  function syncUrl({ replace = false } = {}) {
    const next = new URLSearchParams(window.location.search);
    const values = {
      q: state.query,
      mode: state.mode,
      category: state.category,
      checked: state.checked,
      family: state.family,
      sensitive: state.sensitive === "show" ? "show" : "",
      sort: state.sortKey,
      dir: state.sortDir,
      challenge: state.challengeId,
    };

    Object.entries(values).forEach(([key, value]) => {
      if (!value || value === "all" || (key === "sort" && value === "id") || (key === "dir" && value === "asc")) {
        next.delete(key);
      } else {
        next.set(key, value);
      }
    });

    if (isZh()) next.set("lang", "zh");
    else next.delete("lang");

    const search = next.toString();
    const nextUrl = `${window.location.pathname}${search ? `?${search}` : ""}#explorer`;
    const currentUrl = `${window.location.pathname}${window.location.search}#explorer`;
    if (nextUrl === currentUrl) return;
    if (replace) window.history.replaceState({}, "", nextUrl);
    else window.history.pushState({}, "", nextUrl);
  }

  function updateChips() {
    document.querySelectorAll("[data-filter-group]").forEach((group) => {
      const activeValue = state[group.dataset.filterGroup];
      group.querySelectorAll(".chip").forEach((chip) => {
        const active = chip.dataset.value === activeValue;
        chip.classList.toggle("active", active);
        chip.setAttribute("aria-pressed", String(active));
      });
    });
  }

  function syncGridControls() {
    elements.gridEquivalence.value = state.category;
    elements.gridSort.value = state.sortKey === "mode" ? `mode-${state.sortDir}` : "default";
  }

  function applyFilters({ sync = true, replaceUrl = false } = {}) {
    hideChartTooltip();
    state.filtered = sortRecords(state.records.filter((record) => matchesFilters(record)));
    const pages = Math.max(1, Math.ceil(state.filtered.length / state.pageSize));
    state.page = Math.min(state.page, pages);
    elements.visibleCount.textContent = String(state.filtered.length).padStart(2, "0");
    elements.exportCount.textContent = String(state.filtered.length);
    elements.activeQuery.hidden = !state.query.trim();
    elements.activeQuery.textContent = state.query.trim() ? `“${state.query.trim()}”` : "";

    const visibleBeforeSensitive = state.records.filter((record) =>
      matchesFilters(record, { ignoreSensitive: true }),
    ).length;
    const hidden = state.sensitive === "hide" ? visibleBeforeSensitive - state.filtered.length : 0;
    elements.hiddenSensitiveNote.textContent = hidden > 0
      ? ` · ${hidden} ${isZh() ? "筆敏感紀錄隱藏" : "sensitive records hidden"}`
      : "";

    document.querySelector(".visual-grid").hidden = state.filtered.length === 0;
    document.querySelector(".table-panel").hidden = state.filtered.length === 0;
    elements.emptyState.hidden = state.filtered.length !== 0;
    updateChips();
    syncGridControls();
    updateTechniqueProfile();
    updateManiaFeature();
    renderChallenge();
    renderChord();
    renderRings();
    renderHeatmap();
    renderTable();
    if (sync) syncUrl({ replace: replaceUrl });
  }

  function updateTechniqueProfile() {
    const corpusCount = (mode) => state.records.filter((record) => record.mode === mode).length;
    elements.statRecords.textContent = String(state.records.length);
    elements.statDirect.textContent = String(corpusCount("transparent"));
    elements.statModulation.textContent = String(corpusCount("reformulated"));
    elements.statReview.textContent = String(corpusCount("review"));

    const total = state.filtered.length;
    const count = (mode) => state.filtered.filter((record) => record.mode === mode).length;
    elements.profileDirect.textContent = String(count("transparent"));
    elements.profileModulation.textContent = String(count("reformulated"));
    elements.profileReview.textContent = String(count("review"));
    document.getElementById("profile-direct-note").textContent =
      total ? `${((count("transparent") / total) * 100).toFixed(1)}%` : "0.0%";
    document.getElementById("profile-modulation-note").textContent =
      total ? `${((count("reformulated") / total) * 100).toFixed(1)}%` : "0.0%";
  }

  function maniaRendering(record) {
    const target = record.target_text;
    const hasPi = target.includes("癖");
    const hasKuang = target.includes("狂");
    if (hasPi && hasKuang) return "mixed";
    if (hasPi) return "pi";
    if (hasKuang) return "kuang";
    return "reframed";
  }

  function updateManiaFeature() {
    const maniaRecords = state.filtered.filter((record) => record.family === "mania");
    const counts = {
      pi: maniaRecords.filter((record) => maniaRendering(record) === "pi").length,
      kuang: maniaRecords.filter((record) => maniaRendering(record) === "kuang").length,
      mixed: maniaRecords.filter((record) => maniaRendering(record) === "mixed").length,
      reframed: maniaRecords.filter((record) => maniaRendering(record) === "reframed").length,
    };
    const total = maniaRecords.length;
    elements.maniaTotal.textContent = String(total);
    elements.maniaPi.textContent = String(counts.pi);
    elements.maniaKuang.textContent = String(counts.kuang);
    elements.maniaMixed.textContent = String(counts.mixed);
    elements.maniaReframed.textContent = String(counts.reframed);
    const widths = {
      pi: total ? (counts.pi / total) * 100 : 0,
      kuang: total ? (counts.kuang / total) * 100 : 0,
      mixed: total ? (counts.mixed / total) * 100 : 0,
      reframed: total ? (counts.reframed / total) * 100 : 0,
    };
    elements.maniaPiSegment.style.width = `${widths.pi}%`;
    elements.maniaKuangSegment.style.width = `${widths.kuang}%`;
    elements.maniaMixedSegment.style.width = `${widths.mixed}%`;
    elements.maniaReframedSegment.style.width = `${widths.reframed}%`;
    const active = state.family === "mania";
    elements.maniaFilter.textContent = active ? t("mania_clear_action") : t("mania_view_action");
    elements.maniaFilter.setAttribute("aria-pressed", String(active));
  }

  function challengePool() {
    return state.records.filter((record) => record.checked && record.sensitivity.length === 0);
  }

  function challengeReasonKey(mode) {
    return {
      transparent: "challenge_reason_transparent",
      reformulated: "challenge_reason_reformulated",
      review: "challenge_reason_review",
    }[mode];
  }

  function renderChallenge() {
    const pool = challengePool();
    const buttons = document.querySelectorAll("[data-challenge-answer]");
    if (!pool.length) {
      elements.challengeId.textContent = "—";
      elements.challengePattern.textContent = t("challenge_empty");
      elements.challengeSource.textContent = "—";
      elements.challengeTarget.textContent = "—";
      elements.challengeFeedback.hidden = true;
      buttons.forEach((button) => {
        button.disabled = true;
      });
      return;
    }

    let record = pool.find((item) => item.id === state.challengeId);
    if (!record) {
      const dayIndex = Math.floor(Date.now() / 86400000) % pool.length;
      record = pool[dayIndex];
      state.challengeId = record.id;
      state.challengeAnswer = null;
    }

    elements.challengeId.textContent = `ID ${record.id}`;
    elements.challengePattern.textContent = t(CATEGORY_KEYS[record.pattern]);
    elements.challengeSource.textContent = record.source_text;
    elements.challengeTarget.textContent = record.target_text;
    const answered = Boolean(state.challengeAnswer);
    buttons.forEach((button) => {
      const answer = button.dataset.challengeAnswer;
      button.disabled = answered;
      button.classList.toggle("is-correct", answered && answer === record.mode);
      button.classList.toggle(
        "is-wrong",
        answered && answer === state.challengeAnswer && answer !== record.mode,
      );
      button.setAttribute("aria-pressed", String(answer === state.challengeAnswer));
    });

    elements.challengeFeedback.hidden = !answered;
    if (!answered) return;
    const correct = state.challengeAnswer === record.mode;
    const correctLabel = t(MODE_KEYS[record.mode]);
    elements.challengeFeedbackTitle.textContent = correct
      ? t("challenge_correct")
      : t("challenge_incorrect").replace("{label}", correctLabel);
    const manualNote = record.manual_check_notes ? ` ${record.manual_check_notes}` : "";
    elements.challengeFeedbackBody.textContent =
      `${correctLabel}: ${t(challengeReasonKey(record.mode))}${manualNote}`;
  }

  function svgEl(tag, attrs = {}) {
    const node = document.createElementNS(SVG_NS, tag);
    Object.entries(attrs).forEach(([key, value]) => {
      if (value !== undefined && value !== null) node.setAttribute(key, String(value));
    });
    return node;
  }

  function addText(parent, text, attrs = {}) {
    const node = svgEl("text", attrs);
    node.textContent = text;
    parent.appendChild(node);
    return node;
  }

  function emptyChart(container, message) {
    container.replaceChildren();
    const svg = svgEl("svg", { viewBox: "0 0 900 340", role: "img", "aria-label": message });
    addText(svg, message, {
      x: 450,
      y: 170,
      "text-anchor": "middle",
      class: "chart-axis-title",
    });
    container.appendChild(svg);
  }

  function polarPoint(cx, cy, radius, angle) {
    return {
      x: cx + Math.cos(angle) * radius,
      y: cy + Math.sin(angle) * radius,
    };
  }

  function arcPath(cx, cy, inner, outer, start, end) {
    const large = end - start > Math.PI ? 1 : 0;
    const a = polarPoint(cx, cy, outer, start);
    const b = polarPoint(cx, cy, outer, end);
    const c = polarPoint(cx, cy, inner, end);
    const d = polarPoint(cx, cy, inner, start);
    return [
      `M ${a.x} ${a.y}`,
      `A ${outer} ${outer} 0 ${large} 1 ${b.x} ${b.y}`,
      `L ${c.x} ${c.y}`,
      `A ${inner} ${inner} 0 ${large} 0 ${d.x} ${d.y}`,
      "Z",
    ].join(" ");
  }

  function positionChartTooltip(event) {
    const tooltip = elements.chartTooltip;
    const width = tooltip.offsetWidth || 220;
    const height = tooltip.offsetHeight || 54;
    const x = Math.min(window.innerWidth - width - 14, Math.max(14, event.clientX + 14));
    const y = Math.min(window.innerHeight - height - 14, Math.max(14, event.clientY - height - 12));
    tooltip.style.left = `${x}px`;
    tooltip.style.top = `${y}px`;
  }

  function showChartTooltip(event, text) {
    elements.chartTooltip.textContent = text;
    elements.chartTooltip.hidden = false;
    positionChartTooltip(event);
  }

  function hideChartTooltip() {
    elements.chartTooltip.hidden = true;
  }

  function bindChartTooltip(element, text) {
    element.addEventListener("mouseenter", (event) => showChartTooltip(event, text));
    element.addEventListener("mousemove", positionChartTooltip);
    element.addEventListener("mouseleave", hideChartTooltip);
    element.addEventListener("focus", () => {
      const rect = element.getBoundingClientRect();
      showChartTooltip({ clientX: rect.left + rect.width / 2, clientY: rect.top }, text);
    });
    element.addEventListener("blur", hideChartTooltip);
  }

  function renderChord() {
    if (!state.filtered.length) {
      emptyChart(elements.chord, isZh() ? "沒有可見紀錄" : "No visible records");
      hideChartTooltip();
      return;
    }

    const width = 900;
    const height = 460;
    const cx = width / 2;
    const cy = height / 2;
    const outer = 172;
    const inner = 145;
    const labelRadius = 205;
    const modes = ["transparent", "reformulated", "review"];
    const patterns = ["single", "target", "source", "both"];
    const flowMap = new Map();
    state.filtered.forEach((record) => {
      const key = `${record.mode}|${record.pattern}`;
      flowMap.set(key, (flowMap.get(key) || 0) + 1);
    });

    const modeTotals = Object.fromEntries(
      modes.map((mode) => [mode, [...flowMap.entries()]
        .filter(([key]) => key.startsWith(`${mode}|`))
        .reduce((sum, [, count]) => sum + count, 0)]),
    );
    const patternTotals = Object.fromEntries(
      patterns.map((pattern) => [pattern, [...flowMap.entries()]
        .filter(([key]) => key.endsWith(`|${pattern}`))
        .reduce((sum, [, count]) => sum + count, 0)]),
    );

    const activeModes = modes.filter((mode) => modeTotals[mode] > 0);
    const activePatterns = patterns.filter((pattern) => patternTotals[pattern] > 0);
    const modeTotal = activeModes.reduce((sum, key) => sum + modeTotals[key], 0);
    const patternTotal = activePatterns.reduce((sum, key) => sum + patternTotals[key], 0);
    const leftStart = Math.PI * 0.56;
    const leftEnd = Math.PI * 1.44;
    const rightStart = -Math.PI * 0.44;
    const rightEnd = Math.PI * 0.44;
    const modeGap = activeModes.length > 1 ? 0.025 : 0;
    const patternGap = activePatterns.length > 1 ? 0.025 : 0;
    const groups = new Map();

    let cursor = leftEnd;
    activeModes.forEach((key) => {
      const span = ((leftEnd - leftStart) - modeGap * (activeModes.length - 1)) * modeTotals[key] / modeTotal;
      groups.set(key, { type: "mode", key, start: cursor - span, end: cursor, used: 0, total: modeTotals[key] });
      cursor -= span + modeGap;
    });
    cursor = rightStart;
    activePatterns.forEach((key) => {
      const span = ((rightEnd - rightStart) - patternGap * (activePatterns.length - 1)) * patternTotals[key] / patternTotal;
      groups.set(`pattern:${key}`, { type: "pattern", key, start: cursor, end: cursor + span, used: 0, total: patternTotals[key] });
      cursor += span + patternGap;
    });

    const svg = svgEl("svg", {
      viewBox: `0 0 ${width} ${height}`,
      role: "img",
      "aria-label": isZh() ? "翻譯技法與對等變體模式弦圖" : "Chord diagram of translation techniques and equivalence patterns",
    });

    const orderedLinks = modes.flatMap((mode) => patterns.map((pattern) => [
      `${mode}|${pattern}`,
      flowMap.get(`${mode}|${pattern}`) || 0,
    ]));

    orderedLinks
      .filter(([, count]) => count >= state.chordThreshold)
      .forEach(([key, count]) => {
        const [mode, pattern] = key.split("|");
        const source = groups.get(mode);
        const target = groups.get(`pattern:${pattern}`);
        if (!source || !target) return;
        const sourceSpan = (source.end - source.start) * count / source.total;
        const targetSpan = (target.end - target.start) * count / target.total;
        const sourceStart = source.start + source.used;
        const targetStart = target.start + target.used;
        const sourceEnd = sourceStart + sourceSpan;
        const targetEnd = targetStart + targetSpan;
        source.used += sourceSpan;
        target.used += targetSpan;

        const sourcePointA = polarPoint(cx, cy, inner - 2, sourceStart);
        const sourcePointB = polarPoint(cx, cy, inner - 2, sourceEnd);
        const targetPointA = polarPoint(cx, cy, inner - 2, targetStart);
        const targetPointB = polarPoint(cx, cy, inner - 2, targetEnd);
        const sourceControl = polarPoint(cx, cy, inner * 0.24, sourceStart + 0.12);
        const targetControl = polarPoint(cx, cy, inner * 0.24, targetStart - 0.12);

        const path = svgEl("path", {
          d: [
            `M ${sourcePointA.x} ${sourcePointA.y}`,
            `C ${sourceControl.x} ${sourceControl.y}, ${targetControl.x} ${targetControl.y}, ${targetPointA.x} ${targetPointA.y}`,
            `L ${targetPointB.x} ${targetPointB.y}`,
            `C ${targetControl.x} ${targetControl.y}, ${sourceControl.x} ${sourceControl.y}, ${sourcePointB.x} ${sourcePointB.y}`,
            "Z",
          ].join(" "),
          fill: COLORS[mode],
          stroke: "none",
          opacity: 0.46,
          class: "chord-link",
          tabindex: "0",
          role: "button",
        });
        const percent = ((count / state.filtered.length) * 100).toFixed(1);
        const tooltipText = `${t(MODE_KEYS[mode])} × ${t(CATEGORY_KEYS[pattern])}\n${count} ${isZh() ? "筆紀錄" : "records"} · ${percent}% ${isZh() ? "的可見語料" : "of visible records"}`;
        path.setAttribute("aria-label", tooltipText.replace("\n", ", "));
        const title = svgEl("title");
        title.textContent = tooltipText;
        path.appendChild(title);
        bindChartTooltip(path, tooltipText);
        const select = () => {
          state.mode = mode;
          state.category = pattern;
          state.page = 1;
          applyFilters();
        };
        path.addEventListener("click", select);
        path.addEventListener("keydown", (event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            select();
          }
        });
        svg.appendChild(path);
      });

    groups.forEach((group) => {
      const color = group.type === "mode" ? COLORS[group.key] : "#697688";
      const path = svgEl("path", {
        d: arcPath(cx, cy, inner, outer, group.start, group.end),
        fill: color,
        opacity: group.type === "mode" ? 0.96 : 0.72,
        class: "chord-node",
        tabindex: "0",
        role: "button",
      });
      const label = group.type === "mode" ? t(MODE_KEYS[group.key]) : t(CATEGORY_KEYS[group.key]);
      path.setAttribute("aria-label", `${label}, ${group.total}`);
      const percent = ((group.total / state.filtered.length) * 100).toFixed(1);
      bindChartTooltip(path, `${label}\n${group.total} ${isZh() ? "筆紀錄" : "records"} · ${percent}%`);
      const title = svgEl("title");
      title.textContent = `${label}: ${group.total} (${percent}%)`;
      path.appendChild(title);
      const select = () => {
        if (group.type === "mode") {
          state.mode = state.mode === group.key ? "all" : group.key;
        } else {
          state.category = state.category === group.key ? "all" : group.key;
        }
        state.page = 1;
        applyFilters();
      };
      path.addEventListener("click", select);
      path.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          select();
        }
      });
      svg.appendChild(path);

      const middle = (group.start + group.end) / 2;
      if (group.end - group.start > 0.08) {
        const labelPoint = polarPoint(cx, cy, labelRadius, middle);
        addText(svg, label, {
          x: labelPoint.x,
          y: labelPoint.y,
          "text-anchor": labelPoint.x < cx ? "end" : "start",
          "dominant-baseline": "middle",
          fill: "#5d6878",
          "font-family": "Avenir Next, Segoe UI, sans-serif",
          "font-size": 13,
          "font-weight": 700,
        });
      }
    });

    elements.chord.replaceChildren(svg);
    hideChartTooltip();
  }

  function renderRings() {
    if (!state.filtered.length) {
      emptyChart(elements.rings, isZh() ? "沒有可見紀錄" : "No visible records");
      return;
    }

    const width = 900;
    const height = 520;
    const cx = width / 2;
    const cy = height / 2;
    const inner = 72;
    const ringWidth = 56;
    const maxDepth = Number(elements.ringDepth.value);
    const modes = ["transparent", "reformulated", "review"];
    const patterns = ["single", "target", "source", "both"];
    const families = ["mania", "phobia", "psychosis", "other"];
    const svg = svgEl("svg", {
      viewBox: `0 0 ${width} ${height}`,
      role: "img",
      "aria-label": isZh() ? "翻譯技法層級環圖" : "Sunburst of translation technique hierarchy",
    });

    function drawNode(key, count, depth, start, end, mode, pattern) {
      const radius = inner + depth * ringWidth;
      const color = depth === 1
        ? COLORS[mode]
        : depth === 2
          ? COLORS[pattern]
          : "#7d8998";
      const path = svgEl("path", {
        d: arcPath(cx, cy, radius, radius + ringWidth - 2, start, end),
        fill: color,
        opacity: depth === 1 ? 0.98 : depth === 2 ? 0.82 : 0.55,
        class: "ring-node",
        tabindex: "0",
        role: "button",
      });
      const label = depth === 1
        ? t(MODE_KEYS[key])
        : depth === 2
          ? t(CATEGORY_KEYS[key])
          : t(FAMILY_KEYS[key]);
      path.setAttribute("aria-label", `${label}, ${count}`);
      const percent = ((count / state.filtered.length) * 100).toFixed(1);
      const contextLabel = depth === 1
        ? label
        : depth === 2
          ? `${label} · ${t(MODE_KEYS[mode])}`
          : `${label} · ${t(CATEGORY_KEYS[pattern])} · ${t(MODE_KEYS[mode])}`;
      bindChartTooltip(path, `${contextLabel}\n${count} ${isZh() ? "筆紀錄" : "records"} · ${percent}% ${isZh() ? "的可見語料" : "of visible records"}`);
      const title = svgEl("title");
      title.textContent = `${contextLabel}: ${count} (${percent}%)`;
      path.appendChild(title);
      const select = () => {
        if (depth === 1) {
          const active = state.mode === key && state.category === "all" && state.family === "all";
          state.mode = active ? "all" : key;
          state.category = "all";
          state.family = "all";
        } else if (depth === 2) {
          const active = state.mode === mode && state.category === key && state.family === "all";
          state.mode = active ? state.mode : mode;
          state.category = active ? "all" : key;
          state.family = "all";
        } else {
          const active = state.mode === mode && state.category === pattern && state.family === key;
          state.mode = active ? state.mode : mode;
          state.category = active ? state.category : pattern;
          state.family = active ? "all" : key;
        }
        state.page = 1;
        applyFilters();
      };
      path.addEventListener("click", select);
      path.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          select();
        }
      });
      svg.appendChild(path);

      if (end - start > (depth === 1 ? 0.08 : depth === 2 ? 0.12 : 0.18)) {
        const middle = (start + end) / 2;
        const point = polarPoint(cx, cy, radius + (ringWidth - 2) / 2, middle);
        let rotation = (middle * 180) / Math.PI + 90;
        if (rotation > 90 && rotation < 270) rotation += 180;
        const shortLabels = {
          transparent: "Direct",
          reformulated: "Modulation",
          review: "Review",
          single: "Single",
          target: isZh() ? "目標語變異" : "Target variation",
          source: isZh() ? "來源語變異" : "Source variation",
          both: isZh() ? "雙向變異" : "Bidirectional variation",
          mania: "-mania",
          phobia: "-phobia",
          psychosis: "-psychosis",
          other: isZh() ? "其他" : "Other",
        };
        addText(svg, shortLabels[key] ?? label, {
          x: point.x,
          y: point.y,
          transform: `rotate(${rotation} ${point.x} ${point.y})`,
          "text-anchor": "middle",
          "dominant-baseline": "middle",
          fill: "#ffffff",
          "font-family": "Avenir Next, Segoe UI, sans-serif",
          "font-size": depth === 1 ? 11 : 8,
          "font-weight": 700,
          "pointer-events": "none",
        });
      }
    }

    let modeStart = -Math.PI / 2;
    modes.forEach((mode) => {
      const modeRecords = state.filtered.filter((record) => record.mode === mode);
      if (!modeRecords.length) return;
      const modeEnd = modeStart + (modeRecords.length / state.filtered.length) * TAU;
      drawNode(mode, modeRecords.length, 1, modeStart, modeEnd, mode, null);

      let patternStart = modeStart;
      patterns.forEach((pattern) => {
        const patternRecords = modeRecords.filter((record) => record.pattern === pattern);
        if (!patternRecords.length) return;
        const patternEnd = patternStart + (patternRecords.length / modeRecords.length) * (modeEnd - modeStart);
        drawNode(pattern, patternRecords.length, 2, patternStart, patternEnd, mode, pattern);

        if (maxDepth === 3) {
          let familyStart = patternStart;
          families.forEach((family) => {
            const familyRecords = patternRecords.filter((record) => record.family === family);
            if (!familyRecords.length) return;
            const familyEnd = familyStart + (familyRecords.length / patternRecords.length) * (patternEnd - patternStart);
            drawNode(family, familyRecords.length, 3, familyStart, familyEnd, mode, pattern);
            familyStart = familyEnd;
          });
        }
        patternStart = patternEnd;
      });
      modeStart = modeEnd;
    });

    svg.appendChild(svgEl("circle", { cx, cy, r: inner - 5, class: "ring-center" }));
    addText(svg, String(state.filtered.length), {
      x: cx,
      y: cy + 5,
      class: "ring-center-label",
    });
    addText(svg, isZh() ? "筆可見" : "visible", {
      x: cx,
      y: cy + 29,
      class: "ring-center-value",
    });
    elements.rings.replaceChildren(svg);
  }

  function renderHeatmap() {
    const modes = ["transparent", "reformulated", "review"];
    const patterns = ["single", "target", "source", "both"];
    const counts = Object.fromEntries(
      modes.map((mode) => [
        mode,
        Object.fromEntries(patterns.map((pattern) => [
          pattern,
          state.filtered.filter((record) => record.mode === mode && record.pattern === pattern).length,
        ])),
      ]),
    );
    const rowTotals = Object.fromEntries(
      modes.map((mode) => [mode, patterns.reduce((sum, pattern) => sum + counts[mode][pattern], 0)]),
    );
    const columnTotals = Object.fromEntries(
      patterns.map((pattern) => [pattern, modes.reduce((sum, mode) => sum + counts[mode][pattern], 0)]),
    );
    const maxCount = Math.max(1, ...modes.flatMap((mode) => patterns.map((pattern) => counts[mode][pattern])));

    const width = 900;
    const height = 420;
    const margin = { left: 175, right: 24, top: 76, bottom: 26 };
    const cellWidth = (width - margin.left - margin.right) / patterns.length;
    const cellHeight = (height - margin.top - margin.bottom) / modes.length;
    const svg = svgEl("svg", {
      viewBox: `0 0 ${width} ${height}`,
      role: "img",
      "aria-label": isZh() ? "翻譯技法與對等變體模式熱圖" : "Heatmap of translation techniques and equivalence patterns",
    });
    const defs = svgEl("defs");
    const zeroPattern = svgEl("pattern", {
      id: "zero-hatch",
      width: 8,
      height: 8,
      patternUnits: "userSpaceOnUse",
      patternTransform: "rotate(45)",
    });
    zeroPattern.appendChild(svgEl("rect", { width: 8, height: 8, fill: "#f6f2ee" }));
    zeroPattern.appendChild(svgEl("line", {
      x1: 0,
      y1: 0,
      x2: 0,
      y2: 8,
      stroke: "#c9c5bf",
      "stroke-width": 2,
    }));
    defs.appendChild(zeroPattern);
    svg.appendChild(defs);

    patterns.forEach((pattern, index) => {
      addText(svg, t(CATEGORY_KEYS[pattern]), {
        x: margin.left + index * cellWidth + cellWidth / 2,
        y: 42,
        "text-anchor": "middle",
        fill: "#202b3d",
        "font-family": "Avenir Next, Segoe UI, sans-serif",
        "font-size": 12,
        "font-weight": 700,
      });
      addText(svg, String(columnTotals[pattern]), {
        x: margin.left + index * cellWidth + cellWidth / 2,
        y: 58,
        "text-anchor": "middle",
        fill: "#5d6878",
        "font-family": "Avenir Next, Segoe UI, sans-serif",
        "font-size": 10,
        "font-weight": 650,
      });
    });

    modes.forEach((mode, rowIndex) => {
      addText(svg, `${t(MODE_KEYS[mode])} · ${rowTotals[mode]}`, {
        x: margin.left - 18,
        y: margin.top + rowIndex * cellHeight + cellHeight / 2,
        "text-anchor": "end",
        "dominant-baseline": "middle",
        fill: "#202b3d",
        "font-family": "Avenir Next, Segoe UI, sans-serif",
        "font-size": 12,
        "font-weight": 700,
      });

      patterns.forEach((pattern, colIndex) => {
        const count = counts[mode][pattern];
        const rowShare = rowTotals[mode] ? count / rowTotals[mode] : 0;
        const columnShare = columnTotals[pattern] ? count / columnTotals[pattern] : 0;
        const share = state.heatmapMode === "column" ? columnShare : rowShare;
        const intensity = state.heatmapMode === "count" ? count / maxCount : share;
        const x = margin.left + colIndex * cellWidth + 5;
        const y = margin.top + rowIndex * cellHeight + 5;
        const rect = svgEl("rect", {
          x,
          y,
          width: cellWidth - 10,
          height: cellHeight - 10,
          rx: 8,
          fill: count === 0 ? "url(#zero-hatch)" : `rgba(179, 79, 70, ${0.14 + intensity * 0.76})`,
          class: "heatmap-cell",
          tabindex: "0",
          role: "button",
          "aria-label": `${t(MODE_KEYS[mode])}, ${t(CATEGORY_KEYS[pattern])}: ${count}, ${(rowShare * 100).toFixed(1)}% ${isZh() ? "佔此技法" : "of technique"}, ${(columnShare * 100).toFixed(1)}% ${isZh() ? "佔此對等變體模式" : "of equivalence pattern"}`,
        });
        const tooltipText = [
          `${t(MODE_KEYS[mode])} × ${t(CATEGORY_KEYS[pattern])}`,
          `${count} ${isZh() ? "筆紀錄" : "records"}`,
          `${(rowShare * 100).toFixed(1)}% ${isZh() ? "佔此翻譯技法" : "of this technique"}`,
          `${(columnShare * 100).toFixed(1)}% ${isZh() ? "佔此對等變體模式" : "of this equivalence pattern"}`,
          `${((count / state.filtered.length) * 100).toFixed(1)}% ${isZh() ? "佔可見語料" : "of visible records"}`,
        ].join("\n");
        bindChartTooltip(rect, tooltipText);
        const title = svgEl("title");
        title.textContent = tooltipText;
        rect.appendChild(title);
        const select = () => {
          state.mode = mode;
          state.category = pattern;
          state.page = 1;
          applyFilters();
        };
        rect.addEventListener("click", select);
        rect.addEventListener("keydown", (event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            select();
          }
        });
        svg.appendChild(rect);

        const lightText = intensity > 0.62;
        addText(svg, state.heatmapMode === "count" ? String(count) : `${(share * 100).toFixed(1)}%`, {
          x: x + (cellWidth - 10) / 2,
          y: y + (cellHeight - 10) / 2 + (state.heatmapMode === "count" ? 8 : 5),
          "text-anchor": "middle",
          fill: lightText ? "#ffffff" : count === 0 ? "#9aa1aa" : "#202b3d",
          "font-family": "Avenir Next, Segoe UI, sans-serif",
          "font-size": 16,
          "font-weight": 750,
          class: "heatmap-value",
        });
      });
    });

    elements.heatmap.replaceChildren(svg);
  }

  function escapeHtml(value) {
    return String(value)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }

  function escapeAttribute(value) {
    return escapeHtml(value);
  }

  function renderTable() {
    const start = (state.page - 1) * state.pageSize;
    const records = state.filtered.slice(start, start + state.pageSize);
    elements.tableBody.replaceChildren();

    records.forEach((record) => {
      const row = document.createElement("tr");
      row.innerHTML = `
        <td>${escapeHtml(String(record.id))}</td>
        <td><button class="record-link" type="button" data-query="${escapeAttribute(record.source_text)}">${escapeHtml(record.source_text)}</button></td>
        <td><button class="record-link" type="button" data-query="${escapeAttribute(record.target_text)}">${escapeHtml(record.target_text)}</button></td>
        <td>${escapeHtml(t(MODE_KEYS[record.mode]))}</td>
        <td>${escapeHtml(t(CATEGORY_KEYS[record.pattern]))}</td>
        <td>${escapeHtml(t(FAMILY_KEYS[record.family]))}</td>
        <td>${record.sensitivity.length ? `<span class="sensitive-badge">${escapeHtml(record.sensitivity.join(", "))}</span>` : "—"}</td>
        <td><span class="status-badge">${escapeHtml(t(record.checked ? "checked_yes" : "checked_no"))}</span></td>
      `;
      row.querySelectorAll("[data-query]").forEach((button) => {
        button.addEventListener("click", () => {
          state.query = button.dataset.query;
          state.page = 1;
          elements.search.value = state.query;
          applyFilters();
        });
      });
      elements.tableBody.appendChild(row);
    });

    const pages = Math.max(1, Math.ceil(state.filtered.length / state.pageSize));
    elements.pageStatus.textContent = isZh()
      ? `第 ${state.page} / ${pages} 頁`
      : `Page ${state.page} of ${pages}`;
    elements.prevPage.disabled = state.page <= 1;
    elements.nextPage.disabled = state.page >= pages;

    elements.table.querySelectorAll("[data-sort]").forEach((button) => {
      const active = button.dataset.sort === state.sortKey;
      button.closest("th").setAttribute(
        "aria-sort",
        active ? (state.sortDir === "asc" ? "ascending" : "descending") : "none",
      );
    });
  }

  function setQuery(value) {
    state.query = value;
    state.page = 1;
    elements.search.value = value;
    applyFilters();
  }

  function clearFilters() {
    state.query = "";
    state.mode = "all";
    state.category = "all";
    state.checked = "all";
    state.family = "all";
    state.sensitive = "hide";
    state.sortKey = "id";
    state.sortDir = "asc";
    state.page = 1;
    elements.search.value = "";
    applyFilters();
  }

  function exportCsv() {
    const header = [
      "id",
      "source_text",
      "target_text",
      "source",
      "translation_technique",
      "equivalence_structure",
      "term_family",
      "sensitive",
      "human_checked",
      "notes",
    ];
    const rows = sortRecords(state.filtered).map((record) => [
      record.id,
      record.source_text,
      record.target_text,
      record.source,
      record.mode,
      record.pattern,
      record.family,
      record.sensitivity.join("; "),
      record.human_checked,
      record.notes,
    ]);
    const csv = [header, ...rows]
      .map((row) => row.map((cell) => `"${String(cell ?? "").replaceAll('"', '""')}"`).join(","))
      .join("\n");
    const url = URL.createObjectURL(new Blob([`\ufeff${csv}`], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "terms-in-relation-filtered.csv";
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  function bindEvents() {
    let searchTimer;
    elements.search.addEventListener("input", () => {
      window.clearTimeout(searchTimer);
      searchTimer = window.setTimeout(() => {
        state.query = elements.search.value;
        state.page = 1;
        applyFilters();
      }, 80);
    });

    document.querySelectorAll("[data-filter-group]").forEach((group) => {
      group.addEventListener("click", (event) => {
        const chip = event.target.closest(".chip");
        if (!chip) return;
        state[group.dataset.filterGroup] = chip.dataset.value;
        state.page = 1;
        applyFilters();
      });
    });

    document.querySelectorAll("[data-mode-jump]").forEach((button) => {
      button.addEventListener("click", () => {
        state.mode = state.mode === button.dataset.modeJump ? "all" : button.dataset.modeJump;
        state.page = 1;
        applyFilters();
      });
    });

    document.querySelectorAll("[data-family-jump]").forEach((button) => {
      button.addEventListener("click", () => {
        state.family = state.family === button.dataset.familyJump ? "all" : button.dataset.familyJump;
        state.page = 1;
        applyFilters();
      });
    });

    document.querySelectorAll("[data-challenge-answer]").forEach((button) => {
      button.addEventListener("click", () => {
        if (state.challengeAnswer) return;
        state.challengeAnswer = button.dataset.challengeAnswer;
        renderChallenge();
      });
    });

    elements.challengeNext.addEventListener("click", () => {
      const pool = challengePool();
      if (!pool.length) return;
      const currentIndex = pool.findIndex((record) => record.id === state.challengeId);
      const next = pool[(currentIndex + 1) % pool.length];
      state.challengeId = next.id;
      state.challengeAnswer = null;
      renderChallenge();
      syncUrl();
    });

    elements.challengeOpen.addEventListener("click", () => {
      const record = challengePool().find((item) => item.id === state.challengeId);
      if (!record) return;
      state.query = record.source_text;
      state.page = 1;
      elements.search.value = state.query;
      applyFilters();
      document.getElementById("explorer").scrollIntoView({ behavior: "smooth", block: "start" });
    });

    elements.clear.addEventListener("click", clearFilters);
    elements.emptyClear.addEventListener("click", clearFilters);

    elements.chordThreshold.addEventListener("input", () => {
      state.chordThreshold = Number(elements.chordThreshold.value);
      elements.chordThresholdValue.textContent = String(state.chordThreshold);
      renderChord();
    });

    elements.ringDepth.addEventListener("change", () => {
      state.ringDepth = Number(elements.ringDepth.value);
      renderRings();
    });

    elements.heatmapMode.addEventListener("change", () => {
      state.heatmapMode = elements.heatmapMode.value;
      renderHeatmap();
    });

    elements.gridSort.addEventListener("change", () => {
      if (elements.gridSort.value === "default") {
        state.sortKey = "id";
        state.sortDir = "asc";
      } else {
        state.sortKey = "mode";
        state.sortDir = elements.gridSort.value === "mode-desc" ? "desc" : "asc";
      }
      state.page = 1;
      state.filtered = sortRecords(state.filtered);
      renderTable();
      syncUrl();
    });

    elements.gridEquivalence.addEventListener("change", () => {
      state.category = elements.gridEquivalence.value;
      state.page = 1;
      applyFilters();
    });

    elements.pageSize.addEventListener("change", () => {
      state.pageSize = Number(elements.pageSize.value);
      state.page = 1;
      renderTable();
    });

    elements.prevPage.addEventListener("click", () => {
      state.page = Math.max(1, state.page - 1);
      renderTable();
    });

    elements.nextPage.addEventListener("click", () => {
      const pages = Math.max(1, Math.ceil(state.filtered.length / state.pageSize));
      state.page = Math.min(pages, state.page + 1);
      renderTable();
    });

    elements.table.querySelectorAll("[data-sort]").forEach((button) => {
      button.addEventListener("click", () => {
        const key = button.dataset.sort;
        if (state.sortKey === key) state.sortDir = state.sortDir === "asc" ? "desc" : "asc";
        else {
          state.sortKey = key;
          state.sortDir = "asc";
        }
        state.page = 1;
        state.filtered = sortRecords(state.filtered);
        renderTable();
        syncGridControls();
        syncUrl();
      });
    });

    elements.exportCsv.addEventListener("click", exportCsv);
    window.addEventListener("languagechange", () => applyFilters({ sync: false }));
    window.addEventListener("popstate", () => {
      hydrateStateFromUrl();
      applyFilters({ sync: false });
    });
  }

  async function init() {
    hydrateStateFromUrl();
    bindEvents();
    try {
      const response = await fetch("data/corpus.json");
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      state.records = (await response.json()).map(enrich);
      applyFilters({ sync: false });
      syncUrl({ replace: true });
    } catch (error) {
      console.error(error);
      emptyChart(elements.chord, "Could not load data/corpus.json");
      emptyChart(elements.rings, "Could not load data/corpus.json");
      elements.emptyState.hidden = false;
    }
  }

  init();
})();
