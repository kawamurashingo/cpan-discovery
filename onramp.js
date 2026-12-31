"use strict";

if (typeof document !== "undefined") (() => {
  const recipes = DISCOVERY_RECIPES;
  const roots = [...document.querySelectorAll("[data-onramp]")];
  const languages = ["task", "python", "ruby"];
  const readState = () => {
    const p = new URL(location.href).searchParams;
    return {
      recipe: recipes.some(r => r.id === p.get("recipe")) ? p.get("recipe") : "csv",
      from: languages.includes(p.get("from")) ? p.get("from") : "task"
    };
  };
  let state = readState();
  const evidenceRecipes = new Map(), evidenceHashes = new Map();
  let evidenceLoaded = false;
  const labels = {
    en: {
      starting: "Start with what you know", task: "A task", python: "Python", ruby: "Ruby",
      choose: "What would you like to do?", fits: "Where it helps", module: "Perl module",
      install: "Install locally & run", noInstall: "No additional CPAN install for this example",
      prerequisites: "Commands are for a POSIX shell with Perl and cpanm installed. Save the script first; dependencies go in ./local.",
      corePrerequisites: "Run this script in a terminal with Perl installed. No cpanm setup is needed for this example.",
      setup: "Set up Perl", cpanm: "Set up cpanm", docs: "Module documentation",
      evidence: "Explore", copy: "Copy code", copyCommands: "Copy commands", download: "Download .pl",
      copied: "Copied", copyFail: "Clipboard unavailable. The code is selected; copy it with your keyboard.",
      share: "Link to this recipe", checks: "Example check & scope",
      ciLoading: "Loading recorded CI observations…", ciUnavailable: "CI observations are unavailable in this view; local example notes remain below.",
      ciChecked: "Recent CI examples", ciHistorical: "Historical CI examples", ciUnverified: "No matching recent CI check", ciMixed: "Mixed or unconfirmed CI observations",
      ciSource: "Original CI run", ciReport: "Preserved report", ciPerl: "Perl", ciOS: "OS / architecture", ciOutcome: "Observation", ciPassed: "Passed this example", ciOld: "Historical observation", ciMismatch: "Different code, protocol or runtime", ciUnknown: "Suite outcome not confirmed",
      ciScope: "These are the recorded patch versions and small example checks. HTTP used local 200/503 fixtures; this does not establish full module support or public HTTPS.",
      familiarity: "Familiar tool", correspondence: "Starting points for the same task. APIs and features differ."
    },
    ja: {
      starting: "知っていることから探す", task: "やりたい作業", python: "Python", ruby: "Ruby",
      choose: "何をしたいですか？", fits: "こんな場面で便利", module: "使うPerlモジュール",
      install: "手元に入れて実行する", noInstall: "この例は追加のCPANインストール不要",
      prerequisites: "Perlとcpanmを導入済みのPOSIXシェル用コマンドです。先にスクリプトを保存してください。依存モジュールは./localに入ります。",
      corePrerequisites: "Perlを導入済みのターミナルで実行できます。この例にcpanmの準備は不要です。",
      setup: "Perlの導入", cpanm: "cpanmの導入", docs: "モジュールの文書",
      evidence: "候補を詳しく見る：", copy: "コードをコピー", copyCommands: "コマンドをコピー", download: ".plを保存",
      copied: "コピーしました", copyFail: "クリップボードを使えません。選択されたコードをキーボードでコピーしてください。",
      share: "このレシピのリンク", checks: "実行確認とその範囲",
      ciLoading: "CIの実行記録を読み込み中…", ciUnavailable: "この表示ではCI記録を取得できません。従来のローカル確認範囲は下に記載しています。",
      ciChecked: "最近のCI実行記録", ciHistorical: "過去のCI実行記録", ciUnverified: "現在の例に一致する最近のCI記録なし", ciMixed: "結果が混在・未確認のCI記録あり",
      ciSource: "元のCI実行", ciReport: "保存した報告", ciPerl: "Perl", ciOS: "OS・構成", ciOutcome: "確認結果", ciPassed: "この例の成功を確認", ciOld: "過去の確認結果", ciMismatch: "コード・試験範囲・実行時の版が不一致", ciUnknown: "一連の検証結果は未確認",
      ciScope: "記録されたパッチ版での小さな実用例の確認です。HTTPはローカル200/503応答が対象で、モジュール全体の対応や外部HTTPSを保証しません。",
      familiarity: "使い慣れたツール", correspondence: "同じ作業を始めるための候補です。APIや機能は異なります。"
    }
  };
  const make = (tag, value, className) => {
    const el = document.createElement(tag);
    if (value != null) el.textContent = value;
    if (className) el.className = className;
    return el;
  };
  const external = (value, href) => {
    const a = make("a", value); a.href = href;
    a.target = "_blank"; a.rel = "noopener noreferrer";
    return a;
  };
  const panels = roots.map(root => {
    const lang = root.dataset.onramp, t = labels[lang];
    const source = make("fieldset", null, "origin-picker");
    source.append(make("legend", t.starting));
    const sourceButtons = languages.map(from => {
      const b = make("button", t[from]); b.type = "button";
      b.addEventListener("click", () => update({ from })); source.append(b); return b;
    });
    const tasks = make("fieldset", null, "recipe-picker");
    tasks.append(make("legend", t.choose));
    const taskButtons = recipes.map(recipe => {
      const b = make("button"); b.type = "button";
      b.addEventListener("click", () => update({ recipe: recipe.id })); tasks.append(b); return b;
    });
    const body = make("div", null, "recipe-body");
    const intro = make("div", null, "recipe-intro");
    const badge = make("p", null, "recipe-benefit");
    const title = make("h3"); title.id = "recipe-title-" + lang;
    const modLabel = make("p", t.module, "recipe-label"), mod = make("p", null, "recipe-module");
    const familiar = make("p", null, "familiar-tool");
    const summary = make("p"), fitsTitle = make("h4", t.fits), fits = make("p");
    const boundary = make("p", null, "recipe-boundary"), links = make("div", null, "recipe-links");
    const docs = external(t.docs, "#"), evidence = make("a"), share = make("a", t.share);
    links.append(docs, evidence, share);
    intro.append(badge, title, modLabel, mod, familiar, summary, fitsTitle, fits, boundary, links);
    const demo = make("div", null, "recipe-demo");
    const toolbar = make("div", null, "code-toolbar");
    const filename = make("span"), copy = make("button", t.copy), download = make("a", t.download);
    copy.type = "button"; toolbar.append(filename, copy, download);
    const codeBox = make("pre", null, "recipe-code"), code = make("code"); codeBox.append(code);
    const outputLabel = make("p", null, "recipe-label"), output = make("pre", null, "recipe-output");
    const runDetails = make("details", null, "run-details");
    runDetails.append(make("summary", t.install));
    const runNote = make("p"), prereq = make("p", t.prerequisites, "muted");
    const setupLinks = make("p", null, "setup-links");
    setupLinks.append(external(t.setup, "https://www.perl.org/get.html"), " · ", external(t.cpanm, "https://metacpan.org/pod/App::cpanminus#INSTALLATION"));
    const noInstall = make("p", t.noInstall, "no-install");
    const commandsBox = make("pre"), commands = make("code"); commandsBox.append(commands);
    const copyCommands = make("button", t.copyCommands); copyCommands.type = "button";
    runDetails.append(runNote, prereq, setupLinks, noInstall, commandsBox, copyCommands);
    const ciSummary = make("p", t.ciLoading, "ci-summary");
    const ciRecords = make("div", null, "ci-records");
    const checkDetails = make("details", null, "recipe-check");
    const verification = make("p"); checkDetails.append(make("summary", t.checks), verification, ciRecords);
    const status = make("p", "", "copy-status"); status.setAttribute("role", "status"); status.setAttribute("aria-live", "polite");
    demo.append(toolbar, codeBox, outputLabel, output, runDetails, ciSummary, checkDetails, status);
    body.append(intro, demo); body.setAttribute("aria-labelledby", title.id);
    root.append(source, tasks, body);
    async function copyText(value, element) {
      try {
        await navigator.clipboard.writeText(value);
        status.textContent = t.copied;
      } catch (_) {
        const selection = window.getSelection(), range = document.createRange();
        range.selectNodeContents(element); selection.removeAllRanges(); selection.addRange(range);
        status.textContent = t.copyFail;
      }
    }
    copy.addEventListener("click", () => copyText(recipes.find(r => r.id === state.recipe).code, code));
    copyCommands.addEventListener("click", () => copyText(commands.textContent, commands));
    return { root, lang, t, sourceButtons, taskButtons, badge, title, mod, familiar, summary, fits, boundary, docs, evidence, share, filename, code, outputLabel, output, runNote, prereq, noInstall, commands, verification, ciSummary, ciRecords, status, download, blobURL: null };
  });
  function render() {
    const recipe = recipes.find(r => r.id === state.recipe);
    for (const p of panels) {
      const tr = recipe[p.lang];
      p.sourceButtons.forEach((button, i) => button.setAttribute("aria-pressed", String(languages[i] === state.from)));
      p.taskButtons.forEach((button, i) => {
        const r = recipes[i];
        button.replaceChildren(make("span", state.from === "task" ? r[p.lang].task : r.familiar[state.from].label), make("small", state.from === "task" ? r.module : r[p.lang].task));
        button.setAttribute("aria-pressed", String(r.id === state.recipe));
      });
      p.badge.textContent = tr.benefit; p.title.textContent = tr.title;
      p.mod.textContent = recipe.module;
      p.familiar.replaceChildren();
      p.familiar.hidden = state.from === "task";
      if (state.from !== "task") p.familiar.append(p.t.familiarity + ": ", external(recipe.familiar[state.from].label, recipe.familiar[state.from].url), ". ", p.t.correspondence);
      p.summary.textContent = tr.summary; p.fits.textContent = tr.fit; p.boundary.textContent = tr.boundary;
      p.docs.href = recipe.docs; p.evidence.textContent = p.t.evidence + " " + recipe.candidate;
      const evidence = new URL(location.href);
      for (const key of Object.keys(DiscoverySearch.defaults)) evidence.searchParams.delete(key);
      evidence.searchParams.set("q", recipe.candidate); evidence.searchParams.set("lang", p.lang);
      evidence.searchParams.set("recipe", recipe.id); evidence.searchParams.set("from", state.from);
      evidence.hash = "find-" + p.lang; p.evidence.href = evidence.href;
      p.filename.textContent = recipe.filename; p.code.textContent = recipe.code;
      p.outputLabel.textContent = tr.outputLabel; p.output.textContent = recipe.output;
      p.runNote.textContent = tr.runNote; p.prereq.textContent = recipe.install ? p.t.prerequisites : p.t.corePrerequisites; p.noInstall.hidden = Boolean(recipe.install);
      p.commands.textContent = [recipe.install, recipe.run].filter(Boolean).join("\n");
      p.verification.textContent = tr.verification; p.status.textContent = "";
      renderCI(p, recipe);
      if (p.blobURL) URL.revokeObjectURL(p.blobURL);
      if (location.protocol === "file:") {
        p.blobURL = URL.createObjectURL(new Blob([recipe.code], { type: "text/plain;charset=utf-8" }));
        p.download.href = p.blobURL;
      } else {
        p.blobURL = null;
        p.download.href = new URL("downloads/" + recipe.filename, location.href).href;
      }
      p.download.download = recipe.filename;
      const share = new URL(location.href);
      for (const key of Object.keys(DiscoverySearch.defaults)) share.searchParams.delete(key);
      share.searchParams.set("lang", p.lang);
      share.searchParams.set("recipe", state.recipe); share.searchParams.set("from", state.from);
      share.hash = "start-" + p.lang; p.share.href = share.href;
    }
  }
  function renderCI(panel, recipe) {
    const t = panel.t;
    panel.ciRecords.replaceChildren();
    if (!evidenceLoaded) { panel.ciSummary.textContent = t.ciLoading; return; }
    const published = evidenceRecipes.get(recipe.id), hash = evidenceHashes.get(recipe.id);
    if (!published || !hash) { panel.ciSummary.textContent = t.ciUnavailable; return; }
    const result = DiscoveryEvidence.assess(published, DISCOVERY_EXECUTIONS, hash);
    const label = { "checked-example": t.ciChecked, "historical-only": t.ciHistorical, "mixed": t.ciMixed, "not-confirmed": t.ciMixed, "unverified": t.ciUnverified }[result.status];
    const environments = result.observedEnvironments.map(row => row.os + " / Perl " + row.perl.replace(/^v/, ""));
    panel.ciSummary.textContent = label + (environments.length ? ": " + [...new Set(environments)].join(", ") : "");
    panel.ciSummary.dataset.verdict = result.status;
    panel.ciRecords.append(make("p", t.ciScope));
    if (!result.observations.length) return;
    const table = make("table"), head = make("tr");
    for (const value of [t.ciPerl, t.ciOS, t.ciOutcome, t.ciSource]) head.append(make("th", value));
    const thead = make("thead"); thead.append(head); table.append(thead);
    const body = make("tbody");
    for (const observation of result.observations) {
      const row = make("tr");
      const verdict = !observation.matchesCurrentRecipe ? t.ciMismatch : observation.freshness === "future" ? t.ciUnknown : observation.freshness === "historical" ? t.ciOld : observation.outcome === "passed" ? t.ciPassed : t.ciUnknown;
      row.append(make("td", observation.environment.perl.replace(/^v/, "")), make("td", observation.environment.os + " / " + observation.environment.architecture), make("td", verdict));
      const links = make("td");
      links.append(external(observation.checkedAt.slice(0, 10) + " UTC", observation.source), " · ", external(t.ciReport, new URL(observation.report, location.href).href));
      row.append(links); body.append(row);
    }
    table.append(body); panel.ciRecords.append(table);
  }
  async function loadEvidence() {
    try {
      if (!window.crypto?.subtle || DiscoveryEvidence.validate(DISCOVERY_EXECUTIONS).length) throw new Error("Evidence unavailable");
      let registry;
      for (const url of ["https://raw.githubusercontent.com/kawamurashingo/cpan-discovery/registry/api/v1/registry.json", new URL("api/v1/registry.json", location.href)]) {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 6000);
        try {
          const response = await fetch(url, { cache: "no-cache", signal: controller.signal, referrerPolicy: "no-referrer" });
          if (!response.ok) continue;
          const data = await response.json();
          if (data.schemaVersion !== "1.0.0" || data.kind !== "cpan-discovery-registry" || !Array.isArray(data.recipes)) continue;
          registry = data;
          break;
        } catch (_) { /* Try the embedded site's snapshot if GitHub is unavailable. */ }
        finally { clearTimeout(timer); }
      }
      if (!registry) throw new Error("Registry unavailable");
      for (const recipe of recipes) {
        const published = registry.recipes.find(row => row.id === recipe.id);
        if (!published || published.code !== recipe.code || published.install !== recipe.install || published.run !== recipe.run || published.module !== recipe.module) continue;
        const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(recipe.code));
        const hash = [...new Uint8Array(bytes)].map(value => value.toString(16).padStart(2, "0")).join("");
        evidenceRecipes.set(recipe.id, published); evidenceHashes.set(recipe.id, hash);
      }
    } catch (_) { /* An unavailable record stays unknown, including offline previews. */ }
    evidenceLoaded = true; render();
  }
  function update(patch) {
    state = { ...state, ...patch };
    const url = new URL(location.href);
    url.searchParams.set("recipe", state.recipe); url.searchParams.set("from", state.from);
    try { history.replaceState(null, "", url.href); } catch (_) { /* Optional for file previews. */ }
    render(); window.dispatchEvent(new Event("discovery:recipe"));
  }
  window.addEventListener("popstate", () => { state = readState(); render(); });
  render();
  loadEvidence();
})();

