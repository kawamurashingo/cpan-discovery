# CPAN::Discovery

The offline client lives in cpan/. It uses Perl 5.14 or later and core runtime modules.
Each release contains a dated subset of factual observations. It does not mirror the entire site or automatically update as the website catalogue grows.

Install the indexed distribution from CPAN (version 0.02 was verified on 2026-12-25):

    cpanm CPAN::Discovery

For an offline/local archive, use the fallback:

    cpanm ./CPAN-Discovery-0.02.tar.gz

The [public filename-safe download page](https://cpan-rescue.com/releases/download?lang=en) also provides the original release. Run:

    cpan-discovery --list
    cpan-discovery --json HTTP::Tiny

For a new release, review the catalogue, update the module version, Changes and tests,
then regenerate the offline snapshot and verify the distribution from this repository:

    node tools/discovery-data.cjs
    cd cpan
    perl Makefile.PL
    make test
    make disttest
    make dist

Only the new distribution code is licensed under the same terms as Perl itself.
The snapshot contains attributed factual fields. No website license change is implied.
The normal site export generates static detail pages, JSON, sitemap.xml and llms.txt
under the Discovery directory. The host supplies root discovery files.
