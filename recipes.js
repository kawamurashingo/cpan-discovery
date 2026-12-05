"use strict";

// Same source is used by the page, downloaded scripts and execution checks.
const DISCOVERY_RECIPES = [
  {
    id: "csv", module: "Text::CSV_PP", candidate: "Text::CSV_PP",
    filename: "read_csv.pl",
    install: "cpanm --local-lib-contained ./local Text::CSV@2.06",
    run: "perl -Ilocal/lib/perl5 read_csv.pl",
    code: "use strict;\nuse warnings;\nuse Text::CSV_PP 2.06;\n\nmy $csv = Text::CSV_PP->new({ binary => 1, auto_diag => 1 });\nwhile (my $row = $csv->getline(*DATA)) {\n    print \"$row->[0]: $row->[1]\\n\";\n}\n\n__DATA__\nalpha,\"Tokyo, Japan\"\nbeta,Osaka\n",
    output: "alpha: Tokyo, Japan\nbeta: Osaka\n",
    docs: "https://metacpan.org/pod/Text::CSV_PP",
    familiar: {
      python: { label: "csv.reader", url: "https://docs.python.org/3/library/csv.html" },
      ruby: { label: "CSV", url: "https://ruby.github.io/csv/" }
    },
    en: {
      title: "Read quoted CSV",
      summary: "Keep a CSV import in a small Perl script. Quoted commas are handled by the parser.",
      fit: "A useful fit for an existing Perl batch job or an environment where you want a parser written in Perl without an XS backend.",
      benefit: "Pure Perl parser",
      boundary: "This is row-by-row CSV parsing. Choose a dataframe tool when you need dataframe operations.",
      task: "Read a CSV file", outputLabel: "Output from this example",
      verification: "Example output checked on Linux x86_64, Perl 5.40.1, Text::CSV_PP 2.06. The embedded data is the input.",
      runNote: "Download or save the script as read_csv.pl. The sample reads the embedded CSV; use an opened file handle with getline for your own file."
    },
    ja: {
      title: "引用符付きCSVを読む",
      summary: "CSVの取り込みを、小さなPerlスクリプトに。引用符の中のカンマもパーサーが処理します。",
      fit: "既存のPerlバッチにCSV処理を足したい場合や、XSバックエンドを使わずPerlで書かれたパーサーを選びたい場合に。",
      benefit: "Pure Perlのパーサー",
      boundary: "行単位でCSVを解析する例です。データフレームの操作が必要なら、その用途のツールを比較してください。",
      task: "CSVを読みたい", outputLabel: "このコードの出力",
      verification: "Linux x86_64・Perl 5.40.1・Text::CSV_PP 2.06で出力を確認。入力はコード末尾のCSVです。",
      runNote: "read_csv.plとして保存して実行します。自分のCSVを読む場合は、開いたファイルハンドルをgetlineに渡します。"
    }
  },
  {
    id: "http", module: "HTTP::Tiny", candidate: "HTTP::Tiny",
    filename: "get_page.pl",
    install: "cpanm --local-lib-contained ./local HTTP::Tiny@0.096 IO::Socket::SSL Mozilla::CA",
    run: "perl -Ilocal/lib/perl5 get_page.pl https://example.com/",
    code: "use strict;\nuse warnings;\nuse HTTP::Tiny 0.096;\n\nmy $url = shift @ARGV || 'https://example.com/';\nmy $res = HTTP::Tiny->new(verify_SSL => 1, timeout => 10)->get($url);\ndie \"HTTP $res->{status}: $res->{reason}\\n\" unless $res->{success};\nprint \"HTTP $res->{status}\\n\";\n",
    output: "HTTP 200\n",
    docs: "https://metacpan.org/pod/HTTP::Tiny",
    familiar: {
      python: { label: "requests.get", url: "https://requests.readthedocs.io/en/latest/" },
      ruby: { label: "Net::HTTP", url: "https://docs.ruby-lang.org/en/master/Net/HTTP.html" }
    },
    en: {
      title: "Make an HTTP request",
      summary: "Make a GET request and check its response in the same script as your other Perl tasks.",
      fit: "A useful fit for a straightforward HTTP request in a Perl automation script, with a timeout and explicit certificate verification.",
      benefit: "Small HTTP interface",
      boundary: "A starting point for the task, with a different API from Requests or Net::HTTP. JSON decoding, sessions and richer client features need separate consideration.",
      task: "Call an HTTP endpoint", outputLabel: "Output for a successful 200 response",
      verification: "Checked with HTTP::Tiny 0.096 on Linux x86_64 / Perl 5.40.1 against a loopback HTTP fixture, including the error path. Public HTTPS and TLS were not exercised.",
      runNote: "Save as get_page.pl. The install command includes HTTPS dependencies. The response depends on your URL, network and certificate setup."
    },
    ja: {
      title: "HTTPで取得する",
      summary: "GETリクエストと結果の確認を、ほかの処理と同じPerlスクリプトに書けます。",
      fit: "Perlの自動化スクリプトで単純なHTTP取得を足す場合に。タイムアウトと証明書検証を明示しています。",
      benefit: "小さなHTTPインターフェース",
      boundary: "同じ用途への入口であり、RequestsやNet::HTTPとはAPIが異なります。JSONのデコード、セッション、高度なクライアント機能は別に検討します。",
      task: "HTTPで通信したい", outputLabel: "200応答で成功した場合の出力",
      verification: "Linux x86_64・Perl 5.40.1・HTTP::Tiny 0.096でローカルHTTP応答とエラー時を確認。外部HTTPS通信・TLSは未検証です。",
      runNote: "get_page.plとして保存します。インストールコマンドはHTTPS用の依存も含みます。実際の応答はURL・ネットワーク・証明書設定によります。"
    }
  },
  {
    id: "inspect", module: "Data::Dumper", candidate: "Data::Printer",
    filename: "inspect_data.pl", install: "", run: "perl inspect_data.pl",
    code: "use strict;\nuse warnings;\nuse Data::Dumper;\n\nlocal $Data::Dumper::Sortkeys = 1;\nlocal $Data::Dumper::Terse = 1;\nprint Dumper({ job => 'backup', status => 'ok' });\n",
    output: "{\n  'job' => 'backup',\n  'status' => 'ok'\n}\n",
    docs: "https://perldoc.perl.org/Data::Dumper",
    familiar: {
      python: { label: "pprint", url: "https://docs.python.org/3/library/pprint.html" },
      ruby: { label: "pp", url: "https://docs.ruby-lang.org/en/master/PP.html" }
    },
    en: {
      title: "See what is in your data",
      summary: "Start with Data::Dumper, included with Perl. Print a nested data structure without installing another module.",
      fit: "A useful fit for inspecting the data in an existing script. Explore Data::Printer for colour and richer object inspection.",
      benefit: "Included with Perl",
      boundary: "This recipe uses core Data::Dumper. The catalogue link explores Data::Printer as a separate option.",
      task: "Inspect nested data", outputLabel: "Output from this example",
      verification: "Example output checked on Linux x86_64, Perl 5.40.1, Data::Dumper 2.189. Sortkeys keeps the order reproducible.",
      runNote: "Save as inspect_data.pl and run it with Perl. Data::Dumper is included in a full Perl installation."
    },
    ja: {
      title: "データの中身を見る",
      summary: "Perl同梱のData::Dumperですぐに始められます。追加モジュールを入れずに、データ構造の中身を表示できます。",
      fit: "既存スクリプトの変数を確認したい場合に。色付き表示や詳しいオブジェクト表示にはData::Printerも探せます。",
      benefit: "Perlに同梱",
      boundary: "このレシピはPerl同梱のData::Dumperを使います。カタログへのリンクでは別の選択肢としてData::Printerを紹介しています。",
      task: "データの中身を見たい", outputLabel: "このコードの出力",
      verification: "Linux x86_64・Perl 5.40.1・Data::Dumper 2.189で出力を確認。Sortkeysで表示順を揃えています。",
      runNote: "inspect_data.plとして保存してPerlで実行します。Data::Dumperは通常のPerl一式に含まれます。"
    }
  }
];
if (typeof module !== "undefined" && module.exports) module.exports = DISCOVERY_RECIPES;

