# Editorial policy / 編集方針

- Select by usefulness, documentation, portability, testing, maintenance and adoption as separate dimensions, not a universal quality score.
- Categories: Hidden Gems, Rising Stars, Lightweight, Reliable Classics, Alternatives.
- At 06:00 and 18:00 JST, address review feedback and prepare evidence. At 12:00 and 21:00 JST, publish verified batches. Follow the [publication plan](ROADMAP.md) and #33. Never publish weak candidates to fill a quota.
- Each entry: distribution and module, use case, release/version and evidence date, practical example, caveats, primary source links, evidence status, conflicts of interest.
- Distinguish documentation review, CPAN Testers reports and locally executed tests. Never claim that a code sample ran unless it was executed.
- Age, low popularity and unavailable metrics are not defects on their own. Avoid unsupported negative judgments.
- Check versions and relevant security notices. Verify evidence before publication. Correct errors transparently, record dates, preserve history.
- Maintain equivalent English and Japanese content. Separate personal projects from impartial editorial evaluation. Disclose conflicts.
- This is not official CPAN certification.

## Structured search evidence

- Record facts once in `catalog.js`; do not assign a universal trust/quality score.
- Minimum Perl requirements must name their basis (release metadata or author documentation). A minimum does not establish a tested environment, upper supported version or interpreter security support.
- Verified Perl-series test filters require a sourced record with `version`, `source` and, when available, `os`/`architecture`. Report the observed scope without extrapolating to other platforms.
- Security evidence must identify the exact distribution/version, database commit, lookup time, advisory ranges and affected IDs. A missing distribution entry is not a clean security audit. Do not inherit Text-CSV_XS advisories into Text-CSV or silently apply CPAN results to OS-bundled versions.
- Store unknowns as `null`, `status: "unknown"`, or an empty verified-evidence list. Never interpret unknown values as false, zero incidents or confirmed compatibility. Negative CPANSA results become expired after 30 days without a fresh review.
- Record release and commit dates independently. Do not infer abandonment from age or promise active maintenance from a non-archived repository.
- Separate reverse dependencies, Perl-core inclusion and sourced production case studies. CPAN dependency counts do not establish the backend used, number of companies or production installations.
- Update `checkedAt`, `displayDate`, source links and evidence together only after refreshing every fact in the snapshot. Keep dated history in `CHANGELOG.md`.

## Help visitors choose Perl for a real task

- Lead with a concrete problem, a complete script, its input/output and the commands needed to try it. Explain the setup cost and where the module is useful.
- Map familiar Python/Ruby names to starting points for the same task. Do not imply interchangeable APIs, identical feature sets or measured superiority without a reproducible comparison.
- Present specific benefits such as core inclusion or a Pure Perl parser with primary documentation. Do not generalize those benefits to every CPAN module or every deployment environment.
- Keep one recipe source for displayed/copied/downloaded code and execution checks. Publish the interpreter, module versions and the exact test scope; separate fixtures and example output from live service results.
- Preserve the dated catalogue evidence and its unknown states. A successful small recipe is not a full test suite, support matrix, security review or production case study.

## Adoption and disclosure / 利用実績と公表

Prioritize widely used distributions. Compare [River](https://metacpan.github.io/metacpan-river/river.json) immediate counts, distinguish build/test from runtime use, and check downstream packaging and actual use where possible. Record the snapshot date. Count each distribution once. Neither dependency counts nor CPAN Testers reports measure people.

Before submitting public changes, check release identity and integrity, CPANSA and official fixes against the exact version, and known dependency versions separately. Record dates, limits and unresolved questions. These checks do not constitute certification.

Keep undisclosed concerns out of public commits, PRs, issue trackers, logs and deployments. Follow [CPANSec coordinated disclosure](https://security.metacpan.org/docs/report.html) privately. Confirm reporting and wait for authorized disclosure or an official announcement before publishing affected details. Link existing public reports without duplicate submissions.

利用実績を優先し、配布版と依存先の公開勧告を別々に確認します。未公表の問題は非公開で調整し、公開可能になってから対象版、対応策、公式情報を掲載します。
