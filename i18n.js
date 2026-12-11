(function () {
  const translations = {
    brand_name: { en: "PSYCHOPATHOLOGY IN TRANSLATION", zh: "精神病理學翻譯" },
    nav_explorer: { en: "Explorer", zh: "語料探索" },
    nav_report: { en: "Learning report", zh: "學習報告" },
    nav_codebook: { en: "Codebook", zh: "分類手冊" },
    nav_ai: { en: "AI Use", zh: "AI 使用聲明" },

    hero_eyebrow: { en: "TERMS IN RELATION · ENGLISH–CHINESE PSYCHOPATHOLOGY", zh: "術語之間的關係 · 英中精神病理學" },
    hero_title_1: { en: "Psychopathology", zh: "精神病理學" },
    hero_title_2: { en: "in translation", zh: "翻譯中的術語關係" },
    hero_lede: {
      en: "Translation technique across 500 historical English–Chinese terms, seen through the relationships between variants and concepts.",
      zh: "透過譯名與概念之間的關係，分析 500 筆歷史英中精神病理學術語的翻譯技法。",
    },
    hero_cta: { en: "Enter the atlas", zh: "進入術語圖譜" },
    specimen_label: { en: "CORPUS ENTRY", zh: "語料條目" },
    specimen_source: { en: "SOURCE TERMS", zh: "英文術語" },
    specimen_target: { en: "CHINESE TERMS", zh: "中文術語" },
    specimen_technique: { en: "Direct translation", zh: "直接翻譯" },
    specimen_pattern: { en: "Bidirectional variation", zh: "雙向變異" },
    specimen_note: {
      en: "Seven English synonyms and two Chinese renderings form one term record. The atlas keeps that relationship searchable and visible.",
      zh: "七個英文同義詞與兩個中文譯名共同構成一個術語紀錄；圖譜把這種關係保留為可搜尋、可閱讀的資料。",
    },
    stat_records: { en: "corpus records", zh: "語料紀錄" },
    stat_direct: { en: "direct translation", zh: "直接翻譯" },
    stat_patterns: { en: "modulation records", zh: "語義調整紀錄" },
    stat_exceptions: { en: "review flags", zh: "待覆核" },

    explorer_title: { en: "Explore the terminology", zh: "探索雙語術語" },
    explorer_intro: {
      en: "Search the corpus, inspect relational structure, and compare techniques with shared controls. Sensitive records stay hidden until shown.",
      zh: "搜尋語料、查看術語關係並比較翻譯技法；所有圖表共用同一組控制。敏感紀錄預設隱藏。",
    },
    search_label: { en: "Search English, Chinese, or ID", zh: "搜尋英文、中文或 ID" },
    search_placeholder: { en: "Try insomnia, 失眠, or 720895", zh: "試搜尋 insomnia、失眠 或 720895" },
    clear_all: { en: "Clear all", zh: "清除全部" },
    filter_equivalence: { en: "Equivalence pattern", zh: "對等變體模式" },
    equivalence_definition: {
      en: "Equivalence pattern means the number of listed variants on each side. It does not refer to Nida's dynamic or formal equivalence.",
      zh: "對等變體模式指中英文兩端列出的譯名數目，並不指 Nida 的 dynamic equivalence 或 formal equivalence。",
    },
    filter_mode: { en: "Translation technique", zh: "翻譯技法" },
    filter_checked: { en: "Manual check", zh: "人工核查" },
    filter_mania: { en: "Term family", zh: "術語家族" },
    filter_sensitive: { en: "Sensitive content", zh: "敏感內容" },
    sensitive_hide: { en: "Hide", zh: "隱藏" },
    sensitive_show: { en: "Show", zh: "顯示" },
    filter_all: { en: "All", zh: "全部" },
    records_visible: { en: "records visible", zh: "筆可見紀錄" },

    chord_kicker: { en: "RELATIONAL · CHORD DIAGRAM", zh: "關係型 · 弦圖" },
    chord_title: { en: "Technique Chord", zh: "翻譯技法弦圖" },
    chord_question: {
      en: "How do translation techniques relate to Chinese equivalence patterns?",
      zh: "翻譯技法與中文對等變體模式之間有何關係？",
    },
    minimum_link: { en: "Minimum link", zh: "最低連結數" },
    chord_caption: {
      en: "Ribbon width represents record count. Hover for count and share; click to filter every view.",
      zh: "色帶寬度代表紀錄數；懸停可看數量與比例，點擊即同步篩選所有視圖。",
    },
    rings_kicker: { en: "HIERARCHICAL · SUNBURST", zh: "層級型 · 旭日圖" },
    rings_title: { en: "Pattern Rings", zh: "對等模式環圖" },
    rings_question: {
      en: "How does each technique divide into equivalence patterns, with term families as an optional third layer?",
      zh: "每種翻譯技法如何再分成對等變體模式，並可選擇展開術語家族？",
    },
    ring_depth: { en: "Ring depth", zh: "顯示層級" },
    ring_depth_two: { en: "Technique + pattern", zh: "翻譯技法 + 對等模式" },
    ring_depth_three: { en: "Add term family", zh: "加入術語家族" },
    rings_caption: {
      en: "Inner ring: technique. Outer ring: equivalence pattern. Term family is an optional third layer. Click a segment to drill down; click it again to return.",
      zh: "內環為翻譯技法，外環為對等變體模式；術語家族可作第三層。點擊環段可逐層展開，再點一次即可返回。",
    },
    heatmap_kicker: { en: "DISTRIBUTIONAL · HEATMAP", zh: "分布型 · 熱圖" },
    heatmap_title: { en: "Technique × Equivalence Pattern Heatmap", zh: "翻譯技法 × 對等變體模式熱圖" },
    heatmap_question: {
      en: "How does the distribution of equivalence patterns vary across translation techniques?",
      zh: "不同翻譯技法中的對等變體模式分布有何差異？",
    },
    heatmap_mode: { en: "Display", zh: "顯示方式" },
    heatmap_count: { en: "Record counts", zh: "紀錄數量" },
    heatmap_row_percentage: { en: "Row percentage", zh: "列百分比" },
    heatmap_column_percentage: { en: "Column percentage", zh: "欄百分比" },
    fewer_records: { en: "Fewer", zh: "較少" },
    more_records: { en: "More", zh: "較多" },
    zero_records: { en: "Zero records", zh: "零筆紀錄" },
    heatmap_caption: {
      en: "Switch between record counts, row percentages, and column percentages. Hover for all three measures; click a cell to filter every view.",
      zh: "可切換紀錄數量、列百分比或欄百分比；懸停可同時查看三種數值，點擊格子即同步篩選所有視圖。",
    },
    sankey_title: { en: "From equivalence to technique", zh: "由對等模式到翻譯技法" },
    sankey_question: {
      en: "How do translation techniques distribute across equivalence patterns?",
      zh: "翻譯技法如何分布於不同對等變體模式？",
    },
    min_flow: { en: "Minimum flow", zh: "最低流量" },
    sankey_caption: {
      en: "Click an equivalence-pattern category or translation technique to filter the corpus.",
      zh: "點擊對等變體模式或翻譯技法可篩選語料。",
    },

    scatter_kicker: { en: "DISTRIBUTIONAL", zh: "分布圖" },
    scatter_title: { en: "Where equivalence multiplies", zh: "對等關係何時倍增" },
    scatter_question: {
      en: "How many English and Chinese variants appear in each record?",
      zh: "每筆紀錄分別有多少個英文及中文變體？",
    },
    show_ids: { en: "Show IDs", zh: "顯示 ID" },
    scatter_caption: {
      en: "Select a point to isolate that record. Points jitter around their true grid position.",
      zh: "點擊資料點可隔離該紀錄。點會在真實格點周圍輕微偏移。",
    },

    cloud_kicker: { en: "LEXICAL", zh: "詞彙圖" },
    cloud_title: { en: "Chinese term endings", zh: "中文術語詞尾" },
    cloud_question: {
      en: "Which conceptual endings recur in the visible records?",
      zh: "可見紀錄中反覆出現哪些概念詞尾？",
    },
    max_terms: { en: "Maximum terms", zh: "最多詞項" },
    cloud_caption: {
      en: "Click a term ending to search for it across the corpus.",
      zh: "點擊詞尾可在全份語料搜尋。",
    },

    insight_kicker: { en: "READING THE DATA", zh: "閱讀數據" },
    insight_title: { en: "Technique across the corpus", zh: "全語料翻譯技法" },
    insight_body_1: {
      en: "Direct translation dominates, but modulation rises when the Chinese side carries more than one equivalent.",
      zh: "直接翻譯佔多數，但當中譯端出現多個譯名時，語義調整比例隨之上升。",
    },
    insight_note: {
      en: "Counts update with the filters. Fifty records are manually checked; unchecked records remain AI-assisted drafts.",
      zh: "數目會隨篩選更新。已有 50 筆完成人工核查；未核查紀錄仍屬 AI 輔助草稿。",
    },
    direct_profile_note: { en: "70.9% of visible", zh: "佔可見紀錄 70.9%" },
    modulation_profile_note: { en: "28.7% of visible", zh: "佔可見紀錄 28.7%" },
    of_visible: { en: "of visible", zh: "佔可見紀錄" },
    review_profile_note: { en: "Alignment or category uncertainty", zh: "對齊或分類仍有疑問" },
    mania_feature_kicker: { en: "FOCUSED TERM FAMILY", zh: "術語家族焦點" },
    mania_feature_title: { en: "-mania in Chinese", zh: "-mania 的中文呈現" },
    mania_feature_body: {
      en: "One English suffix opens several Chinese framings: habit, compulsion, manic state, or another clinical category.",
      zh: "同一個英文詞尾可展開成不同中文框架：習慣、衝動、躁狂狀態，或其他臨床分類。",
    },
    mania_records_visible: { en: "records visible", zh: "筆可見紀錄" },
    mania_feature_note: {
      en: "This is a term-family case study, not a fifth translation-technique category.",
      zh: "這是術語家族案例，不是第五個翻譯技法類別。",
    },
    mania_view_action: { en: "View -mania records", zh: "查看 -mania 紀錄" },
    mania_clear_action: { en: "Clear -mania filter", zh: "清除 -mania 篩選" },
    challenge_kicker: { en: "CODEBOOK PRACTICE", zh: "分類手冊練習" },
    challenge_title: { en: "Translation Decision Challenge", zh: "翻譯判斷挑戰" },
    challenge_body: {
      en: "Decide the technique before the codebook reasoning is revealed. The practice pool contains only manually checked, non-sensitive records.",
      zh: "先判斷翻譯技法，再查看分類手冊的解釋。練習只使用已完成人工核查且非敏感的紀錄。",
    },
    challenge_next: { en: "Next case", zh: "下一題" },
    challenge_checked: { en: "Human checked", zh: "已人工核查" },
    challenge_prompt: {
      en: "Which translation technique best fits this record?",
      zh: "這筆紀錄最適合哪一個翻譯技法？",
    },
    challenge_english: { en: "English", zh: "英文" },
    challenge_chinese: { en: "Chinese", zh: "中文" },
    challenge_correct: { en: "Correct", zh: "正確" },
    challenge_incorrect: { en: "Not quite. The codebook label is {label}.", zh: "未完全正確。分類手冊標籤是「{label}」。" },
    challenge_not_sure: { en: "Not sure", zh: "不確定" },
    challenge_reason_transparent: {
      en: "The core meaning remains traceable, with no recorded shift in the central image or clinical framing.",
      zh: "核心意思仍可直接追溯，主要意象或臨床框架沒有記錄到轉移。",
    },
    challenge_reason_reformulated: {
      en: "At least one core element is reframed through a different image, perspective, or clinical category.",
      zh: "至少一個核心元素透過不同意象、視角或臨床分類重新表達。",
    },
    challenge_reason_review: {
      en: "The source and target do not support one reliable technique decision.",
      zh: "來源與譯名未足以支持一個可靠的翻譯技法判斷。",
    },
    challenge_open: { en: "Open this record in the corpus", zh: "在語料庫開啟此紀錄" },
    challenge_empty: {
      en: "No reviewed non-sensitive records are available for this challenge.",
      zh: "目前沒有已完成核查的非敏感紀錄可供挑戰。",
    },

    table_kicker: { en: "TABULAR · INTERACTIVE GRID", zh: "表格式 · 互動資料網格" },
    table_title: { en: "Corpus data grid", zh: "語料資料表" },
    table_question: {
      en: "Sort by technique, filter by equivalence pattern, or click an English or Chinese term to search for it.",
      zh: "可按翻譯技法排序、按對等變體模式篩選，或點擊英中術語直接搜尋。",
    },
    grid_sort_label: { en: "Sort by technique", zh: "按翻譯技法排序" },
    grid_sort_default: { en: "Default order", zh: "預設次序" },
    grid_sort_technique_asc: { en: "Technique A → Z", zh: "翻譯技法 A → Z" },
    grid_sort_technique_desc: { en: "Technique Z → A", zh: "翻譯技法 Z → A" },
    grid_equivalence_label: { en: "Filter by pattern", zh: "按對等變體模式篩選" },
    grid_control_note: {
      en: "These controls also update every visualization.",
      zh: "這些控制亦會同步更新所有視覺化圖表。",
    },
    rows_page: { en: "Rows per page", zh: "每頁行數" },
    export_csv: { en: "Export CSV", zh: "匯出 CSV" },
    export_scope: { en: "filtered rows will be exported", zh: "筆篩選後紀錄將被匯出" },
    th_id: { en: "ID", zh: "ID" },
    th_source: { en: "English term", zh: "英文術語" },
    th_target: { en: "Chinese term", zh: "中文術語" },
    th_pattern: { en: "Equivalence pattern", zh: "對等變體模式" },
    th_mode: { en: "Technique", zh: "翻譯技法" },
    th_family: { en: "Family", zh: "術語家族" },
    th_sensitive: { en: "Sensitive", zh: "敏感內容" },
    th_checked: { en: "Checked", zh: "已核查" },
    empty_title: { en: "No records match this view", zh: "此檢視沒有符合紀錄" },
    empty_body: { en: "Clear one or more filters to bring the corpus back.", zh: "清除部分篩選條件以顯示語料。" },

    footer_note: {
      en: "A Translation Technology in the Age of AI final project.",
      zh: "《人工智能時代的翻譯科技》期末專題。",
    },
    created_by: { en: "Created by", zh: "作者" },
    created_by_name: { en: "Wong Hoi Yiu", zh: "黃愷瑤" },
    footer_source: {
      en: "Source: National Academy for Educational Research, 樂詞網, 精神病理學.",
      zh: "來源：國家教育研究院樂詞網，「精神病理學」分類。",
    },

    category_single: { en: "Single equivalent", zh: "單一對應" },
    category_target: { en: "Target variation", zh: "目標語變異" },
    category_source: { en: "Source variation", zh: "來源語變異" },
    category_both: { en: "Bidirectional variation", zh: "雙向變異" },
    mode_transparent: { en: "Direct translation", zh: "直接翻譯" },
    mode_reformulated: { en: "Modulation", zh: "語義調整" },
    mode_review: { en: "Review flag", zh: "待覆核" },
    checked_yes: { en: "Yes", zh: "是" },
    checked_no: { en: "No", zh: "否" },
    mania_pi: { en: "癖 only", zh: "只譯作「癖」" },
    mania_kuang: { en: "狂 only", zh: "只譯作「狂」" },
    mania_mixed: { en: "癖 + 狂", zh: "「癖」及「狂」" },
    mania_reframed: { en: "Reframed", zh: "重新分類" },
    mania_none: { en: "—", zh: "—" },
    family_mania: { en: "-mania", zh: "-mania" },
    family_phobia: { en: "-phobia", zh: "-phobia" },
    family_psychosis: { en: "-psychosis", zh: "-psychosis" },
    family_other: { en: "Other", zh: "其他" },

    page_title_home: {
      en: "Psychopathology in Translation: Terms in Relation | English–Chinese Terminology",
      zh: "精神病理學翻譯：術語之間的關係 | 英中術語",
    },
    page_title_report: {
      en: "Learning Report | Psychopathology in Translation: Terms in Relation",
      zh: "學習報告 | 精神病理學翻譯：術語之間的關係",
    },
    page_title_codebook: {
      en: "Codebook | Psychopathology in Translation: Terms in Relation",
      zh: "分類手冊 | 精神病理學翻譯：術語之間的關係",
    },
    page_title_ai: {
      en: "AI Use Declaration | Psychopathology in Translation: Terms in Relation",
      zh: "AI 使用聲明 | 精神病理學翻譯：術語之間的關係",
    },
  };

  const params = new URLSearchParams(window.location.search);
  const stored = window.sessionStorage.getItem("atlas-language");
  const requestedLanguage = params.get("lang");
  let language = requestedLanguage === "zh"
    ? "zh-Hant"
    : requestedLanguage === "en"
      ? "en"
      : stored === "zh-Hant" ? "zh-Hant" : "en";

  function t(key) {
    return translations[key]?.[language === "zh-Hant" ? "zh" : "en"] ?? key;
  }

  function applyLanguage(next, updateUrl = false) {
    language = next === "zh-Hant" ? "zh-Hant" : "en";
    document.documentElement.lang = language;
    window.sessionStorage.setItem("atlas-language", language);

    document.querySelectorAll("[data-i18n]").forEach((element) => {
      const value = t(element.dataset.i18n);
      if (value !== element.dataset.i18n) element.textContent = value;
    });

    document.querySelectorAll("[data-i18n-placeholder]").forEach((element) => {
      element.placeholder = t(element.dataset.i18nPlaceholder);
    });

    const titleKey = document.body.dataset.pageTitle;
    if (titleKey) document.title = t(titleKey);

    const toggle = document.getElementById("language-toggle");
    if (toggle) {
      toggle.setAttribute(
        "aria-label",
        language === "en" ? "Switch to Traditional Chinese" : "切換至英文",
      );
    }

    if (updateUrl) {
      const nextParams = new URLSearchParams(window.location.search);
      if (language === "zh-Hant") nextParams.set("lang", "zh");
      else nextParams.delete("lang");
      const query = nextParams.toString();
      window.history.replaceState({}, "", `${window.location.pathname}${query ? `?${query}` : ""}${window.location.hash}`);
    }

    window.dispatchEvent(new CustomEvent("languagechange", { detail: { language } }));
  }

  const toggle = document.getElementById("language-toggle");
  if (toggle) {
    toggle.addEventListener("click", () => {
      applyLanguage(language === "en" ? "zh-Hant" : "en", true);
    });
  }

  const searchInput = document.getElementById("search-input");
  if (searchInput) searchInput.placeholder = t("search_placeholder");
  applyLanguage(language);

  window.i18n = { t, applyLanguage, get language() { return language; } };
})();
