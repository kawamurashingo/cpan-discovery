# CPAN Discovery: make Perl a first choice

目標：Python・Rubyで探し始めた開発者が、実際の課題でPerlを積極的に選ぶ流れを世界に作る。

Build a global, evidence-backed selection and execution platform for Perl. Make the practical value of CPAN discoverable, reproducible and comparable by developers and the tools they use. The first successful script is one step in this broader change.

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
| Scale and evidence | P1 | [#10](https://github.com/kawamurashingo/cpan-discovery/issues/10) Refresh compatibility, security and maintenance evidence with explicit provenance |
| Independent impact | P2 | [#11](https://github.com/kawamurashingo/cpan-discovery/issues/11) Establish independent adoption evidence and measure whether developers choose Perl |

Parent goal and outcome gates: https://github.com/kawamurashingo/cpan-discovery/issues/3.

## Baseline and measurement

The initial catalogue contains three starter recipes in three domains and three module candidates. Existing example checks are scoped to their actual environment; see RECIPE_CHECKS.md and the machine-readable records. A configured CI matrix becomes evidence only after its run succeeds. No independent contributor, country, integration or adoption outcome has yet been recorded through this programme.

Count independently confirmed, successful Perl use influenced by Discovery as the north-star measure. Preserve the source, date, task and scope of every outcome. Collect only voluntary public reports, keep visitor tracking off by default, and obtain explicit authorization before outreach.

## Delivery principles

GitHub is canonical; publish the matching revision to the existing English/Japanese Site. Keep CPAN Rescue separate. Use primary sources and scoped checks; distinguish unknowns, stale observations, runtime policy, module compatibility and production evidence. Demonstrate task-specific reasons to choose Perl with fair comparisons. Do not declare a universal language winner.

Human readers and AI tools must be able to trace the same recipe code, execution evidence and limitations. The public registry is the first step toward that shared infrastructure.

