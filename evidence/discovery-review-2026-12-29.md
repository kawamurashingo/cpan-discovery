# Catalogue review / カタログ調査 — 2026-12-29 JST

Scope: five new distributions, 20 listed-version advisory checks, exact-version CPAN Testers summaries. Not CPAN certification or a complete audit. No personal-project candidates.
対象：新規5配布物、掲載版20件の脆弱性照合・テスト報告。公式認定や依存全体の安全性保証ではありません。自己プロジェクトなし。

CPANSA snapshot: [f2add28bb91079ab9ada0e2ab52bf4e2cea0279a](https://github.com/briandfoy/cpan-security-advisory/tree/f2add28bb91079ab9ada0e2ab52bf4e2cea0279a), generated 2026-12-27 10:41:59 UTC; 20 reviewed, one matching distribution (File-Temp), 19 without a matching listed advisory.
CPAN Testers: 17/20 observed, three responses could not be validated because report environment is missing (JSON::PP, Text::Diff, List::Util). Nine normalized OS families with PASS (Linux, Windows, macOS, FreeBSD, NetBSD, OpenBSD, DragonFly BSD, MidnightBSD, Solaris).

## New cards / 新規候補

Standalone CPAN versions can differ from bundled Perl versions. Archive SHA-256 hashes matched the MetaCPAN metadata; documentation reviewed from those archives. The counts below are declared runtime module requirements excluding perl itself, not transitive or non-core dependency counts.
CPAN単体版とPerl同梱版は異なります。配布アーカイブのSHA-256をMetaCPANのメタデータと確認し、同梱PODを確認。依存件数はperl自身を除く直接runtime requires宣言であり、推移依存・非core件数ではありません。

### File::Slurper — 0.014
- Release: https://metacpan.org/release/LEONT/File-Slurper-0.014
- Source/POD: https://metacpan.org/pod/File::Slurper
- Runtime requires declarations: 7 (Carp, Encode, Exporter, PerlIO::encoding, constant, strict, warnings).
- Archive SHA-256: `d5a36487339888c3cd758e648160ee1d70eb4153cacbaff57846dbcefb344b0c`
- Example: Linux x86_64, Perl 5.40.1; actual module 0.014, expected stdout matched; code SHA-256 `5f08108171b98e4717de849d45f81445209af003c10d0dda17763458c4314fd6`.

```perl
use File::Slurper qw(read_text write_text);
use File::Temp qw(tempdir);
my $dir = tempdir(CLEANUP => 1);
my $file = "$dir/example.txt";
write_text($file, "hello\n");
print read_text($file);
```

### File::Temp — 0.2312
- Release: https://metacpan.org/release/ETHER/File-Temp-0.2312
- Source/POD: https://metacpan.org/pod/File::Temp
- Runtime requires declarations: 16 (Carp, Carp::Heavy, Cwd, Exporter, Fcntl, File::Path, File::Spec, IO::Handle, IO::Seekable, POSIX, Scalar::Util, Symbol, constant, overload, parent, strict).
- Archive SHA-256: `6fa961d955cf84d5b87f2f219a723cf77cb44b79282793f6819ccb19e8d0b884`
- Example: Linux x86_64, Perl 5.40.1; actual module 0.2311, expected stdout matched; code SHA-256 `96d43df5f7d501bf37e09f5edcfd9aa125c9eac9f0815e2b180955c4597846a1`.

```perl
use File::Temp qw(tempfile);
my ($fh, $name) = tempfile(UNLINK => 1);
print {$fh} "hello\n";
seek($fh, 0, 0) or die $!;
print scalar <$fh>;
```

### File::Path — 2.24
- Release: https://metacpan.org/release/JKEENAN/File-Path-2.24
- Source/POD: https://metacpan.org/pod/File::Path
- Runtime requires declarations: 4 (Cwd, Exporter, File::Basename, File::Spec).
- Archive SHA-256: `604c9d124343deb78bcd311af0979dc8dda891e04aeb01cfcd06903d5ef6aeb7`
- Example: Linux x86_64, Perl 5.40.1; actual module 2.18, expected stdout matched; code SHA-256 `22332ba7bed4933ea6902ba4f737a26940ac3ead5ea147ead8b29c0b6b26f09b`.

```perl
use File::Path qw(make_path);
use File::Temp qw(tempdir);
my $dir = tempdir(CLEANUP => 1);
make_path("$dir/a/b");
print -d "$dir/a/b" ? "created\n" : "missing\n";
```

### Encode — 3.25
- Release: https://metacpan.org/release/DANKOGAI/Encode-3.25
- Source/POD: https://metacpan.org/pod/Encode
- Runtime requires declarations: 3 (Exporter, Storable, parent).
- Archive SHA-256: `28a83ef0e6a9740326e9a3e4cc523b1f1129d7692e580a2005a6117c646dfca7`
- Example: Linux x86_64, Perl 5.40.1; actual module 3.21, expected stdout matched; code SHA-256 `34da57a91c9fdbe6c2e75a8c81aa8acdde5f6d185095b19a9068489b80dd0b5f`.

```perl
use Encode qw(decode encode FB_CROAK);
my $bytes = pack('H*', 'c3a9');
my $text = decode('UTF-8', $bytes, FB_CROAK);
print unpack('H*', encode('UTF-8', $text)), "\n";
```

### Unicode::Normalize — 1.26
- Release: https://metacpan.org/release/KHW/Unicode-Normalize-1.26
- Source/POD: https://metacpan.org/pod/Unicode::Normalize
- Runtime requires declarations: 8 (Carp, DynaLoader, Exporter, File::Spec, SelectSaver, constant, strict, warnings).
- Archive SHA-256: `bade6f74e89b95a4b2226a0965ac1218e0e4eeaa0edb4b30ee7aac9d5dae773f`
- Example: Linux x86_64, Perl 5.40.1; actual module 1.32, expected stdout matched; code SHA-256 `3436c8412b0aa645a70902c1d88d92f998ab6ecdbaf52a5daa67509c3941178d`.

```perl
use Unicode::Normalize qw(NFC);
my $text = "e\x{0301}";
print NFC($text) eq "\x{00e9}" ? "equal\n" : "different\n";
```

## Open Steward review / 保守候補

File::Temp 0.2312: CPANSA affects >0, no fixed release listed, CVE-2011-4116, [upstream issue #14](https://github.com/Perl-Toolchain-Gang/File-Temp/issues/14) remains open. MetaCPAN [reverse dependency endpoint](https://fastapi.metacpan.org/v1/reverse_dependencies/dist/File-Temp) returned total 2874 (endpoint result count, not unique independently verified production consumers). Existing Perl toolchain maintainers; propose coordination/review rather than adoption. Check applicability and current maintainers’ intended resolution before any upstream proposal. No external contact.
File::Tempは掲載版・確認した単体最新版とも該当範囲内。修正版未確認。既存保守者との調整を優先し、保守引継ぎは行わない。
