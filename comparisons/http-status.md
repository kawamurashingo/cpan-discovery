# HTTP status and redirect comparison / HTTP 状態コードとリダイレクトの比較

This is one reproducible task for [#8](https://github.com/kawamurashingo/cpan-discovery/issues/8), not a language ranking.

## Task contract

Make an HTTP GET to a loopback fixture. For a successful response print exactly `HTTP 200\n` and exit 0. For HTTP 503 print no stdout, report the status on stderr and exit nonzero. For a 302 response with the fixture's relative `Location: /ok`, fetch the one permitted destination and check the 200 result. Exact nonzero exit values need not match. The harness starts and stops its own fixture and also checks that Ruby without the explicit redirect handling returns 302 instead.

## Reproduce

Use Python 3, Perl with HTTP::Tiny 0.096, and Ruby with Net::HTTP available. On a host with cpanm, select the tested HTTP::Tiny release locally:

```sh
cpanm --local-lib-contained ./local HTTP::Tiny@0.096
PERL5LIB=local/lib/perl5 python3 tools/check-http-status.py
```

If the required HTTP::Tiny is already available, the install step is unnecessary. The harness uses Python's standard-library HTTP server and subprocess runner; no pip package is required. Ruby's Net::HTTP was provided by the tested distribution's Ruby package; availability may vary by installation. `PERL` and `RUBY` may select other interpreter executables. Inherited proxy variables are removed for the fixture run.

## Observations (2026-12-26 JST)

Debian 13 x86_64, Perl 5.40.1 / HTTP::Tiny 0.096, Python 3.12.16 / urllib, Ruby 3.3.8 / Net::HTTP 0.4.1. All nine task checks and the negative control passed; the same result held with Python optimization enabled.

| Runtime | 200 | 503 | Relative 302 → 200 |
|---|---|---|---|
| Perl HTTP::Tiny | exit 0 | exit 255 | exit 0, followed automatically in this fixture |
| Python urllib | exit 0 | exit 1 | exit 0, followed automatically in this fixture |
| Ruby Net::HTTP | exit 0 | exit 1 | exit 0 after explicit one-hop handling |

The Perl and Python calls are concise for this particular contract. Ruby makes the redirect policy explicit in the application code. A client that follows redirects automatically still needs a policy appropriate to its actual application. The Ruby negative control returns 302 and exits 1 without following the redirect.

This is HTTP on loopback only. No real network/TLS or certificate validation, authentication, arbitrary redirect policy, old-OS support, install-time or performance measurement is claimed. Python urllib is not the third-party Requests package. The examples are not interchangeable general-purpose HTTP clients.

## 日本語

同じローカルHTTP応答に対し、3言語で正常（200）、サービス停止（503）、相対URLへのリダイレクト（302→200）を処理します。正常時の標準出力を一致させ、失敗時は標準出力なし・標準エラーに状態コード・非ゼロ終了という契約を検証します。

2026-12-26 JST の Debian 13 x86_64 で9ケースと負例1ケースが成功しました。Perl HTTP::Tiny と Python urllib は今回の相対リダイレクトを自動で追跡し、Ruby Net::HTTP は明示的に1回追跡する必要がありました。Perlは HTTP::Tiny 0.096 の固定、Pythonは標準ライブラリ、Rubyは検証環境の Net::HTTP 0.4.1 を使用しました。これはライブラリの標準動作の違いを知るための比較です。外部サイト、TLS、旧環境、性能、インストール所要時間の優劣は検証していません。
