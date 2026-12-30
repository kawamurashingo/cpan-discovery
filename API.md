# Public registry API v1

The registry makes the same task recipes and dated observations available to developers, discovery tools and AI applications. It is a static, versioned JSON API; no key, account or visitor tracking is required.

| Endpoint | Contents |
| --- | --- |
| /api/v1/registry.json | Complete registry, recipes, catalogue observations and interpretation policy |
| /api/v1/execution-evidence.json | Durable CI artifact metadata, source revisions and raw report links |
| /api/v1/execution/reports/ARTIFACT_ID.json | Original report bytes, matching the recorded SHA-256 |
| /api/v1/contract.json | Versioned entry contract, required fields and execution protocols |
| /api/v1/recipes/csv.json | Quoted CSV task record |
| /api/v1/recipes/http.json | HTTP task record |
| /api/v1/recipes/inspect.json | Core data-inspection task record |
| /downloads/read_csv.pl | The exact CSV script shown on the site |
| /downloads/get_page.pl | The exact HTTP script shown on the site |
| /downloads/inspect_data.pl | The exact data-inspection script shown on the site |

The canonical publication base URL is https://cpan-rescue.com/discovery/. For example, request https://cpan-rescue.com/discovery/api/v1/registry.json using an HTTP client and parse its JSON. Recipe paths are also listed in each record's links object, relative to the publication base. Resolve relative links against that base, including the `/discovery/` directory.

The historical standalone Site at https://cpan-discovery.pannakoota.chatgpt.site/ remains available for existing links but is not the current catalogue. Do not combine its records with the canonical registry or use it to measure current catalogue growth. On 2026-12-30 JST both registry URLs returned HTTP 200 and valid schema 1.0.0 JSON; the embedded registry contained 35 distinct module IDs (source revision `7c34d5fa6da5589efaedadec300006a7bd60a138`), while the standalone registry contained 3 (revision `68834722141ddc2505bacd10e9dc9d5c458b3329`). These are dated observations, not fixed catalogue sizes. Verify the returned `sourceRevision` and distinct IDs when comparing new snapshots.

日本語: 現行の公開APIは CPAN Rescue 内の `/discovery/` を基準にしてください。旧独立サイトは既存リンク用であり、現在の掲載数・増加件数の集計には使用しません。

## Contract and provenance

schemaVersion is 1.0.0. Fields may be added within v1; incompatible changes require a new major endpoint. Consumers should ignore unknown fields and reject unsupported schema versions or execution protocols.

sourceRevision identifies the canonical GitHub commit. It is null for an unpinned local export; the exporter never guesses that a local checkout is a published canonical revision. CI and publishing explicitly set CPAN_DISCOVERY_SOURCE_REVISION to the actual checked commit. The legacy catalogue header checkedAt/displayDate/securityDatabase describes the original header, not every current record. Recipe verificationEvidence.checkedAt identifies a separate observation. Do not infer per-record freshness from either.

Each recipe retains the exact code, output, bilingual guidance, source links, runtime dependencies, input kind and execution protocol. The contract is implemented by lib/registry.cjs and published in contract.json. It is a documented domain contract, not a general-purpose JSON Schema validator.

A checked-example record requires a dated source, actual environment, matching scope and the SHA-256 of the checked code. Changing that code invalidates the old example evidence until a new check and record are made. Unverified records remain unverified.

## Scope of the evidence

A successful script-output-v1 check means the complete script produced the expected output from its inline/embedded input in the recorded environment. An http-fixture-v1 check uses loopback 200/503 responses; it does not establish live HTTPS, TLS trust, a full module support matrix or a production workload.

CPANSA observations cover the listed distribution/version and dated snapshot. Apply securityMaxAgeDays to the per-record security checkedAt and database generation time when interpreting a negative match. A missing entry, fetch failure or expired observation is not a clean security audit. Catalogue reverse-dependency counts do not count production deployments or companies.

Python/Ruby mappings are entry points for the same task. They do not establish equivalent APIs or a universal language ranking. Read the task-specific fit and boundary fields before recommending a module.

## Build and verify

Use Node 22+, Python 3 and Perl with the recipe runtime modules. Run node tools/check.cjs to execute every published recipe protocol and the registry/search tests; it writes reports/recipe-checks.json with the measured interpreter/module versions, scope and outcome. Reports from a failed suite never claim successful recipe verification.

Run python3 tools/export_site.py to build the self-contained HTML page plus the JSON endpoints and matching script files. Source data is validated before registry output is written. The test suite checks deterministic exports and exact equality between displayed-source code, JSON records and downloaded script files.

