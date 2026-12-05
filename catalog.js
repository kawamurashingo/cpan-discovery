"use strict";
// Evidence snapshot. Update sources and checkedAt together; unknown values stay null.
const DISCOVERY_CATALOG = {
  "checkedAt": "2026-12-05T22:45:36Z",
  "displayDate": "2026-12-06",
  "securityMaxAgeDays": 30,
  "securityDatabase": {
    "name": "CPANSA",
    "commit": "10e9cb70a7048b5a8183545471a0b281ea4b2649",
    "updatedAt": "2026-12-01T07:20:44Z",
    "url": "https://github.com/briandfoy/cpan-security-advisory/tree/10e9cb70a7048b5a8183545471a0b281ea4b2649/cpansa"
  },
  "modules": [
    {
      "id": "Data::Printer",
      "aliases": ["pprint", "pprint.pprint", "pp"],
      "distribution": "Data-Printer",
      "version": "1.002001",
      "purpose": "debugging",
      "keywords": "python ruby pprint pprint.pprint pp prettyprint debug debugging dump dumper pretty print inspect data structures デバッグ データ表示 データ構造 ダンプ 可視化 整形 データを見たい",
      "perl": {
        "minimum": "5.8.0",
        "basis": "documentation",
        "source": "https://metacpan.org/release/GARU/Data-Printer-1.002001/view/README.md",
        "tested": []
      },
      "release": {
        "date": "2024-01-22",
        "source": "https://metacpan.org/release/GARU/Data-Printer-1.002001"
      },
      "maintenance": {
        "archived": false,
        "commitDate": "2024-07-30",
        "source": "https://github.com/garu/Data-Printer/commit/379f0cecc3c1ec0bfb10b38b780f940bb2865c66",
        "repository": "https://github.com/garu/Data-Printer"
      },
      "security": {
        "status": "reviewed",
        "version": "1.002001",
        "known": [],
        "affected": [],
        "source": "https://github.com/briandfoy/cpan-security-advisory/tree/10e9cb70a7048b5a8183545471a0b281ea4b2649/cpansa"
      },
      "adoption": {
        "dependents": 201,
        "source": "https://metacpan.org/dist/Data-Printer/requires",
        "scope": "distribution",
        "core": null,
        "caseStudies": []
      }
    },
    {
      "id": "Text::CSV_PP",
      "aliases": ["csv.reader", "CSV.parse", "CSV.foreach"],
      "distribution": "Text-CSV",
      "version": "2.06",
      "purpose": "csv",
      "keywords": "python ruby csv.reader csv.reader CSV.parse CSV.foreach csv comma separated parser parsing read write csv file pure perl portability CSV処理 カンマ区切り 読み込み 書き込み CSVファイル 移植性 解析 コンパイル不要",
      "perl": {
        "minimum": "5.6.1",
        "basis": "metadata",
        "source": "https://metacpan.org/release/ISHIGAKI/Text-CSV-2.06/source/META.json",
        "tested": []
      },
      "release": {
        "date": "2025-03-02",
        "source": "https://metacpan.org/release/ISHIGAKI/Text-CSV-2.06"
      },
      "maintenance": {
        "archived": false,
        "commitDate": "2026-08-03",
        "source": "https://github.com/makamaka/Text-CSV/commit/d34affb754f0a059306c761b076b5580c5d2f887",
        "repository": "https://github.com/makamaka/Text-CSV"
      },
      "security": {
        "status": "reviewed",
        "version": "2.06",
        "known": [],
        "affected": [],
        "source": "https://github.com/briandfoy/cpan-security-advisory/tree/10e9cb70a7048b5a8183545471a0b281ea4b2649/cpansa"
      },
      "adoption": {
        "dependents": 182,
        "source": "https://metacpan.org/dist/Text-CSV/requires",
        "scope": "distribution",
        "core": null,
        "caseStudies": []
      }
    },
    {
      "id": "HTTP::Tiny",
      "aliases": ["requests", "requests.get", "Net::HTTP"],
      "distribution": "HTTP-Tiny",
      "version": "0.096",
      "purpose": "http",
      "keywords": "python ruby requests.get requests net.http Net::HTTP net-http http https web client http client API API client networking HTTPクライアント APIクライアント API通信 リクエスト 呼び出し 通信 軽量",
      "perl": {
        "minimum": "5.6.0",
        "basis": "metadata",
        "source": "https://metacpan.org/release/HAARG/HTTP-Tiny-0.096/source/META.json",
        "tested": []
      },
      "release": {
        "date": "2026-06-08",
        "source": "https://metacpan.org/release/HAARG/HTTP-Tiny-0.096"
      },
      "maintenance": {
        "archived": false,
        "commitDate": "2026-06-08",
        "source": "https://github.com/Perl-Toolchain-Gang/HTTP-Tiny/commit/980e0a070e5db6afff865a7e2f8ed0e46b02cbd4",
        "repository": "https://github.com/Perl-Toolchain-Gang/HTTP-Tiny"
      },
      "security": {
        "status": "reviewed",
        "version": "0.096",
        "known": [
          {
            "id": "CPANSA-HTTP-Tiny-2023-31486",
            "cve": "CVE-2023-31486",
            "affected": "<0.083",
            "fixed": ">=0.083"
          },
          {
            "id": "CPANSA-HTTP-Tiny-2016-1238",
            "cve": "CVE-2016-1238",
            "affected": "<0.059",
            "fixed": ">=0.059"
          },
          {
            "id": "CPANSA-HTTP-Tiny-2013-01",
            "cve": null,
            "affected": "<0.039",
            "fixed": ">=0.039"
          },
          {
            "id": "CPANSA-HTTP-Tiny-2026-7010",
            "cve": "CVE-2026-7010",
            "affected": "<0.093",
            "fixed": ">=0.093"
          },
          {
            "id": "CPANSA-HTTP-Tiny-2026-7017",
            "cve": "CVE-2026-7017",
            "affected": "<0.095",
            "fixed": ">=0.095"
          }
        ],
        "affected": [],
        "source": "https://github.com/briandfoy/cpan-security-advisory/blob/10e9cb70a7048b5a8183545471a0b281ea4b2649/cpansa/CPANSA-HTTP-Tiny.yml"
      },
      "adoption": {
        "dependents": 543,
        "source": "https://metacpan.org/dist/HTTP-Tiny/requires",
        "scope": "distribution",
        "core": {
          "perl": "5.42.0",
          "version": "0.090",
          "source": "https://perldoc.perl.org/5.42.0/HTTP::Tiny"
        },
        "caseStudies": []
      }
    }
  ]
};
if (typeof module !== "undefined" && module.exports) module.exports = DISCOVERY_CATALOG;
