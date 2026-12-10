(function () {
  "use strict";

  const SVG_NS = "http://www.w3.org/2000/svg";
  const MODES = ["transparent", "reformulated", "review"];
  const PATTERNS = ["single", "target", "source", "both"];
  const LABELS = {
    en: {
      modes: {
        transparent: "Direct translation",
        reformulated: "Modulation",
        review: "Review flag",
      },
      patterns: {
        single: "Single equivalent",
        target: "Target variation",
        source: "Source variation",
        both: "Bidirectional variation",
      },
      records: "records",
      technique: "of this technique",
      pattern: "of this equivalence pattern",
      visible: "of visible records",
      loadError: "Could not load data/corpus.json",
    },
    zh: {
      modes: {
        transparent: "直接翻譯",
        reformulated: "語義調整",
        review: "待覆核",
      },
      patterns: {
        single: "單一對應",
        target: "目標語變異",
        source: "來源語變異",
        both: "雙向變異",
      },
      records: "筆紀錄",
      technique: "佔此翻譯技法",
      pattern: "佔此對等變體模式",
      visible: "佔可見語料",
      loadError: "無法載入 data/corpus.json",
    },
  };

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
  }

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

  function enrich(record) {
    const enCount = Number(record.n_en_variants) || splitTerms(record.source_text).length || 1;
    const zhCount = Number(record.n_zh_variants) || splitTargets(record.target_text).length || 1;
    return {
      mode: techniqueFromCategory(record.category),
      pattern: patternFromCounts(enCount, zhCount),
    };
  }

  function renderHeatmap(container, records, mode, language) {
    const labels = LABELS[language];
    const counts = Object.fromEntries(
      MODES.map((modeName) => [
        modeName,
        Object.fromEntries(PATTERNS.map((pattern) => [
          pattern,
          records.filter((record) => record.mode === modeName && record.pattern === pattern).length,
        ])),
      ]),
    );
    const rowTotals = Object.fromEntries(
      MODES.map((modeName) => [
        modeName,
        PATTERNS.reduce((sum, pattern) => sum + counts[modeName][pattern], 0),
      ]),
    );
    const columnTotals = Object.fromEntries(
      PATTERNS.map((pattern) => [
        pattern,
        MODES.reduce((sum, modeName) => sum + counts[modeName][pattern], 0),
      ]),
    );
    const maxCount = Math.max(
      1,
      ...MODES.flatMap((modeName) => PATTERNS.map((pattern) => counts[modeName][pattern])),
    );

    const width = 900;
    const height = 420;
    const margin = { left: 175, right: 24, top: 76, bottom: 26 };
    const cellWidth = (width - margin.left - margin.right) / PATTERNS.length;
    const cellHeight = (height - margin.top - margin.bottom) / MODES.length;
    const svg = svgEl("svg", {
      viewBox: `0 0 ${width} ${height}`,
      role: "img",
      "aria-label": language === "zh"
        ? "翻譯技法與對等變體模式熱圖"
        : "Heatmap of translation techniques and equivalence patterns",
    });
    const zeroId = `zero-hatch-${container.id}`;
    const defs = svgEl("defs");
    const zeroPattern = svgEl("pattern", {
      id: zeroId,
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

    PATTERNS.forEach((pattern, index) => {
      addText(svg, labels.patterns[pattern], {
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

    MODES.forEach((modeName, rowIndex) => {
      addText(svg, `${labels.modes[modeName]} · ${rowTotals[modeName]}`, {
        x: margin.left - 18,
        y: margin.top + rowIndex * cellHeight + cellHeight / 2,
        "text-anchor": "end",
        "dominant-baseline": "middle",
        fill: "#202b3d",
        "font-family": "Avenir Next, Segoe UI, sans-serif",
        "font-size": 12,
        "font-weight": 700,
      });

      PATTERNS.forEach((pattern, columnIndex) => {
        const count = counts[modeName][pattern];
        const rowShare = rowTotals[modeName] ? count / rowTotals[modeName] : 0;
        const columnShare = columnTotals[pattern] ? count / columnTotals[pattern] : 0;
        const share = mode === "column" ? columnShare : rowShare;
        const intensity = mode === "count" ? count / maxCount : share;
        const x = margin.left + columnIndex * cellWidth + 5;
        const y = margin.top + rowIndex * cellHeight + 5;
        const value = mode === "count" ? String(count) : `${(share * 100).toFixed(1)}%`;
        const tooltip = [
          `${labels.modes[modeName]} × ${labels.patterns[pattern]}`,
          `${count} ${labels.records}`,
          `${(rowShare * 100).toFixed(1)}% ${labels.technique}`,
          `${(columnShare * 100).toFixed(1)}% ${labels.pattern}`,
          `${((count / records.length) * 100).toFixed(1)}% ${labels.visible}`,
        ].join("\n");
        const rect = svgEl("rect", {
          x,
          y,
          width: cellWidth - 10,
          height: cellHeight - 10,
          rx: 8,
          fill: count === 0 ? `url(#${zeroId})` : `rgba(179, 79, 70, ${0.14 + intensity * 0.76})`,
          class: "heatmap-cell",
          tabindex: "0",
          role: "button",
          "aria-label": `${labels.modes[modeName]}, ${labels.patterns[pattern]}: ${count}`,
        });
        const title = svgEl("title");
        title.textContent = tooltip;
        rect.appendChild(title);
        const openFiltered = () => {
          const params = new URLSearchParams({
            mode: modeName,
            category: pattern,
            sensitive: "show",
          });
          window.location.href = `index.html?${params.toString()}#heatmap`;
        };
        rect.addEventListener("click", openFiltered);
        rect.addEventListener("keydown", (event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            openFiltered();
          }
        });
        svg.appendChild(rect);

        addText(svg, value, {
          x: x + (cellWidth - 10) / 2,
          y: y + (cellHeight - 10) / 2 + (mode === "count" ? 8 : 5),
          "text-anchor": "middle",
          fill: intensity > 0.62 ? "#ffffff" : count === 0 ? "#9aa1aa" : "#202b3d",
          "font-family": "Avenir Next, Segoe UI, sans-serif",
          "font-size": 16,
          "font-weight": 750,
          class: "heatmap-value",
        });
      });
    });

    container.replaceChildren(svg);
  }

  async function init() {
    const containers = [...document.querySelectorAll("[data-report-heatmap]")];
    try {
      const response = await fetch("data/corpus.json");
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const records = (await response.json()).map(enrich);
      containers.forEach((container) => {
        const select = document.getElementById(container.dataset.modeSelect);
        const draw = () => renderHeatmap(
          container,
          records,
          select?.value ?? "count",
          container.dataset.language,
        );
        select?.addEventListener("change", draw);
        draw();
      });
    } catch (error) {
      console.error(error);
      containers.forEach((container) => {
        container.textContent = LABELS[container.dataset.language].loadError;
      });
    }
  }

  init();
})();
