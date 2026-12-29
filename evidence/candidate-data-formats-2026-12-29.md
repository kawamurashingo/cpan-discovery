# Review packet: five data-format candidates / データ形式候補5件

Date: 2026-12-29 JST. **Draft for catalogue review, not published / 公開未反映。**
These are fallback-queue entries 11–15, prepared independently of the earlier batch. Recheck catalogue identities, active work and current releases before applying.

| Candidate | CPAN release | exact example | CPAN Testers query |
| --- | --- | --- | --- |
| Text::CSV_XS | 1.65 | pass (built XS) | 1,005 PASS, 0 FAIL |
| Cpanel::JSON::XS | 4.86 | pass (built XS) | 211 PASS, 5 FAIL, 2 UNKNOWN |
| JSON::MaybeXS | 1.004008 | pass (observed Cpanel 4.86 backend) | 3,692 PASS, 0 FAIL |
| YAML::Tiny | 1.78 | pass (source lib) | 426 PASS, 0 FAIL |
| YAML::PP | v0.43.0 | pass (source lib) | unavailable: missing exact report environment |

The CPAN Testers counts are the complete returned, bounded 90-day response, not all-time or independently reviewed logs. Failures and unknowns are retained. The pinned CPANSA snapshot f2add28bb91079ab9ada0e2ab52bf4e2cea0279a had 9, 21, 0, 1, 0 advisories respectively. All matched ranges are false for these exact releases, no unsupported ranges, not a safety certification. JSON::MaybeXS has a separate backend and dependency scope. All five archive hashes matched exact MetaCPAN metadata.

The adjacent JSON contains bilingual titles, summaries, boundaries, code hashes and observed stdout, exact archive/download sources, runtime requires and release/CPANSA/CPAN Testers observation records. All 15 observation records validate with `lib/catalogue.cjs` `validateManifest` using the five packet identities. Git repository HEAD/date were read from the upstream repository, but archived flags were not verified, so repository provenance must be completed or marked unavailable under the standard schema. The packet is intentionally separate from canonical catalog.js and publication.

確認用：実行はDebian 13 x86_64 / Perl 5.40.1、分離されたネットワーク名前空間内で、元アーカイブの版・ロードパスを確認。XS 2件はローカルビルド、JSON::MaybeXSの実行時バックエンドも確認。全配布物テスト・他環境・依存先の安全性を保証しない。公開側で既存カード、版、根拠、APIと日英UIを照合し、実際に公開されたものだけを日次KPIに計上する。
