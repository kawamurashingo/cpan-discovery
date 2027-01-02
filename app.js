"use strict";

const DiscoverySearch = (() => {
  const defaults = Object.freeze({ q: "", purpose: "all", perl: "", perlMode: "minimum", security: "all", maintenance: "all", adoption: "all", runtimeDeps: "all", match: "all", sort: "relevance", lang: "en" });
  const choices = {
    purpose: ["all", "debugging", "csv", "http", "json", "filesystem", "database", "errors", "dates", "data", "cli", "objects", "testing", "random", "build"], perlMode: ["minimum", "tested"],
    security: ["all", "no-listed", "affected", "history", "unknown", "stale"],
    maintenance: ["all", "release-year", "commit-year", "release-older", "archived", "unknown"],
    adoption: ["all", "dependents-100", "dependents-200", "core", "case-study", "unknown"],
    runtimeDeps: ["all", "zero-5.8.8", "more-5.8.8", "unknown-5.8.8", "zero-5.40.1", "more-5.40.1", "unknown-5.40.1"],
    match: ["all", "any"], sort: ["relevance", "name", "release", "dependents"], lang: ["en", "ja"]
  };
  // Keep the original purpose URLs and catalogue/API categories intact.
  const topics = {
    assertions: {parent:"testing", ja:"基本のテスト", en:"Basic assertions", ids:["Test::More"]},
    randombytes: {parent:"random", ja:"バイト列", en:"Bytes", ids:["Crypt::URandom", "Crypt::SysRandom", "Sys::GetRandom"]},
    identifiers: {parent:"random", ja:"UUID・トークン", en:"UUIDs & tokens", ids:["UUID::URandom", "Crypt::URandom::Token"]},
    config: {parent:"data", ja:"設定ファイル", en:"Configuration", ids:["Config::Tiny","YAML::Tiny","YAML::PP"]},
    text: {parent:"data", ja:"文字列・差分", en:"Text & diffs", ids:["Text::Trim","String::Util","Text::Diff"]},
    encoding: {parent:"data", ja:"文字コード・変換", en:"Encoding & Unicode", ids:["Encode","Unicode::Normalize","Text::Unidecode","MIME::Base64"]},
    tables: {parent:"data", ja:"集計・表計算", en:"Lists & spreadsheets", ids:["List::Util","Spreadsheet::Read"]},
    files: {parent:"filesystem", ja:"読み書き・パス", en:"File I/O & paths", ids:["Path::Tiny","File::Slurper","File::Spec","IO::File"]},
    directories: {parent:"filesystem", ja:"階層・一時ファイル", en:"Directories & temp files", ids:["File::Path","File::Temp","File::Copy::Recursive"]},
    locations: {parent:"filesystem", ja:"ホーム・付属データ", en:"Home & shared data", ids:["File::HomeDir","File::ShareDir"]},
    archives: {parent:"filesystem", ja:"アーカイブ", en:"Archives", ids:["Archive::Tar"]},
    options: {parent:"cli", ja:"引数・PATH", en:"Options & lookup", ids:["Getopt::Long","File::Which"]},
    terminal: {parent:"cli", ja:"端末操作", en:"Terminal", ids:["Term::ReadKey"]},
    processes: {parent:"cli", ja:"実行・出力", en:"Execution & output", ids:["Capture::Tiny","IPC::System::Simple"]},
    loading: {parent:"objects", ja:"モジュール読込", en:"Module loading", ids:["Module::Runtime","Module::Load"]},
    roles: {parent:"objects", ja:"ロール", en:"Roles", ids:["Role::Tiny"]},
    structures: {parent:"testing", ja:"構造・文字列", en:"Structures & text", ids:["Test::Deep","Test::Differences"]},
    exceptions: {parent:"testing", ja:"例外・警告", en:"Exceptions & warnings", ids:["Test::Fatal","Test::Warnings","Test::Exception"]}
  };
  choices.purpose.push(...Object.keys(topics));
  const fold = value => String(value || "").normalize("NFKC").toLowerCase();
  const compact = value => fold(value).replace(/[^\p{L}\p{N}]+/gu, "");
  const words = query => fold(query).trim().split(/[\s,、]+/u).map(compact).filter(Boolean);

  function perlParts(value) {
    const raw = fold(value).trim().replace(/^v/, "");
    if (!/^5\.\d{1,3}(?:\.\d{1,3})?$/.test(raw)) return null;
    const parts = raw.split(".").map(Number);
    return [parts[0], parts[1], parts[2] || 0];
  }
  function comparePerl(left, right) {
    const a = perlParts(left), b = perlParts(right);
    if (!a || !b) return null;
    for (let i = 0; i < 3; i++) if (a[i] !== b[i]) return a[i] > b[i] ? 1 : -1;
    return 0;
  }
  function ageDays(date, now) {
    const parsed = date && Date.parse(date);
    return Number.isFinite(parsed) ? (now - parsed) / 86400000 : null;
  }
  function securityStatus(entry, catalog, now = Date.now()) {
    const s = entry.security;
    const age = ageDays(s?.checkedAt || catalog.checkedAt, now);
    const database = s?.database || catalog.securityDatabase;
    const databaseAge = ageDays(database?.updatedAt, now);
    if (!s || !s.source || !/^[a-f0-9]{40}$/.test(database?.commit || '') || !Number.isFinite(catalog.securityMaxAgeDays) || catalog.securityMaxAgeDays <= 0 || s.version !== entry.version || !Array.isArray(s.affected) || !Array.isArray(s.known) || age === null || age < 0 || databaseAge === null || databaseAge < 0) return "unknown";
    // Existing positive findings remain findings even if the review becomes old.
    if (s.affected.length) return "affected";
    if (s.status !== "reviewed" || s.refreshStatus === "unavailable") return "unknown";
    if (Math.max(age, databaseAge) > catalog.securityMaxAgeDays) return "stale";
    return "no-listed";
  }
  function factStatus(entry, kind, now = Date.now()) {
    const source = entry.provenance?.[kind];
    if (!source || source.status !== "observed") return "unknown";
    const age = ageDays(source.retrievedAt, now);
    if (age === null || age < 0) return "unknown";
    return age > (kind === "tests" ? 90 : 30) ? "historical" : "observed";
  }
  function cleanState(input = {}) {
    const state = { ...defaults };
    state.q = String(input.q || "").slice(0, 300);
    state.perl = String(input.perl || "").slice(0, 20).trim();
    for (const [key, values] of Object.entries(choices)) if (values.includes(input[key])) state[key] = input[key];
    return state;
  }
  function fromURL(url, fallbackLanguage = "en") {
    const params = new URL(url, "https://example.invalid/").searchParams;
    const input = Object.fromEntries(params);
    if (!choices.lang.includes(input.lang)) input.lang = fallbackLanguage;
    return cleanState(input);
  }
  function toURL(base, input) {
    const url = new URL(base, "https://example.invalid/");
    const state = cleanState(input);
    for (const key of Object.keys(defaults)) {
      url.searchParams.delete(key);
      const value = typeof state[key] === "string" ? state[key].trim() : state[key];
      if (key === "lang" || value !== defaults[key]) url.searchParams.set(key, value);
    }
    return url.href;
  }
  const runtimeTargets = ["v5.8.8", "v5.40.1"];
  const runtimeRecords = typeof DISCOVERY_RUNTIME_PREREQS !== "undefined"
    ? DISCOVERY_RUNTIME_PREREQS : typeof module !== "undefined" && module.exports
      ? require("./runtime-prereqs-data.js") : [];
  function runtimePrerequisites(entry, records = runtimeRecords) {
    // Distribution and release must both match. Never apply old metadata
    // to a newer catalogue version, or assume absence means zero.
    return runtimeTargets.map(target => {
      const matches = records.filter(r => r.distribution === entry.distribution
        && r.releaseVersion === entry.version && r.targetPerl === target);
      const r = matches.length === 1 ? matches[0] : null;
      const valid = r && r.status === "verified" && r.coreSnapshotKnown === true
        && /^https:\/\/www\.cpan\.org\/authors\/id\//.test(r.source || "")
        && /^[a-f0-9]{64}$/.test(r.sourceSha256 || "") && Number.isFinite(Date.parse(r.checkedAt))
        && Number.isInteger(r.declaredModuleCount) && r.declaredModuleCount >= 0
        && Number.isInteger(r.nonBundledOrInsufficientModuleCount)
        && r.nonBundledOrInsufficientModuleCount >= 0
        && r.nonBundledOrInsufficientModuleCount <= r.declaredModuleCount;
      return valid ? r : { targetPerl: target, status: "unknown", declaredModuleCount: null,
        nonBundledOrInsufficientModuleCount: null };
    });
  }
  function runtimeMatches(entry, value) {
    if (!value || value === "all") return true;
    const [wanted, target] = value.split("-");
    const r = runtimePrerequisites(entry).find(x => x.targetPerl === "v"+target);
    const status = r?.status !== "verified" ? "unknown"
      : r.nonBundledOrInsufficientModuleCount === 0 ? "zero" : "more";
    return wanted === status;
  }
  function matchesFacets(entry, state, catalog, now) {
    const topic = topics[state.purpose];
    if (topic && !topic.ids.includes(entry.id)) return false;
    if (state.purpose !== "all" && entry.purpose !== (topic?.parent || state.purpose)) return false;
    const target = state.perl && perlParts(state.perl);
    if (state.perl && !target) return false;
    if (state.perlMode === "tested") {
      if (factStatus(entry, "tests", now) !== "observed") return false;
      if (!entry.perl?.tested?.some(test => {
        const version = perlParts(test.version);
        const exact = fold(state.perl).replace(/^v/i, "").split(".").length === 3;
        return test.source && test.grade === "pass" && test.distributionVersion === entry.version && version && (!target || (version[0] === target[0] && version[1] === target[1] && (!exact || version[2] === target[2])));
      })) return false;
    } else if (target) {
      const comparison = entry.perl?.source ? comparePerl(state.perl, entry.perl.minimum) : null;
      if (comparison === null || comparison < 0) return false;
    }
    const security = securityStatus(entry, catalog, now);
    if (state.security === "history") {
      if (!entry.security?.known?.length) return false;
    } else if (state.security !== "all" && security !== state.security) return false;
    const releaseAge = entry.release?.source ? ageDays(entry.release.date, now) : null;
    const commitAge = entry.maintenance?.source ? ageDays(entry.maintenance.commitDate, now) : null;
    const repositoryKnown = typeof entry.maintenance?.archived === "boolean" && Boolean(entry.maintenance?.repository) && (!entry.provenance || factStatus(entry, "repository", now) === "observed");
    if (state.maintenance === "release-year" && !(releaseAge !== null && releaseAge >= 0 && releaseAge <= 365)) return false;
    if (state.maintenance === "commit-year" && !(repositoryKnown && commitAge !== null && commitAge >= 0 && commitAge <= 365)) return false;
    if (state.maintenance === "release-older" && !(releaseAge !== null && releaseAge > 730)) return false;
    if (state.maintenance === "archived" && (!repositoryKnown || entry.maintenance.archived !== true)) return false;
    if (state.maintenance === "unknown" && repositoryKnown && releaseAge !== null && commitAge !== null) return false;
    const adoption = entry.adoption || {};
    const hasCount = Boolean(adoption.source) && Number.isInteger(adoption.dependents) && adoption.dependents >= 0;
    if (state.adoption === "dependents-100" && !(hasCount && adoption.dependents >= 100)) return false;
    if (state.adoption === "dependents-200" && !(hasCount && adoption.dependents >= 200)) return false;
    if (state.adoption === "core" && !adoption.core?.source) return false;
    if (state.adoption === "case-study" && !adoption.caseStudies?.some(study => study.source)) return false;
    if (state.adoption === "unknown" && (hasCount || adoption.core?.source || adoption.caseStudies?.some(study => study.source))) return false;
    return runtimeMatches(entry, state.runtimeDeps);
  }
  function search(entries, input, catalog, now = Date.now()) {
    const state = cleanState(input), terms = words(state.q);
    const result = entries.map((entry, index) => {
      const name = compact(entry.id);
      const aliases = compact([entry.keywords, ...(entry.aliases || [])].join(" "));
      const haystack = compact([entry.id, entry.distribution, entry.keywords, ...(entry.aliases || []), entry.searchText || "", ...(entry.security?.known || []).flatMap(a => [a.id, a.cve])].join(" "));
      const hits = terms.map(term => haystack.includes(term));
      const textMatch = !terms.length || (state.match === "any" ? hits.some(Boolean) : hits.every(Boolean));
      const score = (compact(state.q) === name ? 1000 : 0) + ((entry.aliases || []).some(alias => compact(alias) === compact(state.q)) ? 500 : 0) + terms.reduce((sum, term) => sum + (name.includes(term) ? 100 : aliases.includes(term) ? 10 : haystack.includes(term) ? 1 : 0), 0);
      return { entry, index, score, matches: textMatch && matchesFacets(entry, state, catalog, now) };
    }).filter(row => row.matches);
    result.sort((a, b) => {
      if (state.sort === "name") return a.entry.id.localeCompare(b.entry.id, "en");
      if (state.sort === "release") return String(b.entry.release?.date || "").localeCompare(String(a.entry.release?.date || "")) || a.index - b.index;
      if (state.sort === "dependents") return (b.entry.adoption?.dependents ?? -1) - (a.entry.adoption?.dependents ?? -1) || a.index - b.index;
      return b.score - a.score || a.index - b.index;
    });
    return result.map(row => row.entry);
  }
  const legacyHeaderScope = "Legacy catalogue header values are retained for v1 compatibility; they do not date every entry. Use per-record provenance, checkedAt and security.database.";
  function catalogueCoverage(entries) {
    const kinds = ["release", "repository", "security", "tests"];
    const sourceChecks = Object.fromEntries(kinds.map(kind => [kind, {
      observed: 0, unavailable: 0, missingOrInvalid: 0,
      oldestObservedAt: null, newestObservedAt: null
    }]));
    const date = value => typeof value === "string" && Number.isFinite(Date.parse(value))
      ? new Date(value).toISOString() : null;
    const sha = (value, length) => typeof value === "string" && value.length === length && /^[a-f0-9]+$/.test(value);
    const groups = new Map();
    for (const entry of entries) {
      for (const kind of kinds) {
        const p = entry.provenance?.[kind], summary = sourceChecks[kind], time = date(p?.retrievedAt);
        if (!p || !time || !sha(p.id, 64) || !(typeof p.source === "string" && p.source.startsWith("https://"))) {
          summary.missingOrInvalid++;
          continue;
        }
        if (p.status === "unavailable") { summary.unavailable++; continue; }
        if (p.status !== "observed") { summary.missingOrInvalid++; continue; }
        summary.observed++;
        if (!summary.oldestObservedAt || time < summary.oldestObservedAt) summary.oldestObservedAt = time;
        if (!summary.newestObservedAt || time > summary.newestObservedAt) summary.newestObservedAt = time;
        // A failed refresh may retain historical findings, but only a
        // matching current security observation contributes to this grouping.
        if (kind !== "security") continue;
        const s = entry.security, db = s?.database, generation = date(db?.updatedAt);
        if (s?.version !== entry.version || s.observationId !== p.id ||
            date(s.checkedAt) !== time || s.source !== p.source || s.refreshStatus !== "observed" || db?.url !== p.source ||
            !sha(db?.commit, 40) || !generation || generation > time) continue;
        const key = db.commit + ":" + generation;
        if (!groups.has(key)) groups.set(key, { commit: db.commit, generatedAt: generation, count: 0 });
        groups.get(key).count++;
      }
    }
    const securityDatabases = [...groups.values()].sort((a,b) => a.commit.localeCompare(b.commit) || a.generatedAt.localeCompare(b.generatedAt));
    return {
      scope: "Selected entries; retained per-record source statuses, not complete attempt history, freshness, PASS counts, advisory verdicts or safety certification.",
      total: entries.length, sourceChecks, securityDatabases,
      observedSecurityWithoutMatchingDatabase: sourceChecks.security.observed - securityDatabases.reduce((n, g) => n + g.count, 0)
    };
  }
  // Export only reviewed fields. Never include the visitor's query, URL or DOM text.
  function evidenceSnapshot(results, catalog, now = Date.now(), pageURL) {
    const fallback = "https://cpan-rescue.com/discovery/";
    const base = new URL(".", pageURL && /^https?:\/\//i.test(pageURL) ? pageURL : fallback);
    base.username = "";
    base.password = "";
    return {
      kind: "cpan-discovery-search-evidence", schemaVersion: "1.0.0",
      evidenceBaseUrl: base.href,
      evaluatedAt: new Date(now).toISOString(),
      scope: "Selected catalogue releases only. Minimum Perl is not a test result. PASS applies only to the recorded environment. Missing evidence is unknown. No listed advisory does not establish safety.",
      securityMaxAgeDays: catalog.securityMaxAgeDays,
      securityDatabase: catalog.securityDatabase,
      legacyHeaderScope,
      coverage: catalogueCoverage(results),
      modules: results.map(entry => {
        const { id, distribution, version, purpose, perl, release, maintenance, security, adoption, provenance } = entry;
        return {
          id, distribution, version, purpose, perl, release, maintenance, security, adoption, provenance,
          runtimePrerequisites: runtimePrerequisites(entry),
          securityStatus: securityStatus(entry, catalog, now),
          sourceStatus: Object.fromEntries(["release", "repository", "tests", "security"]
            .map(kind => [kind, factStatus(entry, kind, now)]))
        };
      })
    };
  }
  return { runtimePrerequisites, evidenceSnapshot, catalogueCoverage, legacyHeaderScope, topics, defaults, fold, compact, words, perlParts, comparePerl, securityStatus, factStatus, cleanState, fromURL, toURL, search };
})();

if (typeof module !== "undefined" && module.exports) module.exports = DiscoverySearch;

if (typeof document !== "undefined") (() => {
  const catalog = DISCOVERY_CATALOG;
  const sections = [...document.querySelectorAll("[data-lang]")];
  const cards = [...document.querySelectorAll("article[data-module]")];
  const entries = catalog.modules.map(entry => ({ ...entry, searchText: cards.filter(card => card.dataset.module === entry.id).map(card => card.textContent + " " + card.dataset.keywords).join(" ") }));
  let savedLanguage = "en";
  try { if (localStorage.getItem("cpan-discovery-language") === "ja") savedLanguage = "ja"; } catch (_) { /* Storage is optional. */ }
  let state = DiscoverySearch.fromURL(location.href, savedLanguage);
  const text = {
    en: {
      unknown: "Not verified", noListed: "No matching advisory in checked CPANSA snapshot", affected: "Listed version affected by an advisory", stale: "Review older than 30 days; recheck needed",
      perl: "Minimum Perl", docs: "author documentation", metadata: "release metadata", release: "CPAN release (UTC)", maintenance: "Repository snapshot", commit: "Last commit", archived: "Archived", notArchived: "Not archived",
      security: "Vulnerability review", adoption: "Track record", dependents: "dependent distributions", facts: "Evidence, sources & limits", minimumNote: "The minimum requirement does not establish an upper supported version or reproduce a test on your Perl/OS.", testsNote: "No CPAN Testers summaries are retained for this candidate in the captured query.",
      securityNote: "Distribution only; dependencies, system packages and local installations were not audited. No matching advisory is not a guarantee of safety.", checked: "Checked", database: "CPANSA database snapshot", noEntry: "No advisory entry for this exact distribution was present in that snapshot.", history: "Historical reports (listed version is outside these affected ranges):", affectedHistory: "Advisory ranges; inspect the linked report for applicability:",
      adoptionNote: "MetaCPAN distribution-level dependents may include test/build dependencies. Counts are not production installations or companies.", csvScope: "This count is for Text-CSV; it does not prove use of the Text::CSV_PP backend.", core: "Bundled with Perl", bundledVersion: "bundled module version", coreNote: "The bundled version differs from the CPAN version shown above.", casesNote: "No production case study has been verified here.", declaredDependencies: "Declared downstream runtime requirements (not production use or proof of an installed version):",
      verifiedTests: "CPAN Testers summaries for this distribution version; reported environments, all grades. Release-candidate labels (RC) are reported as-is and do not satisfy final-version searches. The original logs have not been independently reviewed here.", verifiedCases: "Sourced production case studies", invalidPerl: "Enter a Perl version such as 5.14, 5.32.1 or v5.40.0.", reset: "Remove", query: "Search", purpose: "Purpose", perlMode: "Perl evidence", sort: "Sort", match: "Match", clearFacet: "Clear", alternative: "Try any word", count: (n,t) => `${n} of ${t} research candidates`,
      emptyTested: "No recent captured PASS summary matches this Perl version. A series selects reported patches; an exact patch requires that same version. Try the declared-minimum option to continue researching.",
      provenance: "Source checks for each fact", provenanceNote: "Records retain selected facts and original response hashes. A failed refresh keeps earlier observations visible without renewing their confirmation. Release dates and declared minimums are separate from runtime support policy and recipe CI.", fact: "Fact", state: "Source check", retrieved: "Retrieved (UTC)", saved: "Preserved facts", observed: "Retrieved", historical: "Historical; recheck needed", unavailable: "Unavailable / unconfirmed", sourceKinds: { release: "Exact release metadata", repository: "Repository activity", security: "CPANSA lookup", tests: "CPAN Testers summaries" }, reportsCount: "Captured summaries in the requested 90-day window", shownReports: "Showing the newest 8 of up to 60 retained summaries. This is a sample, not a complete support matrix."
    },
    ja: {
      unknown: "未確認", noListed: "確認したCPANSAで掲載版への該当報告なし", affected: "掲載版に影響する脆弱性報告あり", stale: "確認から30日超過・再照合が必要",
      perl: "最低Perl要件", docs: "作者の文書", metadata: "配布メタデータ", release: "CPANリリース（UTC）", maintenance: "リポジトリの確認結果", commit: "最終コミット", archived: "アーカイブ済み", notArchived: "アーカイブされていません",
      security: "脆弱性の照合", adoption: "利用実績", dependents: "件の配布物が依存", facts: "根拠・参照元・未確認の項目", minimumNote: "最低要件は対応上限の宣言でも、お使いのPerl・OSで動作を再現した結果でもありません。", testsNote: "この候補について、今回の照会範囲のCPAN Testers報告概要は保存されていません。",
      securityNote: "配布物単体の照合です。依存先・OSパッケージ・手元のインストール環境は未調査です。該当報告がないことは安全性の保証ではありません。", checked: "確認日", database: "照合したCPANSAのスナップショット", noEntry: "このスナップショットに当該配布物名の脆弱性レコードはありませんでした。", history: "過去の報告（掲載版は次の影響範囲に含まれません）：", affectedHistory: "報告の影響範囲。掲載版への該当性は参照元でも確認できます：",
      adoptionNote: "MetaCPAN上で配布物に依存している数です。テスト・ビルド時の依存を含む場合があり、本番導入件数や企業数を示しません。", csvScope: "Text-CSV全体の件数であり、Text::CSV_PPバックエンドの利用件数ではありません。", core: "Perl本体への同梱実績", bundledVersion: "同梱モジュール版", coreNote: "同梱版は、このページで掲載しているCPAN版と異なります。", casesNote: "本番導入の公開事例は、このページでは未確認です。", declaredDependencies: "下流配布物が宣言した実行時必須依存（本番導入や実際のインストール版の証明ではありません）：",
      verifiedTests: "この配布バージョンに対するCPAN Testersの報告概要です。成功以外の結果も含みます。リリース候補版（RC）は報告時の表記を残し、正式版の検索には含めません。このサイトでは元のログの独立した再検証は行っていません。", verifiedCases: "参照元を確認した本番導入事例", invalidPerl: "5.14、5.32.1、v5.40.0 のようなPerlバージョンを入力してください。", reset: "解除", query: "検索語", purpose: "用途", perlMode: "Perl対応の根拠", sort: "並び順", match: "一致方法", clearFacet: "条件を解除", alternative: "いずれかの語で検索", count: (n,t) => `${n} / ${t} 件の調査候補`,
      emptyTested: "最近取得したPASS報告に、このPerl版への一致がありません。系列指定は報告されたパッチ版から選び、パッチ版指定は完全一致で照合します。「宣言された最低要件で照合」でも調査できます。",
      provenance: "情報ごとの取得記録", provenanceNote: "照合に使った事実の抜粋と、元の応答のハッシュを保存しています。更新失敗時も過去の記録を残し、確認日時は更新しません。リリース日・宣言された最低要件・Perl自体のサポート方針・レシピのCIは、それぞれ別の情報です。", fact: "対象の情報", state: "取得状態", retrieved: "取得日時（UTC）", saved: "保存した根拠", observed: "取得済み", historical: "過去の記録・再確認が必要", unavailable: "取得不可・未確認", sourceKinds: { release: "掲載版の配布メタデータ", repository: "リポジトリの活動", security: "CPANSAとの照合", tests: "CPAN Testersの報告概要" }, reportsCount: "指定した90日間について取得した報告数", shownReports: "保存した最大60件のうち新しい8件を表示します。報告の標本であり、完全な対応表ではありません。"
    }
  };
  const node = (tag, value, className) => {
    const element = document.createElement(tag);
    if (value != null) element.textContent = value;
    if (className) element.className = className;
    return element;
  };
  const link = (label, href) => {
    const a = node("a", label);
    a.href = href;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    return a;
  };
  const securityLabel = (entry, language) => {
    const status = DiscoverySearch.securityStatus(entry, catalog);
    return text[language][{ "no-listed": "noListed", affected: "affected", stale: "stale", unknown: "unknown" }[status]];
  };
  function populateFacts(card, entry, language) {
    const t = text[language], facts = card.querySelector("[data-facts]"), dl = node("dl", null, "facts-list");
    const perl = entry.perl || {}, release = entry.release || {}, maintenanceData = entry.maintenance || {}, securityData = entry.security || {}, adoptionData = entry.adoption || {};
    const knownAdvisories = securityData.known || [];
    const fact = (label, value) => {
      const group = node("div"), dd = node("dd");
      group.append(node("dt", label));
      dd.append(typeof value === "string" ? document.createTextNode(value) : value);
      group.append(dd); dl.append(group);
    };
    fact(t.perl, perl.minimum ? `${perl.minimum}+ (${perl.basis === "metadata" ? t.metadata : t.docs})` : t.unknown);
    fact(t.release, release.date && release.source ? link(release.date, release.source) : t.unknown);
    const security = node("span", securityLabel(entry, language), "security-label");
    security.dataset.securityStatus = "";
    security.dataset.verdict = DiscoverySearch.securityStatus(entry, catalog);
    fact(t.security, security);
    const maintenance = node("span", `${maintenanceData.archived === true ? t.archived : maintenanceData.archived === false ? t.notArchived : t.unknown}. ${t.commit}: `);
    maintenance.append(maintenanceData.commitDate && maintenanceData.source ? link(maintenanceData.commitDate, maintenanceData.source) : document.createTextNode(t.unknown));
    fact(t.maintenance, maintenance);
    fact(t.adoption, Number.isInteger(adoptionData.dependents) && adoptionData.dependents >= 0 ? `${adoptionData.dependents} ${t.dependents} (${entry.distribution})` : t.unknown);
    const runtime = DiscoverySearch.runtimePrerequisites(entry);
    const ja = language === "ja";
    const runtimeLabel = ja ? "宣言上、同梱版では不足する実行時モジュール" : "Declared runtime modules not satisfied by stock Perl";
    const runtimeLine = r => `Perl ${r.targetPerl.slice(1)}: ${r.status === "verified" ? r.nonBundledOrInsufficientModuleCount + "/" + r.declaredModuleCount : t.unknown}`;
    fact(runtimeLabel, runtime.map(runtimeLine).join(" · "));
    const details = node("details", null, "evidence-details"); details.append(node("summary", t.facts));
    details.append(node("h4", runtimeLabel), node("p", ja
      ? "数字は、宣言された直接runtime requiresのうち対象Perlの同梱版が不足するモジュール名数 / 宣言されたモジュール名の総数です。配布物数、導入可否、安全性、間接依存やビルド・テスト・任意依存の確認ではありません。動的設定で追加される依存は未確認です。"
      : "Numbers count declared direct runtime module names not satisfied by stock Perl / all declared direct runtime module names. Not a distribution count, installation result, safety claim, transitive, build, test or optional dependency assessment. Dynamic configuration may add requirements."));
    for (const r of runtime) {
      const p = node("p", runtimeLine(r) + (r.status === "verified"
        ? ` · ${entry.distribution} ${r.releaseVersion} · Module::CoreList ${r.coreListVersion} · ${t.retrieved}: ${r.checkedAt} · `
        : ""));
      if (r.status === "verified") {
        p.append(link("META v2", r.source));
        p.append(document.createTextNode(r.perlRequirement
          ? ` · Perl requires ${r.perlRequirement.requirement}: ${ja ? ({met:"充足",not_met:"未充足",unknown:"未確認"}[r.perlRequirement.status]) : r.perlRequirement.status}`
          : (ja ? " · Perl自体の要求は未宣言" : " · Perl requirement not declared")));
      }
      details.append(p);
    }
    const minimum = node("p", t.minimumNote + " " + t.checked + ": " + (perl.checkedAt || catalog.checkedAt) + ". ");
    if (perl.source) minimum.append(link(perl.basis === "metadata" ? "META.json" : "README", perl.source));
    details.append(minimum);
    const testRecords = (perl.tested || []).filter(record => record.source && (DiscoverySearch.perlParts(record.version) || /^5\.\d+\.\d+ RC[1-9]\d*$/.test(record.version)) && record.distributionVersion === entry.version);
    if (perl.testSummary) details.append(node("p", `${t.reportsCount}: ${perl.testSummary.total}. PASS ${perl.testSummary.counts.pass} / FAIL ${perl.testSummary.counts.fail} / NA ${perl.testSummary.counts.na} / UNKNOWN ${perl.testSummary.counts.unknown}.`));
    if (testRecords.length) {
      details.append(node("p", t.verifiedTests));
      const list = node("ul");
      for (const record of testRecords.slice(0, 8)) { const li = node("li"); li.append(link([record.grade.toUpperCase(), `Perl ${record.version}`, record.os, record.architecture, record.reportedAt].filter(Boolean).join(" / "), record.source)); list.append(li); }
      details.append(list, node("p", t.shownReports));
      if (entry.id === "Text::CSV_PP") details.append(node("p", language === "ja" ? "報告の対象はText-CSV配布物です。すべてのバックエンドや設定での動作確認を意味しません。" : "Reports target the Text-CSV distribution; they do not establish every backend or configuration."));
    } else details.append(node("p", t.testsNote));
    const review = node("p", `${t.checked}: ${securityData.checkedAt || catalog.checkedAt}. ${t.securityNote} `);
    if (securityData.source) review.append(link("CPANSA", securityData.source));
    details.append(review);
    const database = securityData.database || catalog.securityDatabase;
    const snapshot = node("p", `${t.database}: ${database.commit.slice(0, 12)} (${database.updatedAt.slice(0,10)}).`); details.append(snapshot);
    if (securityData.status === "reviewed" && securityData.recordPresent !== true && !knownAdvisories.length) details.append(node("p", t.noEntry));
    if (knownAdvisories.length) {
      details.append(node("p", securityData.affected?.length || securityData.status !== "reviewed" ? t.affectedHistory : t.history));
      const list = node("ul");
      for (const advisory of knownAdvisories) list.append(node("li", `${advisory.cve || advisory.id}: ${advisory.affected}; ${language === "ja" ? "修正版" : "fixed"} ${advisory.fixed}`));
      details.append(list);
    }
    const adoption = node("p", t.adoptionNote + " " + t.checked + ": " + (adoptionData.checkedAt || catalog.checkedAt) + ". ");
    if (adoptionData.source) adoption.append(link(entry.distribution, adoptionData.source));
    details.append(adoption);
    if (entry.id === "Text::CSV_PP") details.append(node("p", t.csvScope));
    if (adoptionData.core?.source) {
      const core = adoptionData.core;
      const p = node("p", `${t.core}: Perl ${core.perl}; ${t.bundledVersion} ${core.version}. ${t.coreNote} `);
      p.append(link("Perldoc", core.source)); details.append(p);
    }
    const dependencyEvidence = (adoptionData.dependencyEvidence || []).filter(
      edge => edge.source && edge.phase === "runtime" && edge.relationship === "requires"
    );
    if (dependencyEvidence.length) {
      details.append(node("p", t.declaredDependencies));
      const list = node("ul");
      for (const edge of dependencyEvidence) {
        const li = node("li");
        li.append(link(`${edge.distribution} ${edge.distributionVersion}`, edge.source),
          document.createTextNode(` — ${edge.module} ${edge.requirement} (${language === "ja" ? "実行時必須依存" : "runtime requires"}; ${t.checked}: ${edge.checkedAt})`));
        list.append(li);
      }
      details.append(list);
    }
    const caseStudies = (adoptionData.caseStudies || []).filter(study => study.source);
    if (caseStudies.length) {
      details.append(node("p", t.verifiedCases));
      const list = node("ul");
      for (const study of caseStudies) { const li = node("li"); li.append(link(study.title || study.source, study.source)); list.append(li); }
      details.append(list);
    } else details.append(node("p", t.casesNote));
    if (entry.provenance) {
      details.append(node("h4", t.provenance), node("p", t.provenanceNote));
      const wrap = node("div", null, "catalogue-provenance"), table = node("table"), head = node("tr");
      for (const label of [t.fact, t.state, t.retrieved, t.saved]) { const th = node("th", label); th.scope = "col"; head.append(th); }
      const thead = node("thead"); thead.append(head); table.append(thead);
      const body = node("tbody");
      for (const kind of ["release", "repository", "security", "tests"]) {
        const record = entry.provenance[kind]; if (!record) continue;
        const status = DiscoverySearch.factStatus(entry, kind), row = node("tr"), saved = node("td");
        row.append(node("td", t.sourceKinds[kind]), node("td", status === "observed" ? t.observed : status === "historical" ? t.historical : t.unavailable), node("td", record.retrievedAt));
        saved.append(link(t.saved, record.preservedRecord)); row.append(saved); body.append(row);
      }
      table.append(body); wrap.append(table); details.append(wrap);
    }
    facts.append(dl, details);
  }
  for (const card of cards) {
    const entry = entries.find(entry => entry.id === card.dataset.module);
    if (entry) populateFacts(card, entry, card.closest("[data-lang]").dataset.lang);
  }
  const activeKeys = () => Object.keys(DiscoverySearch.defaults).filter(key => key !== "lang" && state[key] !== DiscoverySearch.defaults[key] && String(state[key]).trim());
  const apply = patch => { state = { ...state, ...patch }; render(); };
  function reset() { apply({ ...DiscoverySearch.defaults, lang: state.lang }); }
  const topics = DiscoverySearch.topics;
  for (const section of sections) {
    const lang = section.dataset.lang, ja = lang === "ja";
    const buttons = section.querySelector(".purpose-buttons");
    buttons.querySelector('[data-purpose="data"]').firstChild.textContent = ja ? "データ・設定" : "Data & config";
    const bar = node("div", null, "topic-bar");
    bar.setAttribute("role","group");
    bar.setAttribute("aria-label",ja ? "用途の絞り込み" : "Narrow by task");
    buttons.after(bar);
    const add = (id,label,parent) => {
      const button = node("button",label);
      button.type = "button";
      button.dataset.topic = id;
      button.dataset.parent = parent;
      button.append(node("span"));
      button.onclick = () => apply({purpose:id});
      bar.append(button);
    };
    for (const parent of new Set(Object.values(topics).map(t=>t.parent))) {
      add(parent,ja ? "すべて" : "All",parent);
      for (const [id,topic] of Object.entries(topics)) if(topic.parent===parent) add(id,topic[lang],parent);
    }
  }
  function showTopics(section, parent, now) {
    const bar=section.querySelector(".topic-bar");
    bar.hidden = !bar.querySelector('[data-parent="'+parent+'"]');
    if(bar.hidden)return;
    for(const button of bar.children) {
      button.hidden=button.dataset.parent!==parent;
      if(button.hidden)continue;
      const id=button.dataset.topic;
      const count=DiscoverySearch.search(entries,{...state,purpose:id},catalog,now).length;
      button.setAttribute("aria-pressed",String(id===state.purpose));
      button.querySelector("span").textContent=count;
      button.disabled=!count && id!==parent && id!==state.purpose;
    }
  }
  function fieldLabel(section, key) {
    if (key === "q") return text[section.dataset.lang].query;
    if (key === "purpose" && topics[state.purpose]) return topics[state.purpose][section.dataset.lang];
    if (key === "purpose") return section.querySelector(`button[data-purpose="${state.purpose}"]`).childNodes[0].textContent;
    const control = section.querySelector(`[data-filter="${key}"]`);
    if (!control) return key;
    if (control.tagName === "SELECT") return control.selectedOptions[0].dataset.baseLabel;
    return `Perl ${state.perl}`;
  }
  function render() {
    document.documentElement.lang = state.lang;
    const evaluatedAt = Date.now();
    const result = DiscoverySearch.search(entries, state, catalog, evaluatedAt);
    const selected = new Set(result.map(entry => entry.id));
    const invalidPerl = state.perl && !DiscoverySearch.perlParts(state.perl);
    for (const key of ["en", "ja"]) document.getElementById(key).setAttribute("aria-pressed", String(key === state.lang));
    for (const section of sections) {
      const language = section.dataset.lang, t = text[language]; section.hidden = language !== state.lang;
      const download = section.querySelector("[data-export-evidence]");
      download.disabled = !result.length || Boolean(invalidPerl);
      download.onclick = () => {
        if (download.disabled) return;
        const snapshot = DiscoverySearch.evidenceSnapshot(result, catalog, evaluatedAt, location.href);
        const blob = new Blob([JSON.stringify(snapshot, null, 2)], { type: "application/json" });
        const link = document.createElement("a");
        link.href = URL.createObjectURL(blob);
        link.download = "cpan-discovery-evidence.json";
        link.click();
        setTimeout(() => URL.revokeObjectURL(link.href), 30000);
      };
      const input = section.querySelector("[data-search]"); if (input.value !== state.q) input.value = state.q;
      for (const control of section.querySelectorAll("[data-filter]")) {
        const key = control.dataset.filter;
        // Preserve a partially typed Perl version until the visitor finishes typing.
        if (control.value !== state[key]) control.value = state[key];
        for (const option of control.querySelectorAll("option")) {
          if (!option.dataset.baseLabel) option.dataset.baseLabel = option.textContent;
          if (["security", "maintenance", "adoption", "runtimeDeps"].includes(key)) {
            const count = DiscoverySearch.search(entries, { ...state, [key]: option.value }, catalog).length;
            option.textContent = `${option.dataset.baseLabel} (${count})`;
          }
        }
      }
      const perlInput = section.querySelector('[data-filter="perl"]');
      perlInput.setAttribute("aria-invalid", String(Boolean(invalidPerl)));
      const error = section.querySelector("[data-perl-error]"); error.hidden = !invalidPerl; error.textContent = invalidPerl ? t.invalidPerl : "";
      const parent = topics[state.purpose]?.parent || state.purpose;
      showTopics(section,parent,evaluatedAt);
      for (const button of section.querySelectorAll("button[data-purpose]")) {
        button.setAttribute("aria-pressed", String(button.dataset.purpose === parent));
        button.querySelector("[data-purpose-count]").textContent = DiscoverySearch.search(entries, { ...state, purpose: button.dataset.purpose }, catalog).length;
      }
      section.querySelector("[data-count]").textContent = t.count(result.length, entries.length);
      section.querySelector("[data-clear-query]").hidden = !state.q;
      section.querySelector("[data-filter-number]").textContent = activeKeys().filter(key => key !== "q" && key !== "purpose").length || "";
      section.querySelector("[data-empty]").hidden = result.length !== 0 || Boolean(invalidPerl);
      for (const button of section.querySelectorAll("[data-reset]")) button.disabled = activeKeys().length === 0;
      const grid = section.querySelector(".grid");
      for (const entry of [...result, ...entries.filter(entry => !selected.has(entry.id))]) {
        const card = [...grid.children].find(card => card.dataset.module === entry.id);
        card.hidden = !selected.has(entry.id);
        const security = card.querySelector("[data-security-status]");
        security.textContent = securityLabel(entry, language);
        security.dataset.verdict = DiscoverySearch.securityStatus(entry, catalog);
        grid.append(card);
      }
      section.showChoices?.(result, state);
      const active = section.querySelector("[data-active-search]"); active.replaceChildren();
      for (const key of activeKeys()) {
        const value = key === "q" ? state.q : fieldLabel(section, key);
        const button = node("button", `${key === "q" ? t.query + ": " : ""}${value}`, "active-filter");
        button.type = "button"; button.title = `${t.reset}: ${value}`; button.setAttribute("aria-label", button.title);
        button.addEventListener("click", () => apply({ [key]: DiscoverySearch.defaults[key] })); active.append(button);
      }
      const relax = section.querySelector("[data-relax]"); relax.replaceChildren();
      if (!result.length && !invalidPerl) {
        if (state.perlMode === "tested") relax.append(node("p", t.emptyTested));
        let suggestions = 0;
        for (const key of ["purpose", "perlMode", "security", "maintenance", "adoption", "runtimeDeps", "perl"]) {
          if (state[key] === DiscoverySearch.defaults[key]) continue;
          const count = DiscoverySearch.search(entries, { ...state, [key]: DiscoverySearch.defaults[key] }, catalog).length;
          if (!count || suggestions >= 3) continue;
          const button = node("button", `${t.clearFacet}: ${fieldLabel(section, key)} (${count})`); button.type = "button";
          button.addEventListener("click", () => apply({ [key]: DiscoverySearch.defaults[key] })); relax.append(button); suggestions++;
        }
        if (state.match === "all" && DiscoverySearch.words(state.q).length > 1 && DiscoverySearch.search(entries, { ...state, match: "any" }, catalog).length) {
          const button = node("button", t.alternative); button.type = "button"; button.addEventListener("click", () => apply({ match: "any" })); relax.append(button);
        }
      }
      section.querySelector("[data-share]").href = DiscoverySearch.toURL(location.href, state);
      const meta = new URL("https://metacpan.org/search");
      const query = state.q.trim() || topics[state.purpose]?.en || { debugging: "data debugging", csv: "CSV", http: "HTTP client", json: "JSON", filesystem: "file filesystem archive", database: "database SQL", errors: "exception handling", dates: "datetime", data: "data aggregation encoding", cli: "command line options", objects: "module object role", testing: "test assertion comparison", build: "build distribution", all: "" }[state.purpose];
      if (query) meta.searchParams.set("q", query);
      section.querySelector("[data-metacpan]").href = meta.href;
    }
    try { history.replaceState(null, "", DiscoverySearch.toURL(location.href, state)); } catch (_) { /* file:// preview is supported. */ }
    try { localStorage.setItem("cpan-discovery-language", state.lang); } catch (_) { /* Storage is optional. */ }
  }
  for (const key of ["en", "ja"]) document.getElementById(key).addEventListener("click", () => apply({ lang: key }));
  for (const section of sections) {
    section.querySelector("[data-search-form]").addEventListener("submit", event => { event.preventDefault(); render(); });
    section.querySelector("[data-search]").addEventListener("input", event => apply({ q: event.target.value }));
    section.querySelector("[data-clear-query]").addEventListener("click", () => { apply({ q: "" }); section.querySelector("[data-search]").focus(); });
    for (const button of section.querySelectorAll("button[data-purpose]")) button.addEventListener("click", () => apply({ purpose: button.dataset.purpose }));
    for (const control of section.querySelectorAll("[data-filter]")) control.addEventListener(control.tagName === "SELECT" ? "change" : "input", event => apply({ [control.dataset.filter]: event.target.value }));
    for (const button of section.querySelectorAll("[data-reset]")) button.addEventListener("click", reset);
  }
  window.addEventListener("discovery:recipe", render);
  window.addEventListener("popstate", () => { state = DiscoverySearch.fromURL(location.href, state.lang); render(); });
  if (activeKeys().some(key => !["q", "purpose"].includes(key))) for (const section of sections) section.querySelector(".filter-details").open = true;
  render();
})();
