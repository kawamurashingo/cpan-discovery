# CPAN::Discovery

The offline client lives in cpan/. It uses Perl 5.14 or later and core runtime modules.
Each release contains a dated subset of factual observations. It does not mirror the entire site.
Install a local release with cpanm ./CPAN-Discovery-0.02.tar.gz and run:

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
