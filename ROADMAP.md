# CPAN Discovery — evidence for choosing Perl modules

**人とAIが、知名度に左右されず、対象環境で使えるPerlモジュールを根拠付きで選べるようにする。**

優先するのは、特定の版について「何が確認できたか」「何が分からないか」「どこで再確認できるか」に答えること。作者自身の作品にも同じ基準を適用する。古い環境での成功例も残し、今の版に当てはまるかを区別する。

## 人とAIが同じ根拠を確かめられる選定基盤 / Evidence for people and AI

AIを使って、人間がAIに依存しすぎずにソフトウェアを選び、使い、保守できる基盤を作る。AIの提案を検証する人が、対象のPerl・OS・依存関係、実行例、版ごとの履歴と一次資料を自分で確認できるようにする。コードと証拠を手元に保存し、外部サービスが使えない環境でも判断できるようにする。

Use AI to help people remain independent of it. A developer should be able to verify an AI suggestion, compare environments and alternatives, run an example, and keep the evidence offline. Tools should consume the same dated, version-specific observations a reader can inspect.

[目標と進捗](https://cpan-rescue.com/discovery/?lang=ja#goals-ja) · [Live progress](https://cpan-rescue.com/discovery/?lang=en#goals-en) · [Weekly tracker #33](https://github.com/kawamurashingo/cpan-discovery/issues/33)

| 指標 / Measure | 初期目標 / Target | Count only |
| --- | --- | --- |
| 掲載 / Catalogue | 1,000 | Unique published module names, separate from recipes (#30) |
| 掲載例の実行 / Example checks | 100% | Current card snippet with matching source hash and verified output on a recorded environment. Also report exact listed module versions separately. |
| テスト取得 / Test coverage | ≥95% | Listed distribution versions with a nonempty CPAN Testers result retrieved within 90 days, including failures |
| 脆弱性照合 / Advisory coverage | 100% | Version-specific CPANSA checks with both check and database within 30 days, including affected releases. Unknown and expired checks do not count. |
| OSの広がり / OS breadth | ≥10 | Distinct normalized OS families with a sourced PASS in the above test sample across the catalogue. Exclude ambiguous labels. |
| 今週の発見 / Weekly discoveries | 140 per week | Unique, newly published, sourced write-ups with examples. Count translations once, Monday–Sunday JST. |
| APIの外部利用 / External integrations | 10 | Independent projects with public evidence of API use. Exclude self-use and raw hits (#11). |

2026年12月29日から毎日0時・6時・12時・18時（日本時間）に調査を開始する。1回5件を目安に、50件（2026年12月30日）と100件（2027年1月2日）は途中経過とし、最終掲載目標を1,000件とする。1日20件の純増なら掲載20件から残り980件、約49日が目安。実際の到達時期は検証・公開の結果による。各回で未取得の根拠を再調査し、既存の誤りや脆弱性情報を優先して訂正する。具体的な用途、動く例、注意点を添えて新しい発見を紹介する。件数を満たすために根拠の薄い候補を掲載しない。前週差、分母、確認日、未確認項目と次の対応を報告する。

Starting 29 December 2026, reviews begin every six hours at 00:00, 06:00, 12:00 and 18:00 JST. At five additions per review, the interim checkpoints are 50 modules by 30 December 2026 and 100 by 2 January 2027; the catalogue target is 1,000 unique modules. At 20 net additions per day, moving from 20 to 1,000 takes about 49 days, subject to verification and publication. Each time, refresh missing evidence, review advisories and corrections, and select useful discoveries. Publish denominators, dates, gaps, changes since the previous review and the next action. Keep prior observations when a release changes (#17). Missing evidence is not a failure. These are coverage goals, not quality scores or security guarantees.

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

