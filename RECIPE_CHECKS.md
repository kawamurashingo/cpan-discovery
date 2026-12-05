# Starter recipe checks — 2026-12-06 (JST)

The homepage recipes help a visitor try a small Perl task. Their results do not establish a full module compatibility matrix, an end-to-end installation check, performance superiority over other languages, or a security audit.

| Recipe | Executed environment | Check |
| --- | --- | --- |
| Quoted CSV | Linux x86_64, Perl 5.40.1, Text::CSV_PP 2.06 | Run the complete displayed script; quoted comma stays in one field; stdout equals the displayed result. |
| HTTP GET | Linux x86_64, Perl 5.40.1, HTTP::Tiny 0.096 | Run the complete displayed script against a loopback HTTP fixture; check 200 output and a nonzero exit on 503. |
| Inspect data | Linux x86_64, Perl 5.40.1, Data::Dumper 2.189 | Run the complete displayed script; sorted output equals the displayed result. |

The checks load version-matched upstream module source in an isolated Perl library path; no modules were installed into the system Perl. Text::CSV_PP came from [the upstream file at d34affb](https://github.com/makamaka/Text-CSV/blob/d34affb754f0a059306c761b076b5580c5d2f887/lib/Text/CSV_PP.pm), blob 38a6c78962f336e64de9453c78384ffc904bf927. HTTP::Tiny came from the [release-0.096 tag](https://github.com/Perl-Toolchain-Gang/HTTP-Tiny/blob/release-0.096/lib/HTTP/Tiny.pm). The tests exercise these small examples, not the upstream distributions' full test suites.

Run the checks using node --test tests/search.test.cjs tests/recipes.test.cjs with those Perl modules on PERL5LIB. The five new tests also check familiar-name ranking and preservation of recipe/origin parameters when searching or changing language; 16 tests passed in total.

The displayed HTTP output is conditional on a successful 200 response. The check used a local HTTP fixture, not https://example.com/. External HTTPS, TLS trust, proxy configuration and the cpanm installation commands were not exercised. The code explicitly enables certificate verification and a timeout, and the setup command includes HTTPS dependencies.

The recipes.js file is the single source for displayed code, clipboard text, downloaded .pl content and the executed snippets. Code is presented with textContent; the website does not execute Perl in the browser.

Browser checks covered the three origin choices, recipe switching, EN/日本語 state preservation, native code copy/paste, familiar-name search, shared-link restoration and a 390 CSS-pixel iframe layout. The browser download event did not return a completion record in this session, so a completed disk download is not claimed.

Primary documentation for the use-case mappings is linked from each selected recipe: [Python csv](https://docs.python.org/3/library/csv.html), [Python pprint](https://docs.python.org/3/library/pprint.html), [Requests](https://requests.readthedocs.io/en/latest/), [Ruby CSV](https://ruby.github.io/csv/), [Ruby Net::HTTP](https://docs.ruby-lang.org/en/master/Net/HTTP.html), [Ruby PP](https://docs.ruby-lang.org/en/master/PP.html), [Text::CSV_PP](https://metacpan.org/pod/Text::CSV_PP), [HTTP::Tiny](https://metacpan.org/pod/HTTP::Tiny), and [Data::Dumper](https://perldoc.perl.org/Data::Dumper). These are task correspondences, not promises of identical APIs or feature coverage.

