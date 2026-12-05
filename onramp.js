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
    const checkDetails = make("details", null, "recipe-check");
    const verification = make("p"); checkDetails.append(make("summary", t.checks), verification);
    const status = make("p", "", "copy-status"); status.setAttribute("role", "status"); status.setAttribute("aria-live", "polite");
    demo.append(toolbar, codeBox, outputLabel, output, runDetails, checkDetails, status);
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
    return { root, lang, t, sourceButtons, taskButtons, badge, title, mod, familiar, summary, fits, boundary, docs, evidence, share, filename, code, outputLabel, output, runNote, prereq, noInstall, commands, verification, status, download, blobURL: null };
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
  function update(patch) {
    state = { ...state, ...patch };
    const url = new URL(location.href);
    url.searchParams.set("recipe", state.recipe); url.searchParams.set("from", state.from);
    try { history.replaceState(null, "", url.href); } catch (_) { /* Optional for file previews. */ }
    render(); window.dispatchEvent(new Event("discovery:recipe"));
  }
  window.addEventListener("popstate", () => { state = readState(); render(); });
  render();
})();

