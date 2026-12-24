# CPAN Discovery — evidence for choosing Perl modules

**人とAIが、知名度に左右されず、対象環境で使えるPerlモジュールを根拠付きで選べるようにする。**

優先するのは、特定の版について「何が確認できたか」「何が分からないか」「どこで再確認できるか」に答えること。作者自身の作品にも同じ基準を適用する。古い環境での成功例も残し、今の版に当てはまるかを区別する。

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

