# Refreshing catalogue evidence

Discovery keeps four source checks separate for each listed distribution version: release metadata, repository activity, CPANSA lookup and CPAN Testers summaries. Each has its own retrieval time, status, source URLs, upstream response SHA-256 hashes and preserved factual record. Recipe CI remains a different evidence type.

## Read the published data

- `/api/v1/registry.json`: current catalogue facts with per-fact `provenance`, plus the separate recipes and CI evidence.
- `/api/v1/catalogue-evidence.json`: the append-only observation history, including unavailable responses.
- `/api/v1/catalogue/observations/<id>.json`: one observation, its exact listed distribution/version, source identities and hash-checked factual excerpt.

An observation ID hashes its complete stored content except the ID itself. `dataSha256` hashes the JSON serialization of its selected facts. `sources[].sha256` hashes the original UTF-8 response consumed by the importer. These hashes detect accidental changes; they are not an upstream signature or a third-party certification. Reviewers remain responsible for checking the pinned sources and interpretation.

The stored records are **selected factual excerpts**, not original response bytes. CPANSA preserves the complete distribution-name index and all advisory identifiers/ranges for the exact target. CPAN Testers preserves counts for the complete returned response and the newest 60 summaries of all grades, without reporter names/emails. Fetch the recorded source again and compare the upstream hash to verify an unchanged response. Mutable API responses may change after capture; their original full bytes are not retained. The separate CI report endpoint does preserve original bytes.

## Capture, review, apply

Use Node 22+ from the repository root. Choose a new absolute path outside the repository for each capture:

```sh
node tools/collect_catalogue.cjs /tmp/discovery-review-20261206.json
node tools/import_catalogue.cjs /tmp/discovery-review-20261206.json
# Inspect provider outcomes, source excerpts, versions and limitations first.
node tools/import_catalogue.cjs /tmp/discovery-review-20261206.json --apply
PERL5LIB=local/lib/perl5 node tools/check.cjs
python3 tools/export_site.py
```

Collection only writes the review bundle. Import is review-only by default; `--apply` updates `catalog.js` and `catalogue-evidence.json`. It rejects raw hash/source/identity/time mismatches before writing. Malformed JSON, non-200 responses and semantically unrelated source data become explicit unavailable observations. Re-importing an identical capture is idempotent. Previous observations remain in the manifest. Commit and review the resulting diff through a PR; deploy the exact merged source with its registry revision.

This increment targets the existing catalogue identities and listed versions. Changing a listed version requires a reviewed evidence migration; old observations must not be deleted or silently assigned to the new version. Do not automatically update recipe runtime pins from release metadata.

## Request policy

The collector uses 14 sequential public read-only requests for the current three candidates: one CPANSA head resolution, one pinned generated database response, and one exact-release response, two repository responses and one bounded CPAN Testers query per candidate. The shared database download is reused. Requests identify Discovery, follow no redirects, have a 20-second timeout and an 8 MiB response cap. There are no automatic retries or authenticated requests. Respect upstream errors and rate limits; an unavailable source is not a negative advisory result. Failure to resolve the current CPANSA head stops capture without selecting an old fallback.

The intended review cadence is weekly and before adopting a changed listed version. No scheduled write or publication is enabled by these commands. CPAN Testers queries cover the preceding 90 days; source checks expire after 30 days, or 90 days for report captures. Confirm the upstream policies before expanding volume or scheduling writes. [MetaCPAN asks API clients to be polite](https://github.com/metacpan/metacpan-api/blob/master/docs/API-docs.md#being-polite); [CPAN Testers documents its exact-distribution/version summaries and report IDs](https://api.cpantesters.org/).

## Interpretation and freshness

| Evidence | Meaning | Boundary |
| --- | --- | --- |
| Exact release | Release date and an explicitly declared runtime Perl minimum | An absent declaration does not erase a separately dated author-documentation minimum; it establishes no supported maximum |
| Repository | Observed archived flag and latest default-branch commit | Commit frequency alone does not establish maintenance quality |
| CPANSA | Exact distribution and listed-version range comparison in a pinned generated database | Dependencies, backports, configuration and local installations are not audited |
| CPAN Testers | Third-party reported distribution outcomes with exact Perl, OS, platform, timestamp and report GUID | Original logs are not independently reviewed here; summaries do not prove every backend, patch or production workload |
| Recipe CI | Execution of the exact small recipe under its recorded protocol | Separate from distribution reports; HTTP currently uses loopback fixtures |

Security negatives require both the retrieval time and database generation time within 30 days. Reading the same old database again cannot renew the negative result. Unsupported version expressions, future dates, missing sources, failed refreshes or a changed listed version remain unknown. Supported range expressions use Perl decimal/dotted version ordering, with comma conjunctions and alternative array entries; unsupported expressions are never guessed. Confirmed positive findings remain visible when old or when refresh fails.

On refresh failure, keep previous successful facts with their original date and attach the failed attempt to that provider. Do not renew unrelated facts when one provider succeeds. Legacy dependency counts, core-inclusion notes and author-documentation checks keep their original dates; this collector does not refresh them.

The reported-PASS filter requires an observed report capture within 90 days and a PASS for the listed distribution version. `5.42` selects actual reported patches in that series; `5.42.3` requires exactly that patch. An explicitly reported release candidate such as `5.30.0 RC2` is retained verbatim in the sample and included in counts, but does not qualify for the numeric-version PASS filter (including the unqualified filter). Missing or otherwise unrecognized environments still fail the observation rather than being guessed. A matching PASS does not erase FAIL/NA/UNKNOWN reports. Counts are for the captured query response; newest-report sampling is explicit. Text-CSV distribution reports do not establish every Text::CSV_PP backend/configuration. Perl's own maintenance policy is separate from these module observations.

## Sources and regression checks

Primary sources are the [MetaCPAN API](https://github.com/metacpan/metacpan-api/blob/master/docs/API-docs.md), [GitHub repository/commit API](https://docs.github.com/en/rest/repos/repos), [CPANSA generated database](https://github.com/briandfoy/cpan-security-advisory) and [CPAN Testers API](https://api.cpantesters.org/). CPANSA's generated-from commit and generation timestamp are preserved separately from the pinned repository commit containing the JSON.

`tests/catalogue.test.cjs` covers version ordering, distribution/version isolation, old databases, partial refreshes, positive-finding retention, failures, raw hashes, unexpected URLs, future times, exact-patch matching, non-PASS outcomes, sampling, idempotency, tampering and review-only command behavior. Registry validation recomputes catalogue facts from the preserved observations before exporting.
