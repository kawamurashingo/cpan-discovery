# Evidence snapshot: 2026-12-06 (JST)

This is a dated lookup of the three published candidates, not an automated audit of a visitor's environment. Filtering runs locally from `catalog.js`; no live CPAN data or vulnerability feed is fetched by the page.

| Candidate | Listed distribution version | Minimum Perl and basis | Release date (UTC) | Latest repository commit observed | MetaCPAN dependent distributions |
| --- | --- | --- | --- | --- | --- |
| Data::Printer | Data-Printer 1.002001 | 5.8.0, author README | 2024-01-22 | 2024-07-30 | 201 |
| Text::CSV_PP | Text-CSV 2.06 | 5.6.1, release META.json | 2025-03-02 | 2026-08-03 | 182 |
| HTTP::Tiny | HTTP-Tiny 0.096 | 5.6.0, release META.json | 2026-06-08 | 2026-06-08 | 543 |

All three repositories were non-archived at lookup. Dates and counts are observations; they do not establish maintenance quality. Dependency counts refer to distributions, may include build/test dependencies, and do not count companies or production installations. Text-CSV's count does not establish use of its Pure Perl backend.

## Primary sources

| Evidence | Data::Printer | Text::CSV_PP / Text-CSV | HTTP::Tiny |
| --- | --- | --- | --- |
| Minimum Perl | [README](https://metacpan.org/release/GARU/Data-Printer-1.002001/view/README.md) | [META.json](https://metacpan.org/release/ISHIGAKI/Text-CSV-2.06/source/META.json) | [META.json](https://metacpan.org/release/HAARG/HTTP-Tiny-0.096/source/META.json) |
| Listed release | [MetaCPAN](https://metacpan.org/release/GARU/Data-Printer-1.002001) | [MetaCPAN](https://metacpan.org/release/ISHIGAKI/Text-CSV-2.06) | [MetaCPAN](https://metacpan.org/release/HAARG/HTTP-Tiny-0.096) |
| Repository commit | [379f0ce](https://github.com/garu/Data-Printer/commit/379f0cecc3c1ec0bfb10b38b780f940bb2865c66) | [d34affb](https://github.com/makamaka/Text-CSV/commit/d34affb754f0a059306c761b076b5580c5d2f887) | [980e0a0](https://github.com/Perl-Toolchain-Gang/HTTP-Tiny/commit/980e0a070e5db6afff865a7e2f8ed0e46b02cbd4) |
| Dependent distributions | [MetaCPAN](https://metacpan.org/dist/Data-Printer/requires) | [MetaCPAN](https://metacpan.org/dist/Text-CSV/requires) | [MetaCPAN](https://metacpan.org/dist/HTTP-Tiny/requires) |

Data-Printer's release metadata does not declare a Perl runtime minimum; the 5.8 minimum shown here comes from its author documentation. The numeric Perl constraints in Text-CSV and HTTP-Tiny metadata are displayed in dotted version notation (`5.006001` becomes `5.6.1`; `5.006` becomes `5.6.0`). No maximum supported Perl version or independently verified Perl/OS test matrix is established by these facts.

## Vulnerability lookup

Database: [CPANSA at 10e9cb70a7048b5a8183545471a0b281ea4b2649](https://github.com/briandfoy/cpan-security-advisory/tree/10e9cb70a7048b5a8183545471a0b281ea4b2649/cpansa), database commit dated 2026-12-01. Lookup time: 2026-12-05T22:45:36Z (2026-12-06 JST).

- No exact `Data-Printer` or `Text-CSV` advisory entry was present in the 432-file directory listing. This means no matching entry in this snapshot; it is not a proof of no vulnerabilities. `Text-CSV_XS` is a separate distribution and its records were not assigned to `Text::CSV_PP`.
- The [HTTP-Tiny record](https://github.com/briandfoy/cpan-security-advisory/blob/10e9cb70a7048b5a8183545471a0b281ea4b2649/cpansa/CPANSA-HTTP-Tiny.yml) contains five historical advisory ranges. The listed 0.096 release is outside all five `<` ranges: 0.083, 0.059, 0.039, 0.093 and 0.095. CVE identifiers remain searchable to expose this history.
- Dependencies, OS package backports, local installations and configuration were not audited. The negative-match filter expires after 30 days. Changing the listed module version invalidates its previous review unless that version is separately checked.

## Adoption and tests

[Perldoc for Perl 5.42.0](https://perldoc.perl.org/5.42.0/HTTP::Tiny) documents bundled HTTP::Tiny 0.090. This is evidence of core inclusion for the module; it is **not** the 0.096 CPAN release in this catalogue, and its security state must be assessed separately.

No independently verified Perl-series/OS test records or sourced production case studies are stored yet. Those filters intentionally return no candidates. MetaCPAN/CPAN Testers links alone are not imported as verified execution records.

## Refresh procedure

1. Pin and inspect the listed release metadata/docs and upstream repository head. Record source links and observable dates; preserve unknowns.
2. Refresh the exact distribution names against a pinned CPANSA snapshot. Compare every affected range with the listed version. Record known and affected advisory IDs separately; do not audit dependencies implicitly.
3. Refresh MetaCPAN's distribution-level dependent counts. Add a core-inclusion or production case-study record only with its own primary source and exact scope.
4. Add test records only after reviewing a specific report or running a reproducible test; record `version`, `source`, and available OS/architecture details. Tests on one series do not prove all versions or platforms.
5. Refresh the complete snapshot before advancing its common `checkedAt` and `displayDate`; preserve a dated changelog entry. Run `node --test tests/search.test.cjs`, export with `python3 tools/export_site.py`, and verify both languages and shared URLs before publication.
