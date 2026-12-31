# CPAN Discovery — evidence for choosing Perl modules

**人とAIが、知名度に左右されず、対象環境で使えるPerlモジュールを根拠付きで選べるようにする。**

優先するのは、特定の版について「何が確認できたか」「何が分からないか」「どこで再確認できるか」に答えること。作者自身の作品にも同じ基準を適用する。古い環境での成功例も残し、今の版に当てはまるかを区別する。

## 人とAIが同じ根拠を確かめられる選定基盤 / Evidence for people and AI

AIを使って、人間がAIに依存しすぎずにソフトウェアを選び、使い、保守できる基盤を作る。AIの提案を検証する人が、対象のPerl・OS・依存関係、実行例、版ごとの履歴と一次資料を自分で確認できるようにする。コードと証拠を手元に保存し、外部サービスが使えない環境でも判断できるようにする。

Use AI to help people remain independent of it. A developer should be able to verify an AI suggestion, compare environments and alternatives, run an example, and keep the evidence offline. Tools should consume the same dated, version-specific observations a reader can inspect.

[目標と進捗](https://cpan-rescue.com/discovery/?lang=ja#goals-ja) · [Live progress](https://cpan-rescue.com/discovery/?lang=en#goals-en) · [Weekly tracker #33](https://github.com/kawamurashingo/cpan-discovery/issues/33)

| 指標 / Measure | 初期目標 / Target | Count only |
| --- | --- | --- |
| 重点掲載 / Reviewed catalogue | 3,000 (interim 1,000) | Unique published module names, separate from recipes (#30) |
| 掲載例の実行 / Example checks | 100% | Current card snippet with matching source hash and verified output on a recorded environment. Also report exact listed module versions separately. |
| テスト取得 / Test coverage | ≥95% | Listed distribution versions with a nonempty CPAN Testers result retrieved within 90 days, including failures |
| 脆弱性照合 / Advisory coverage | 100% | Version-specific CPANSA checks with both check and database within 30 days, including affected releases. Unknown and expired checks do not count. |
| OSの広がり / OS breadth | ≥10 | Distinct normalized OS families with a sourced PASS in the above test sample across the catalogue. Exclude ambiguous labels. |
| 今週の発見 / Weekly discoveries | 70 planned / 140 stretch | Unique, newly published, sourced write-ups with examples. Count translations once, Monday–Sunday JST. |
| APIの外部利用 / External integrations | 10 | Independent projects with public evidence of API use. Exclude self-use and raw hits (#11). |

### 公開計画 / Publication plan · 2026-12-31 JST

12月29日は20件、30日は0件、31日正午の掲載総数は35件。レビューと公開を分け、12月31日18時から次の時間帯で運用する。12月の実績・目標は遡って変更しない。

| 日本時間 / JST | 作業 / Work |
| --- | --- |
| 06:00・18:00 | 前回の指摘対応と検証。未公開が10件未満なら最大5件を追加調査。Resolve review feedback and verify pending work. Research up to five more only when fewer than ten await publication. |
| 12:00・21:00 | レビューを通過した5件を目安に公開し、画面、API、記事URLを照合。Publish about five reviewed entries and verify the UI, registry and article URLs. |

2027年1月1〜7日は1日10件、7日で70件を試行する。1日20件・週140件は挑戦目標。掲載50件まで残り15件、100件まで65件（12月31日正午基準）。1,000件を中間目標、3,000件を最終目標とする。不足を翌日に上乗せせず、公開済みの純増だけを計上する。1月8日6時に実績、未公開件数、レビュー待ち日数、品質指標を確認する。通常の週次集計は月曜始まり。誤りや脆弱性情報の訂正を優先し、過去の観測を保存する（#17）。

The catalogue stood at 35 at noon on December 31, after 20 additions on December 29 and none on December 30. The revised schedule starts at 18:00 JST on December 31. January 1–7 is a trial of ten additions per day, 70 in seven days. Twenty per day and 140 per week remain stretch goals. Count verified net additions only. Keep past results and targets intact and avoid adding missed quotas to the next day. Review throughput, backlog, review delays and quality on January 8 at 06:00 JST, separately from Monday-based reporting. Track 50, 100 and 1,000 on the way to 3,000. Prioritize corrections and advisories, preserve previous observations (#17), and report dates, gaps, denominators and next steps.

## Software Longevity — 発見・分析・長期利用の判断 / Discovery, analysis and long-term use

Ruby Toolbox の用途別発見性、deps.dev の版別依存分析を参考にし、Perl特有の長期互換性の根拠を集約する。人気度のみのランキングではなく、同じ用途の候補を比較し、古い環境での実測、現在の維持状況、将来の移行判断に必要な証拠を提示する。重点掲載3,000件（1,000件は中間目標）とCPAN全体の自動分析を最終目標とする。[実装課題 #36](https://github.com/kawamurashingo/cpan-discovery/issues/36)。

- **発見 / Discovery:** 用途・検索条件から掲載候補を比較し、新着や知られていない有用なものも公平に発見できるようにする。
- **分析 / Analysis:** 配布版の最低Perl、実測、OS、保守、CPANSA、依存元数、標準同梱と出典を比較する。次段階では正確な版の実行時直接依存と推移的依存、版制約、core/非core、XSの根拠を収集し、同じデータをAPIに追加する。
- **長期利用 / Longevity:** 過去と現在の証拠を版・環境別に保存し、長期的な移植・保守判断に使えるようにする。宣言最低要件は動作保証ではない。古さは低品質とは限らず、既知の脆弱性、未確認、期限切れは区別する。将来の安全・保守を保証しない。

Compare alternatives for the same task using verifiable release-specific evidence, not popularity alone. Preserve historical and current observations by exact version and environment, and progressively add resolved runtime dependencies and advisory coverage with explicit unknowns. Integrate maintenance candidates with Open Steward according to the existing evidence rules. The first comparison UI uses existing catalogue evidence; forward and transitive runtime dependencies remain a separate collection milestone.

## 最終目標 / Long-term coverage architecture — #39

[CPAN全体の自動分析基盤 #39](https://github.com/kawamurashingo/cpan-discovery/issues/39)

| レイヤー / Layer | 到達目標 / Milestone |
| --- | --- |
| 重点詳細調査 / Reviewed bilingual catalogue | 100 → 1,000 → 3,000 |
| 自動索引・分析 / Automated index and analysis | 1,000 → 10,000 → all in-scope CPAN distributions |

自動分析は現行CPAN/PAUSE索引またはMetaCPANの配布物を重複排除した母集団に基づく。対象版・出典・確認日・フィールド別収集率・未確認・失敗を記録し、差分更新・キャッシュ・再試行・レート制御で拡張する。版別の直接/推移的依存、逆依存、Perl/OS互換性、CPANSA、テストと保守の根拠を順次追加する。検索・比較・APIは自動収録と詳細レビューを区別し、7指標は重点掲載レイヤーで維持する。全件分析は全件検証済みや安全の保証ではない。

Use a deduplicated, dated current-distribution inventory as the automated coverage denominator. Collect incremental, release-scoped evidence with explicit field coverage, failures and freshness. Separate indexed distributions from reviewed module pages in search and APIs; preserve the seven reviewed-catalogue KPIs. Benchmark search and comparison at 1,000, 10,000 and full inventory scale. Full index coverage is not a safety or runtime compatibility guarantee.

## Development priorities

1. **P0 — Share evidence.** Keep the same version, sources, observation dates and gaps in the bilingual UI and downloadable search results. Check that no private query text is exported.
2. **P0 — Extend coverage with review.** Track release changes and preserve prior evidence under its original version. Publish counts of covered releases and missing observations by field. Never turn a failed fetch into a positive finding.
3. **P1 — Compare environments.** Record declared Perl requirements separately from reported OS/Perl tests. Add sourced Pure Perl and runtime dependency observations, distinguishing direct dependencies from transitive ones and core status by Perl version.
4. **P2 — Validate reuse.** Test whether independent tools can cite the right release, identify gaps and reproduce an example. Consider MCP after validating the JSON workflow.

Recipe counts and comparison targets below remain secondary milestones. Prioritise gaps affecting real selection decisions.

Build a shared, continuously maintained evidence base that helps people and AI tools decide when and how to use Perl for real work. Make the practical value of CPAN discoverable, reproducible and comparable by developers and the tools they use. The first successful script is one step in this broader change. Record execution observations, environments, failures, constraints and adoption reasons so the next reader or tool can reuse that investigation. Coverage counts are milestones; confirmed use of the evidence and appropriate, successful Perl use determine impact.

## Long-term impact targets

These are aspirations, not current results: 100 independently confirmed new Perl adoptions influenced by Discovery; voluntarily documented participation or use across 20 countries; and independent integrations by 10 developer, package-discovery or AI tools. Public evidence, not visits or generated testimonials, decides whether a target has been met.

## First platform release

- 100 reproducible task recipes across 20 practical domains.
- 20 task-level Python/Ruby comparisons or mappings with setup cost, input/output and feature boundaries.
- Automatic checks across three supported stable Perl series on Linux, followed by scoped macOS/Windows evidence.
- A versioned registry that external tools can consume and a repeatable contribution/review workflow.
- Initial community validation through three independent contributors and five publicly confirmable adoption outcomes.

The first release gates are not a claim that global practice has already changed. Track observed progress and unknowns separately.

## Execution and issues

| Phase | Priority | Work |
| --- | --- | --- |
| Foundation | P0 | [#4](https://github.com/kawamurashingo/cpan-discovery/issues/4) Publish a versioned, machine-readable registry of reproducible Perl solutions |
| Foundation | P0 | [#5](https://github.com/kawamurashingo/cpan-discovery/issues/5) Verify Perl recipes automatically across supported stable Perl series |
| Foundation | P0 | [#6](https://github.com/kawamurashingo/cpan-discovery/issues/6) Make evidence-backed recipe contributions reviewable and repeatable |
| Scale and evidence | P1 | [#7](https://github.com/kawamurashingo/cpan-discovery/issues/7) Ship portable runnable recipe projects with fixtures and setup diagnostics |
| Scale and evidence | P1 | [#8](https://github.com/kawamurashingo/cpan-discovery/issues/8) Publish 20 reproducible task comparisons for developers arriving from Python and Ruby |
| Scale and evidence | P1 | [#9](https://github.com/kawamurashingo/cpan-discovery/issues/9) Grow the verified solution catalogue to 100 recipes across 20 practical domains |
| Scale and evidence | P0 | [#10](https://github.com/kawamurashingo/cpan-discovery/issues/10) Refresh compatibility, security and maintenance evidence with explicit provenance |
| Independent impact | P2 | [#11](https://github.com/kawamurashingo/cpan-discovery/issues/11) Establish independent adoption evidence and measure whether developers choose Perl |

Delivered: [durable, source-bound CI evidence (#13)](https://github.com/kawamurashingo/cpan-discovery/issues/13). Delivered: [independent catalogue source checks (#15)](https://github.com/kawamurashingo/cpan-discovery/issues/15), completing the current catalogue refresh foundation under #10. Next: [safe per-version evidence migrations (#17)](https://github.com/kawamurashingo/cpan-discovery/issues/17), alongside portable projects, comparisons and catalogue coverage in #7–#9. Preserve actual observations, failures and per-fact dates before broadening catalogue coverage.

Parent goal and outcome gates: https://github.com/kawamurashingo/cpan-discovery/issues/3.

## Baseline and measurement

The initial catalogue contains three starter recipes in three domains and three module candidates. Existing example checks are scoped to their actual environment; see RECIPE_CHECKS.md and the machine-readable records. A configured CI matrix becomes evidence only after its run succeeds. No independent contributor, country, integration or adoption outcome has yet been recorded through this programme.

Count independently confirmed, successful Perl use influenced by Discovery as the north-star measure. Preserve the source, date, task and scope of every outcome. Collect only voluntary public reports, keep visitor tracking off by default, and obtain explicit authorization before outreach.

## Delivery principles

GitHub is canonical; publish the matching revision to the existing English/Japanese Site. Support embedding Discovery under CPAN Rescue at /discovery/. Use primary sources and scoped checks; distinguish unknowns, stale observations, runtime policy, module compatibility and production evidence. Demonstrate task-specific reasons to choose Perl with fair comparisons. Do not declare a universal language winner.

Human readers and AI tools must be able to trace the same recipe code, execution evidence and limitations. The public registry is the first step toward that shared infrastructure.

