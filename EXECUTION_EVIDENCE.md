# Reusable execution evidence

The purpose of Discovery is to accumulate checkable reasons for choosing Perl, so a person or AI tool can reuse an investigation instead of starting over. A record states what happened for particular code, input, dependencies and environment. It does not determine which language must win a comparison.

## Preserved observations

The first imported records are the original JSON reports from [CI run 47583512365](https://github.com/kawamurashingo/cpan-discovery/actions/runs/47583512365), tested source adb752b2a0787aa542bad1202231404871b10233.

| Measured Perl | OS / architecture | Recorded examples |
| --- | --- | --- |
| 5.40.5 | linux / x86_64-linux | CSV, loopback HTTP, data inspection |
| 5.42.3 | linux / x86_64-linux | CSV, loopback HTTP, data inspection |
| 5.44.0 | linux / x86_64-linux | CSV, loopback HTTP, data inspection |

Runtime versions were Text::CSV_PP 2.06 and HTTP::Tiny 0.096. Data::Dumper was 2.189 on Perl 5.40.5 and 2.192 on the other two measured interpreters. Those are measurements from the reports, not versions inferred from a job name.

The records are preserved in execution-evidence-data.js, including the original report text and its SHA-256. Static exports reproduce those bytes under /api/v1/execution/reports/. They remain available after the temporary Actions artifact expires. Original run identity, artifact identity, tested source commit and archive/report/script hashes remain traceable.

## What consumers can conclude

A matching observation requires the same script hash, module, execution protocol and pinned CPAN runtime versions as the current recipe. Core module versions are displayed as measured rather than assumed constant across Perl releases.

| Assessment | Meaning |
| --- | --- |
| checked-example | A recent, matching small example passed in the listed environment. |
| historical-only | A matching passing result exists, but it is outside the recent-observation window. |
| not-confirmed | A matching recent suite/run did not confirm success. This does not by itself diagnose a module defect. |
| mixed | Matching recent observations include both success and unconfirmed outcomes. |
| unverified | No qualifying result is available for the current code and requested environment. |

Every observation retains its outcome, applicability, freshness, exact environment, source and reasons for mismatch. Changing the code or pinned runtime cannot silently reuse a previous success. Unconfirmed or mismatching observations are not dropped from the record.

The recent-observation window is 90 days. This is a review policy, not the interpreter support period or a security verdict. An older passing result remains a historical fact. Observations dated after the evaluation time do not qualify as current evidence.

An exact Perl query such as 5.42.2 requires that observed patch version. A series query such as 5.42 selects the actual observed patches in that series, for example 5.42.3. It never establishes that every patch in the series works.

HTTP checks used loopback 200/503 responses. They do not verify public HTTPS, TLS trust, Windows/macOS, a full distribution test suite or production workloads. The module catalogue's broader test-evidence filter remains separate.

## Read the public evidence

- /api/v1/execution-evidence.json lists durable artifacts and their sources.
- /api/v1/execution/reports/ARTIFACT_ID.json returns the original report bytes.
- Each recipe in /api/v1/registry.json and /api/v1/recipes/ID.json includes an executionEvidence assessment.

The JSON API is static. Assessments are evaluated at the recorded import snapshot time and include evaluatedAt and recentUntil. Consumers must re-evaluate freshness against their own clock. The browser view and the reference query tool do that at read time.

From a source checkout, run:

    node tools/query_evidence.cjs --recipe csv --perl 5.42 --os linux
    node tools/query_evidence.cjs --recipe http --at 2027-05-01T00:00:00Z

These read-only queries need Node, not a new CPAN installation or another recipe execution.

## Import another completed run

1. Retrieve and review the original GitHub run metadata and artifact archives through the GitHub API or connector. Verify archive digests when provided. Keep the original report bytes.
2. Prepare a bundle directory with run.json containing id, html_url, head_sha, status and conclusion. Each numeric ARTIFACT_ID.json contains artifactId, artifactName, archiveSha256, reportSha256 and rawReport (the original UTF-8 report text).
3. Run node tools/import_execution_evidence.cjs BUNDLE_DIRECTORY. The importer checks the report hash, commit binding, measured environment and outcome consistency before writing the source record. Re-importing the same artifacts is idempotent; conflicting immutable IDs are rejected.
4. Review the source diff and original upstream run, run node tools/check.cjs with the recipe runtime modules, then export and publish the exact merged commit.

Hashes preserve byte identity and links provide provenance. They are not independent signatures or a security certification. The importer consumes reviewed metadata; it does not authenticate a user-authored provenance claim against GitHub on its own. Failures and unknowns remain valid observations when recorded consistently.

Work tracked in [issue #13](https://github.com/kawamurashingo/cpan-discovery/issues/13), part of the wider provenance work in [#10](https://github.com/kawamurashingo/cpan-discovery/issues/10).

