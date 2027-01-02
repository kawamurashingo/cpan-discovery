# Declared direct runtime prerequisites / 宣言された直接実行時依存

First offline implementation for #66. It consumes the collector's normalized
exact-archive META v2 evidence (not current "latest" metadata). See
[pilot evidence](pause-meta-pilot-2026-12-29.json) for the source URL,
capture timestamp and SHA-256 of the original sidecar.

```sh
perl tools/runtime-prereqs.pl evidence/pause-meta-pilot-2026-12-29.json D/DA/DANKOGAI/Encode-3.25.tar.gz v5.8.8
perl tools/runtime-prereqs.pl evidence/pause-meta-pilot-2026-12-29.json D/DA/DANKOGAI/Encode-3.25.tar.gz v5.40.1
prove -v tests/runtime-prereqs.t
```

| Status | Meaning | 日本語 |
| --- | --- | --- |
| bundled_sufficient | The exact target Perl CoreList snapshot contains the module and satisfies the declared constraint. | 対象Perl同梱版で要求を満たす |
| bundled_insufficient | Name is bundled, version constraint is not satisfied. | 同梱あり・要求版不足 |
| not_bundled | Name absent from that snapshot. | 対象Perlに非同梱 |
| unknown | Input, constraint, version, or target snapshot cannot be evaluated. | 未確認 |

The count is of distinct **module names** in declared runtime requires for
which the stock target lacks a sufficient bundled version, not CPAN
distribution count, installed dependencies, recursive dependencies, or the
number of installations required. A null count means unknown, never zero.
An explicit empty runtime requires map is zero declared direct modules;
absence of that map is unknown. The special `perl` requirement is evaluated
separately. Configure/build/test/develop and optional/conflict relationships
are retained separately, with absent maps null. A known non-core requirement
can rule out core-only even if another entry is unknown.

CoreList describes the upstream Perl release, not the user's system. If
dynamic configuration is indicated, the result is only the static declaration
and may omit runtime conditions. Actual installability, XS, OS-specific
dependencies and security are not proven. Even an explicitly empty declaration
does not prove a distribution requires nothing. The output retains the
CoreList version, release, exact source and capture date for subsequent UI work.
Older CoreList datasets lacking the exact target report unknown; the suite
checks this behavior rather than requiring a current dataset on every host.

宣言された直接実行時依存のモジュール名を対象に、対象Perlの同梱版と
要求範囲を比較する。未取得や不正な要求は「未確認」であり、0件ではない。
動的設定、間接依存、導入可否、XS、脆弱性や安全性は別の検証が必要。
このPRは判定基盤のみで、Webカード・検索フィルターへの反映は後続PRとする。

Example with the existing Encode 3.25 capture (2026-12-29 UTC):
v5.8.8 has three declared module names, one non-bundled (`parent`); v5.40.1
has the same three names, all with sufficient bundled versions. These are
CoreList observations, not execution tests.

## 2027-01-02 exact-version extension / 版固定の追加検証

The [four captured sidecars](runtime-prereqs-files-terminal-2027-01-02.json)
were retrieved from the published archive paths. Two have an explicit runtime
requires map: File-HomeDir 1.006 (7 module names, 3 insufficient/non-bundled for
5.8.8 and 1 for 5.40.1) and File-ShareDir 1.118 (4 module names, 1 for each).
TermReadKey 2.38 and Module-Load 0.40 have a META v2 sidecar but no declared
runtime requires map. They remain unknown, not zero. Build/configuration and
optional declarations are not counted. The source date and SHA are preserved.

4配布の公開済み版のMETA v2を確認。HomeDirは7名中3/1、ShareDirは4名中1/1
（Perl 5.8.8/5.40.1の順）。TermReadKeyとModule-Loadは直接実行時requiresの
明示マップがないため未確認のまま。ビルド・設定・任意依存は別。今回の追加は
既存掲載の透明性向上であり、新規掲載件数ではない。
