# Contributing to CPAN Discovery

We are building a shared basis for choosing Perl for modern, practical work. The goal and outcome gates are tracked in [the global roadmap](https://github.com/kawamurashingo/cpan-discovery/issues/3). Start with an existing issue or a recipe proposal before a large change.

## Propose a useful task

Use the recipe proposal form. Describe a concrete problem, who encounters it, why a Perl option fits, the Python/Ruby starting points if relevant, and primary module documentation. Provide complete input, code, expected output, setup commands, limitations and the actual verification scope. Disclose relationships to personally maintained modules.

The source license is not yet selected. Discuss that status with the maintainer before submitting code intended for redistribution; these contribution instructions do not assign a license or claim rights to third-party examples.

## Implement a recipe

1. Add the display text, script and commands to recipes.js. English and Japanese fields must both be meaningful; preserve API/module names verbatim. A proposed translation can be reviewed in the issue before code is merged.
2. Add its domain, runtime dependencies, input and check protocol to recipe-records.json. Use a stable lowercase ID and a unique safe .pl filename. The metadata file cannot override displayed recipe code.
3. Use an existing execution protocol only when it really models the task. script-output-v1 handles self-contained inline/embedded input. http-fixture-v1 handles loopback HTTP success and failure. Add and review a new harness when another kind of task needs it; never bypass an unknown protocol.
4. Record an unverified status until a real check exists. A checked-example needs a dated primary check record, the actual environment and scope, and the SHA-256 of the checked script. Recheck after any code change.
5. Add a catalogue candidate only with its own dated release, requirement, maintenance, security and adoption sources. A recipe check is separate from the module-wide evidence filter.
6. Run node tools/check.cjs with the documented runtime modules available, then python3 tools/export_site.py. Every published recipe is executed by the generic harness; none may be silently skipped. Confirm the API records and saved .pl content agree with the source.

Install the current fixture/runtime dependencies with cpanm --local-lib-contained local Text::CSV@2.06 HTTP::Tiny@0.096 and run the checks with PERL5LIB=local/lib/perl5. HTTPS dependencies are separate from the loopback fixture's test scope.

## Review checklist

- Is the task useful and different from existing recipes?
- Are source links primary, versions explicit and claims scoped?
- Can the complete recipe run from the supplied input?
- Do installation effort and limitations help a developer choose?
- Does English/Japanese content convey the same meaning?
- Are mappings fair task comparisons rather than API-equivalence claims?
- Are execution records, catalogue evidence and adoption evidence distinct?
- Do registry/search/execution checks pass for the actual PR commit?
- Does the generated Site preserve accessibility and existing search behavior?

GitHub is canonical. Export and publish the exact merged revision to the existing CPAN Discovery Site, keeping CPAN Rescue separate. Record a successful deployment after verification. Do not commit generated local libraries, execution reports or exports into the canonical repository.

## More languages and adoption reports

Additional translations should introduce a locale contract and language-switch behavior in a dedicated issue; do not publish a partly translated experience as complete. English and Japanese remain required until that design is reviewed.

Independent use matters more than a star count. Voluntary adoption reports should identify the task, alternatives considered, reason for choosing Perl and an outcome that can be confirmed publicly. Do not post customer details or private data. No contributor, country or adoption total is inferred from page visits.


## Preserve useful observations

Review and import original execution reports using [EXECUTION_EVIDENCE.md](EXECUTION_EVIDENCE.md). Keep code hashes, exact measured environments, input/protocol scope and original sources together. Include failed or unconfirmed runs consistently; a successful subset is not a universal compatibility result. Never invent adoption reasons or counts. Help the next person or AI tool make an informed decision from the same evidence.
