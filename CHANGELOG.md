# Changelog

## 2027-01-01 — CPAN River / 利用実績

- Add five high-dependency distributions with checked examples and dated River counts. Keep build and test use distinct from production adoption.
- 直接依存数をもとに5件追加。配布版の公開勧告と依存先の注意事項を区別。

## 2027-01-01 — CPANSec guide / 乱数・ID

- Add five modules covered by the [random data guide](https://security.metacpan.org/docs/guides/random-data-for-security.html), with separate filters for bytes and identifiers. Example runs measure lengths only. No audit certification is implied. Repository API responses were unavailable.
- 乱数・IDの5件を追加。CPANSecのガイド掲載とセキュリティ監査を区別し、例は値を表示せず長さだけを確認。

## 2026-12-31 — Ten candidates for review / 10件の掲載候補

- Integrate the two evidence packets from #53 and #54 into the bilingual catalogue (35 → 45). Preserve prior observations and the updated test evidence from #60 and #61.
- File::Copy::Recursive 0.45 needs review (39 FAIL reports out of 532, no declared Perl minimum). Log::Any test evidence and Test::Differences repository status remain unverified. HTTP::Date 6.08 falls outside the recorded affected range for earlier releases.
- 日英の使用例と選択ガイドを追加。既存35件を保持し、テストの構造比較と例外・警告を分けました。公開実績は統合サイトの検証後に計上します。

## 2026-12-30 — Task filters / 用途の絞り込み

- Add nine contextual filters for data, files and command-line work, with counts and shareable URLs. Existing category links and API records are unchanged.
- データ・設定、ファイル、コマンドの選択時だけ、件数付きの小分類を表示。掲載追加時には親分類と小分類の件数・重複をテストします。

## 2026-12-30 — Choosing among results / 検索結果の選び方

- Add bilingual task shortcuts above filtered results in the integrated comparison UI. Open the matching example without changing filters. Only show a starting point for a broad, single-purpose search.
- 複数候補の使い分けを表示し、選んだ例を直接開けるように変更。掲載版の脆弱性と運営者の自作表示を維持。

## 2026-12-29 — Evening catalogue review / 夕方の追加調査 (#30, #33)

- Add 13 bilingual examples (22 → 35) in two reviewed groups. Five CSV/JSON/YAML examples use the verified packet from #44. Eight more cover configuration, text processing, command output and spreadsheet coordinates. See [release sources, declared requirements and exact runs](evidence/discovery-evening-2026-12-29.json).
- Recheck all 35 listed versions against CPANSA f2add28bb91079ab9ada0e2ab52bf4e2cea0279a, generated December 27. File::Temp 0.2312 remains affected by CVE-2011-4116. No new listed matches. This does not cover dependencies.
- 31 releases have version-specific test summaries. JSON::PP, List::Util, Text::Diff and YAML::PP lack complete report environments. Repository API access returned 403 for 12 new entries. Text::Unidecode did not declare a repository in the release metadata. Keep those statuses unknown.
- 日英13件を追加。掲載版で例を実行し、全35件を照合。該当は既存のFile::Tempの1件。テスト報告の環境情報が欠けた4件、上流のアーカイブ状態を確認できなかった新規13件は未確認。依存先全体の監査やCPAN公式認定ではありません。

## 2026-12-29 — Add owner-authored modules with disclosure

- Add JQ::Lite 3.03 and HTTP::API::Core 1.20, bilingual, 20 → 22. Both are maintained by project owner SHINGO; ordinary assessment criteria apply without preferential treatment.
- Pin CPANSA and check all 22 listed releases. JQ::Lite historical CVE-2026-78497 is fixed from 2.51; listed 3.03 is outside the recorded affected range. No matching advisory for HTTP-API-Core 1.20.
- Exact-release test reports: JQ-Lite 144 PASS, 0 FAIL, 1 NA; HTTP-API-Core 115 PASS, 0 FAIL. Examples executed on Linux Perl 5.40.1 against the exact CPAN archive versions; HTTP example used an in-process mock transport.
- 日英2件を追加。自己プロジェクトであることを明示し、評価基準やOpen Stewardの対象除外は変更しない。

## 2026-12-29 — Five file and Unicode candidates; refreshed evidence (#30, #33)

- Add bilingual File::Slurper, File::Temp, File::Path, Encode and Unicode::Normalize cards (15 → 20). File::Find and File::Copy are deferred because MetaCPAN identifies their distribution as Perl itself.
- Refresh all 20 listed distributions against a pinned CPANSA snapshot and exact-release CPAN Testers summaries. Preserve failed captures and prior observations. File::Temp matches CVE-2011-4116; no fixed upstream release is confirmed.
- 5 new examples ran in an isolated Linux/Perl 5.40.1 environment; File::Slurper matched the listed version, the other four used bundled versions. See the dated review.
- 日英5件を追加し、全20件の脆弱性を照合。テスト報告17件、取得内容の検証不能3件。File::Tempの既知の該当と未確認の修正版を明記。

## 2026-12-28 — Selection evidence and weekly goals (#33)

- Defined seven measures in ROADMAP.md and aligned the weekly discovery target in EDITORIAL.md.
- Published [bilingual progress](https://cpan-rescue.com/discovery/?lang=en#goals-en) and [card execution records](https://cpan-rescue.com/discovery/api/v1/discovery-checks.json) in the integrated Sites wrapper. Six examples matched expected output on Linux with Perl 5.40.1. All six used module versions different from the catalogue.
- 公開サイトで7指標と実行記録の追跡を開始。掲載版との一致と、別の版での実行を区別します。

## Unreleased — search evidence download

- Refocused the English and Japanese introduction and roadmap on evidence for module selection.
- Added a local JSON download of matching releases, source dates, evidence gaps and advisory status. The registry API and catalogue data are unchanged.

## Catalogue expansion — 2026-12-25

- Expanded the bilingual searchable catalogue from 3 to 15 candidates: JSON::PP, Path::Tiny, DBI, Try::Tiny, URI, DateTime, Text::Diff, Getopt::Long, List::Util, MIME::Base64, Archive::Tar and Time::Piece.
- Added task filters for JSON, files/archives, databases, exceptions, dates, data/encoding and CLI tools. The existing three runnable recipes and their evidence remain unchanged.
- Reviewed each listed CPAN distribution's published documentation and exact release records. Examples are documentation-reviewed, not execution-tested; unavailable CPAN Testers or repository observations remain unknown. CPANSA scope and generation timestamps are retained per distribution. Core-inclusion facts refer specifically to Perl 5.40.1; no unsupported dependency counts or production adoption claims.
- 日英の候補を3件から15件へ拡大。既存レシピの根拠を保持し、用途別検索を追加。未取得・未検証情報は未確認として表示する。

## 0.8.0-preview — 2026-12-06

- Added a bounded read-only collector and review-only importer for exact release metadata, repository activity, pinned CPANSA and exact-version CPAN Testers summaries.
- Preserved source identities, independent retrieval times, response hashes, factual excerpts and unavailable outcomes in the public API.
- Kept old observations and unrelated fact dates; a fresh retrieval cannot renew an old security database.
- Added EN/JA source-check tables and reported-PASS filters with exact patch matching, all-grade counts and explicit newest-report sampling.
- Kept distribution reports separate from independently reviewed logs, recipe CI, backend coverage, runtime support policy and production adoption.
- Documented source request limits and the manual refresh/review procedure; no scheduled writes were enabled.

## 0.7.0-preview — 2026-12-06

- Centred the roadmap on reusable, checkable evidence for people and AI; promoted provenance work and tracked the first durable-evidence increment in #13.
- Preserved three original CI reports with measured Perl 5.40.5/5.42.3/5.44.0 environments, source/artifact identity and original report/script hashes.
- Added current-code/protocol/runtime matching, exact-version and observed-series queries, historical/future handling and explicit mixed/unconfirmed/unknown outcomes.
- Exported original report bytes and per-recipe assessments through the public API, with snapshot-time and consumer-time freshness rules.
- Added a repeatable import/query procedure and EN/JA recipe evidence summaries linked to original runs and durable reports.
- Kept recipe checks separate from full module compatibility, HTTPS, security and production claims.

## 0.6.0-preview — 2026-12-06

- Defined the global north star, initial platform gates and eight prioritised implementation issues in ROADMAP.md and the parent goal issue.
- Added a versioned public JSON registry and entry contract, exact per-task records, and generated script downloads from the same source.
- Reject unsafe IDs, incomplete translations, unsupported protocols, metadata overrides and checked-example evidence that no longer matches the script hash.
- Execute every published recipe through a common protocol harness and write actual interpreter/module versions and test scope to an execution report.
- Added a GitHub Actions Linux matrix for Perl 5.40, 5.42 and 5.44 with immutable action revisions and retained reports; successful runs are required before calling the matrix verified.
- Added contribution/correction forms, a PR checklist, an API guide and equivalent English/Japanese links to the shared project.

## 0.5.0-preview — 2026-12-06

- Added a bilingual, task-first entry point with complete CSV, HTTP and core data-inspection recipes, code copy, script download, example output, setup instructions and shareable recipe links.
- Added Python/Ruby origin controls and familiar-name search aliases; exact aliases outrank partial module-name matches while retaining related results.
- Explained why each Perl option fits a concrete workflow and its task-specific limits, without unsupported language rankings or API equivalence claims.
- Kept catalogue evidence separate and available through progressive disclosure; scoped local recipe checks do not satisfy the module test-matrix filter.
- Added five checks for actual Perl execution, HTTP success/error handling, familiar-name ranking and combined recipe/search URL state (16 tests total).
- Checked English/Japanese controls, native copy/paste, shared-link restoration and the 390px layout. A browser download-event completion was not captured; the download uses the same recipe source as display/copy/checks.

## 0.4.0-preview — 2026-12-06

- Added purpose shortcuts, bilingual aliases, full-width/module-name normalization and all/any keyword matching.
- Added combined Perl minimum/test-evidence, vulnerability, maintenance and adoption filters with contextual result counts.
- Recorded dated primary sources for minimum Perl requirements, releases, repository commits, CPANSA records and reverse dependencies.
- Kept declared minimums separate from tested environments, old advisories separate from the listed version's scope, and dependent distributions separate from production adoption.
- Added transparent unknown/expired states; a negative CPANSA check expires after 30 days.
- Added relevance/name/release/adoption sorting, removable conditions, reset, useful zero-result recovery and shareable URLs that retain language.
- Added 11 behavior/evidence regression tests and updated the self-contained exporter.

## 0.3.0-preview — 2026-12-06

- Added distribution version, evidence date, installation command and links in both languages.
- Fixed Data::Printer example to pass a named variable.
- Added bilingual search keywords and no-results feedback.
- Added reproducible single-file export for ChatGPT Sites. Deployment remains pending Sites access; no browser or Perl example execution tests claimed.

## 0.2.0-preview — 2026-12-06

- Split initial HTML into HTML, CSS and JavaScript.
- Added bilingual search, result counts, language preference and mobile layout adjustments.
- Added editorial policy and GitHub Pages deployment instructions.
- Initial module candidates remain previews; quality and execution tests are not verified.
