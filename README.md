# CPAN Discovery

Find great modules, not just popular ones. An independent bilingual editorial project and sister initiative to [CPAN Rescue](https://cpan-rescue.com/).

## Preview

Open `index.html` in a browser. No dependencies or build step. English is the default; Japanese is available via the language switch. Search filters the displayed candidates by purpose, bilingual keywords, Perl requirements, dated security evidence, maintenance signals and adoption evidence. Filtered URLs can be bookmarked or shared. Initial entries are documentation-based previews, not verified recommendations.

## Public website

[CPAN Discovery](https://cpan-discovery.pannakoota.chatgpt.site/)

Published on 2026-12-06 (JST) as a public, independent ChatGPT Site using the standard Sites URL. English is the default; Japanese switching and module search were verified in the published site. CPAN Rescue remains a separate site.

- Website source commit: [`0b4dc5b2ce0960b03ee2df19f72d854e9d08e312`](https://github.com/kawamurashingo/cpan-discovery/commit/0b4dc5b2ce0960b03ee2df19f72d854e9d08e312)
- Sites project ID: `appgprj_6b149139cfa4819180d6681904dda0a7`
- Sites saved version: `appgprj_6b149139cfa4819180d6681904dda0a7~appgver_7a28a75d8ebc81918e60d4aa0ae5a081`

## Publish with ChatGPT Sites

GitHub is the canonical source and revision history. The requested public host is ChatGPT Sites, not GitHub Pages. Deploy the HTML, CSS and JavaScript from the same Git commit to a separate CPAN Discovery Site, verify the bilingual content and search, and record the public URL and deployed commit once verified. Do not modify the CPAN Rescue site or configure a custom domain without a domain decision. The public URL and deployed website source commit are recorded above. Documentation-only commits may follow that source commit without changing the deployed page.

For a self-contained HTML export, run `python3 tools/export_site.py` from the repository root. The output is `dist/index.html`. Deploy the generated `dist/index.html` through the supported Sites publishing workflow; the script does not publish anything. Set `.openai/hosting.json` in the deployment checkout to the existing Sites project ID above and `static.directory` to `dist`. Keep GitHub as the canonical source; Sites stores a deployment copy. Verify the resulting site in the browser before recording a new deployment.

## Search and evidence

- `index.html`: equivalent English/Japanese editorial cards and accessible filter controls.
- `catalog.js`: one structured evidence snapshot, shared across both languages.
- `app.js`: search, version comparison, evidence filters, sorting and URL state. No network requests are made while filtering.
- `tests/search.test.cjs`: behavior and evidence-boundary regression tests; run `node --test tests/search.test.cjs`.
- `RESEARCH.md`: sources, scope and update procedure for the initial evidence snapshot.

Search accepts module names, Japanese/English use cases, full-width characters and recorded CVE IDs. Filters combine with AND; keywords can use all-word or any-word matching. Empty states offer changes that actually produce results. English is the default for new visitors; shared URLs explicitly preserve language and all search conditions.

Perl filters distinguish declared minimums from sourced test records for a Perl series. No verified test records or production case studies are currently stored. Missing evidence never satisfies a confirmed-evidence filter. CPANSA checks are tied to the listed distribution version; no matching record is not a safety guarantee or a dependency audit, and the negative result expires after 30 days. Release/commit recency is an observable signal, not an automatic maintained/unmaintained label. Reverse-dependency counts are distribution-level snapshots, not company or production-installation counts.

## Maintenance

Research weekly; update the matching English and Japanese cards in `index.html`, refresh the evidence in `catalog.js` with primary source links and dates, and record changes in `CHANGELOG.md`. Run the search tests and export after changes. Follow `EDITORIAL.md`. Retain previous entries unless a documented correction requires revision. Use a pull request for substantial changes. No official CPAN endorsement is implied.

The source license is not yet selected; confirm licensing before accepting external contributions.