The GitHub Actions workflow verifies the selected Linux Perl series and retains the actual reports as run artifacts. A configured matrix is not itself a successful run; consult its run result and artifacts.

The project source license has not yet been selected. Public availability of the API does not imply an additional license grant.


## Durable execution observations

Each recipe now includes executionEvidence: an assessment with evaluatedAt, exact measured environments, matching-code/runtime checks, original sources, outcomes, freshness and reasons for mismatches. Read [EXECUTION_EVIDENCE.md](EXECUTION_EVIDENCE.md) for the interpretation rules and reference query/import commands. The static API assessment is evaluated at its recorded snapshot time; consumers must re-evaluate recentUntil at their own read time. Failed or unconfirmed observations, historical successes and unknown environments are distinct states.


## Catalogue source checks (0.8 additive fields)

`/api/v1/catalogue-evidence.json` retains source observations. `/api/v1/catalogue/observations/<id>.json` returns one observation and the exported source revision. Catalogue `provenance` has separate `release`, `repository`, `security` and `tests` records with status, retrieval time, source and preserved-record links. The manifest contains selected factual excerpts and original response hashes, not original response bytes or signatures. See [CATALOGUE_EVIDENCE.md](CATALOGUE_EVIDENCE.md).

`catalogue.legacyHeaderScope` explains the retained v1 header. `catalogue.coverage` is an additive, deterministic summary of the selected entries: `total`; per-source retained `observed`, `unavailable`, `missingOrInvalid` counts with the oldest/newest successful retrieval times; and `securityDatabases` grouped by commit and generation date only where a current observed security record matches the listed version, observation ID, source and time. `observedSecurityWithoutMatchingDatabase` is the remaining observed count. The coverage is not a complete history of source attempts. Historical positive findings may stay visible even when the latest refresh was unavailable; they are not renewed by the summary. This is capture coverage, not freshness, test success, or safety. Consumers should still evaluate each fact at their own read time. Empty selections have zero counts and null date ranges.

The optional `adoption.dependencyEvidence` array preserves a declared downstream dependency at a named distribution release, including its runtime requirement and source. It is distinct from `adoption.caseStudies`, which is reserved for sourced production use. The declared requirement is not the installed dependency version or evidence of a company deployment. `adoption.dependents` is the distribution-level count, not a production installation count.

Security uses its own checked time and database generation time; failed refreshes cannot yield a new negative result. An existing positive finding remains visible when refresh fails. CPAN Testers entries carry `distributionVersion`, `grade`, exact Perl/OS/platform, report date and original report URL. They are third-party summary observations, not independently reviewed logs or recipe CI. A two-component Perl query selects reported numeric patches; a three-component query requires the same numeric patch. Explicit release-candidate labels such as `5.30.0 RC2` remain verbatim in the report sample and are included in all-grade totals, but never qualify as a numeric final-version PASS. The UI retains failures and makes newest-report sampling explicit. Re-evaluate freshness at consumer time.

## Search evidence download

Use **Download evidence (JSON)** after filtering. The browser creates `cpan-discovery-evidence.json` locally. This is a selection from the catalogue, separate from the complete registry. Resolve each relative `provenance.*.preservedRecord` with `new URL(record.preservedRecord, snapshot.evidenceBaseUrl)`. The export includes the HTTP(S) publication directory, excluding credentials, query, fragment and page filename. Local files use `https://cpan-rescue.com/discovery/` as a fallback. The host must publish the matching API files. Rendered text and recipe checks are excluded. Selected module names can still reveal interests. Review before sharing.

Read `kind=cpan-discovery-search-evidence` and `schemaVersion=1.0.0` before consuming `modules` in display order. Use `distribution` and `version` together. Compare `perl.minimum` with `perl.tested`. Cite each applicable `provenance` source and retrieval date. The browser clock at search time supplies `evaluatedAt`, not a new source check. Reassess freshness before reuse. Per-release security database metadata takes precedence over the legacy top-level fallback. `legacyHeaderScope` and `coverage` have the same meaning as the registry summary, restricted to the selected entries, not the entire catalogue.

`sourceStatus` records observed, historical or unknown source evidence. `securityStatus` records affected, no-listed, stale or unknown. A recent retrieval does not establish advisory coverage. Missing tests do not imply failure. A PASS does not cover other environments.

Suggested question for an AI assistant: “Which of these releases have a reported PASS for my Perl version and OS? Cite the report and date. List declared-only and unknown cases separately.”
