# CPAN Discovery

[Public registry JSON](https://raw.githubusercontent.com/kawamurashingo/cpan-discovery/registry/api/v1/registry.json) · [Browse the published files](https://github.com/kawamurashingo/cpan-discovery/tree/registry)

After verification passes on main, GitHub Actions publishes the v1 API and matching downloads together on the `registry` branch. No Rescue deployment is needed for data consumers. Resolve record and download paths from `https://raw.githubusercontent.com/kawamurashingo/cpan-discovery/registry/`. For reproducible reads, replace `registry` with a **publication branch commit**. The JSON field `sourceRevision` points to the separate source commit on main.

The Rescue search pages, card run ledger and legacy `/discovery/api/v1/registry.json` remain snapshots of the last site deployment. Compare revisions before combining them. To retry publication, run the verification workflow on main. Never edit generated data by hand.

Help people and AI choose Perl modules by checking exact releases, environment-specific tests and dated sources. Compare the evidence in English or Japanese and download the filtered results as JSON. See [how to interpret an export](API.md#search-evidence-download).

人とAIが、対象環境に合うPerlモジュールを根拠付きで選べるようにします。検索結果のJSONには、対象バージョン、出典、確認日時、未確認の項目が含まれます。

**AIを使って、人がAIに依存しすぎずにソフトウェアを選び、保守できる基盤を作る。** 版ごとの動作実績と出典を、人とAIの両方が確認できるようにします。

[目標と進捗](https://cpan-rescue.com/discovery/?lang=ja#goals-ja) · [Goals and progress](https://cpan-rescue.com/discovery/?lang=en#goals-en) · [Seven measures / 7指標](ROADMAP.md) · [Weekly review #33](https://github.com/kawamurashingo/cpan-discovery/issues/33)

## Goal and issue management

[Global goal and tracked issues](https://github.com/kawamurashingo/cpan-discovery/issues/3) · [Roadmap](ROADMAP.md) · [Contribution guide](CONTRIBUTING.md) · [Registry API](API.md)

Build a shared, continuously maintained evidence base that helps people and AI tools decide when and how to use Perl for real work. The initial platform gates are 100 recipes across 20 domains and 20 task comparisons; long-term impact targets are documented separately and are not current adoption claims. Work is prioritised and accepted through the linked issues.

## Preview

Open `index.html` in a browser. No dependencies or build step. English is the default; Japanese is available via the language switch. Search filters the displayed candidates by purpose, bilingual keywords, Perl requirements, dated security evidence, maintenance signals and adoption evidence. Filtered URLs can be bookmarked or shared. Catalogue entries remain documentation-based previews. The separate starter recipes have scoped execution checks described in RECIPE_CHECKS.md. Catalogue facts now carry independent source checks; see [catalogue evidence](CATALOGUE_EVIDENCE.md).

## Public website

[Discovery within CPAN Rescue](https://cpan-rescue.com/discovery/)

This is the active publication target. Since 2026-12-25 (JST), Discovery is served under `/discovery/` on the same CPAN Rescue domain. Continue to update the catalogue in this repository; the Rescue Site hosts the generated copy. The former standalone Site remains accessible for existing links but is not the target for routine updates.

### Original standalone publication (historical)

[CPAN Discovery](https://cpan-rescue.com/discovery/)

Published on 2026-12-06 (JST) as a public, independent ChatGPT Site using the standard Sites URL. English is the default; Japanese switching and module search were verified in the published site. At that time CPAN Rescue was a separate site. The 0.8 catalogue source checks, public JSON and reported-PASS filtering were published and checked in English and Japanese at the public URL on 2026-12-06 (JST).

- Website source commit: [`68834722141ddc2505bacd10e9dc9d5c458b3329`](https://github.com/kawamurashingo/cpan-discovery/commit/68834722141ddc2505bacd10e9dc9d5c458b3329)
- Sites project ID: `appgprj_6b149139cfa4819180d6681904dda0a7`
- Sites saved version: `appgprj_6b149139cfa4819180d6681904dda0a7~appgver_a3713b508060819188d711a6a4f4b615`

Publication verification: 38 local tests passed; all three Linux Perl matrix jobs passed in [the reviewed CI run](https://github.com/kawamurashingo/cpan-discovery/actions/runs/47610699582). The 12 per-fact source records and all-grade CPAN Testers counts were verified in the published API and bilingual UI. The published registry identifies the website source commit above. The retained example reports record actual Perl 5.40.5, 5.42.3 and 5.44.0; HTTP checks cover loopback fixtures. See [completed catalogue increment #15](https://github.com/kawamurashingo/cpan-discovery/issues/15) and [the earlier CI increment #13](https://github.com/kawamurashingo/cpan-discovery/issues/13).

## Publish with ChatGPT Sites

GitHub is the canonical source and revision history. ChatGPT Sites hosts the public site, not GitHub Pages. Publish Discovery to the existing **CPAN Rescue** Site at `https://cpan-rescue.com/discovery/`; do not deploy routine updates to the historical standalone project. Verify that the selected Rescue Site owns the live domain before making changes.

1. Check out the reviewed Discovery commit. Run the pinned recipe and registry checks below, then run `python3 tools/export_site.py` from the repository root (Node 22+ and Python 3). The export creates self-contained `dist/index.html`, API records under `dist/api/v1/`, matching scripts under `dist/downloads/`, module HTML/JSON evidence pages, `sitemap.xml` and `llms.txt`. Exporting does not publish.
2. In the deployment checkout of the existing Rescue Site, use its `scripts/embed-discovery.py` with that verified Discovery source checkout and full Git commit SHA. It generates the Discovery tree under `dist/discovery/`, including navigation/back links and shared analytics. Preserve the remainder of Rescue's `dist/` (including existing release/download routes and root crawl assets); do not replace the whole Site with Discovery's standalone export. Coordinate with any concurrently scheduled Rescue publication.
3. Preview and publish the Rescue Site through the supported Sites publishing workflow. Confirm the published URL and source revision before recording a new deployment.

After publication, verify the following on the live domain rather than only the local export:

- `/discovery/`: English default, Japanese switch, representative searches and expected searchable module count.
- `/discovery/api/v1/registry.json`: `sourceRevision`, catalogue count and recipe records match the reviewed commit.
- `/discovery/downloads/read_csv.pl`, `/discovery/modules/HTTP-Tiny/`, and `/discovery/modules/HTTP-Tiny/evidence.json`: successful retrieval and matching reviewed content.
- `/discovery/sitemap.xml` and `/discovery/llms.txt`: current module URLs under `/discovery/`.
- Rescue landing/navigation and existing release download routes remain intact; check the filename-safe release download page and verify the underlying release archive's SHA-256. Confirm shared analytics configuration is preserved without sending synthetic analytics events.

Record the verified Discovery source SHA and live URL; documentation-only commits may follow without changing the deployed page. Do not change CPAN publication, permissions, custom domain or the historical standalone Site as a side effect.

## Refresh catalogue evidence

[Catalogue evidence guide](CATALOGUE_EVIDENCE.md) documents the read-only collector, review-only importer, per-fact timestamps, preserved factual excerpts, unavailable states and request policy. The public JSON includes the same source checks as the English/Japanese cards. Partial refreshes do not renew unrelated evidence.

## Reuse the evidence

[Execution evidence guide](EXECUTION_EVIDENCE.md) explains the durable CI snapshots, exact measured versions, matching-code requirements and historical/unknown states. The public registry includes per-recipe observations, source links and assessment times. The browser re-evaluates those observations at read time.

For example, run `node tools/query_evidence.cjs --recipe csv --perl 5.42 --os linux` to inspect matching recorded patch versions without installing modules or running the example again. The query selects observations; it does not promise support for an entire Perl series.

## Start with a task, Python or Ruby

The home page leads with three complete Perl starter scripts: quoted CSV parsing, an HTTP GET, and data inspection using core Data::Dumper. Visitors can start with a task or familiar Python/Ruby names, copy or download the script, view its output, and see project-local installation/run commands. Each recipe explains where it fits and links to documentation and the relevant catalogue candidate. Shared recipe links preserve language, origin and recipe selection.

This is task guidance, not a claim of API equivalence or universal language superiority. Python/Ruby names are also searchable aliases; exact familiar names rank ahead of partial module-name matches. Existing compatibility, vulnerability, maintenance and adoption filters remain available. Advanced evidence is progressively disclosed so a visitor can try a useful example first.

- `recipes.js`: the single source for recipe code, commands, bilingual text and illustrative output.
- `onramp.js`: accessible task/origin controls, clipboard feedback, script download and sharing.
- `RECIPE_CHECKS.md`: exact local checks and their limits.

Run the execution checks with Perl, Text::CSV_PP 2.06 and HTTP::Tiny 0.096 available:

```sh
cpanm --local-lib-contained ./local Text::CSV@2.06 HTTP::Tiny@0.096
PERL5LIB=local/lib/perl5 node tools/check.cjs
```

The check runner validates every published execution protocol and writes `reports/recipe-checks.json` with actual versions and scope. GitHub Actions runs the Linux matrix for Perl 5.40, 5.42 and 5.44 with pinned actions; consult its result rather than treating configuration as success.

The HTTP execution check uses a local fixture; it does not contact the public HTTPS example. The site does not execute Perl in the browser. The existing catalogue test-evidence filter continues to require sourced module/environment records; a starter recipe check is not imported as a comprehensive compatibility result.

## Search and evidence

- `index.html`: equivalent English/Japanese editorial cards and accessible filter controls.
- `catalog.js`: one structured evidence snapshot, shared across both languages.
- `app.js`: search, version comparison, evidence filters, sorting and URL state. No network requests are made while filtering.
- `tests/search.test.cjs`: behavior and evidence-boundary regression tests; run `node --test tests/search.test.cjs`.
- `RESEARCH.md`: sources, scope and update procedure for the initial evidence snapshot.

Search accepts module names, Japanese/English use cases, full-width characters and recorded CVE IDs. Filters combine with AND; keywords can use all-word or any-word matching. Empty states offer changes that actually produce results. English is the default for new visitors; shared URLs explicitly preserve language and all search conditions.

Perl filters distinguish declared minimums from sourced test records for a Perl series. Captured CPAN Testers summaries now record exact distribution versions, environments and all-grade counts; original logs are not independently reviewed here. These summaries do not establish a comprehensive support matrix. No production case studies are currently stored; starter recipe checks remain separate. Missing evidence never satisfies a confirmed-evidence filter. CPANSA checks are tied to the listed distribution version; no matching record is not a safety guarantee or a dependency audit, and the negative result requires both source retrieval and database generation within 30 days. Release/commit recency is an observable signal, not an automatic maintained/unmaintained label. Reverse-dependency counts are distribution-level snapshots, not company or production-installation counts.

## Maintenance

Research every six hours (00:00, 06:00, 12:00 and 18:00 JST); update the matching English and Japanese cards in `index.html`, refresh the evidence in `catalog.js` with primary source links and dates, and record changes in `CHANGELOG.md`. Run the registry/search/recipe checks and export after changes. Follow `EDITORIAL.md`. Retain previous entries unless a documented correction requires revision. Use a pull request for substantial changes. No official CPAN endorsement is implied.

The source license is not yet selected; confirm licensing before accepting external contributions.
