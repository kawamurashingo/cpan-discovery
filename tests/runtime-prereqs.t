use strict;
use warnings;
use Test::More;
use JSON::PP ();
use FindBin;
require "$FindBin::Bin/../tools/runtime-prereqs.pl";

sub row {
    my ($runtime) = @_;
    return { status => 'observed', path => 'A/AA/AAA/Test-1.0.tar.gz',
        facts => { distribution => 'Test', version => '1.0', metaSpec => '2',
            prereqsStatus => 'declared', dynamicConfig => 1,
            prereqs => { runtime => $runtime, test => {requires => {'Test::More' => '999'}},
                configure => {requires => {'ExtUtils::MakeMaker' => '999'}} } } };
}
my $empty = assess_runtime(row({requires => {}}), 'v5.8.8');
is($empty->{declaredModuleCount}, 0, 'explicit empty is zero');
is($empty->{nonBundledOrInsufficientModuleCount}, 0, 'explicit empty non-core zero');
ok($empty->{coreOnly}, 'empty declared runtime only');
is($empty->{otherRelations}{test}{requires}{'Test::More'}, '999', 'test separate');
is($empty->{otherRelations}{configure}{requires}{'ExtUtils::MakeMaker'}, '999', 'configure separate');
ok(!defined($empty->{otherRelations}{build}{requires}), 'missing build not zero');
is($empty->{dynamicConfig}, 1, 'dynamic config scope retained');
my $sample = assess_runtime(row({requires => {Exporter => '>= 5.57, < 6', 'Test::More' => '1.0', parent => '0', perl => '5.014'}, recommends => {'Some::Optional' => '0'}}), 'v5.8.8');
my %m = map { $_->{module} => $_ } @{$sample->{modules}};
is($m{Exporter}{status}, 'bundled_sufficient', 'range satisfied');
is($m{'Test::More'}{status}, 'bundled_insufficient', 'bundled version too old');
is($m{parent}{status}, 'not_bundled', 'not bundled');
is($sample->{declaredModuleCount}, 3, 'perl separated from modules');
is($sample->{nonBundledOrInsufficientModuleCount}, 2, 'two module names needing more than stock');
ok(!$sample->{coreOnly}, 'not core only');
is($sample->{perlRequirement}{status}, 'not_met', 'Perl requirement separately unmet');
is($sample->{otherRelations}{runtime}{recommends}{'Some::Optional'}, '0', 'optional separated');
my $missing = assess_runtime(row({}), 'v5.8.8');
is($missing->{status}, 'unknown', 'missing runtime requires');
ok(!defined($missing->{declaredModuleCount}), 'missing count unknown');
ok(!defined($missing->{coreOnly}), 'missing not core only');
my $unavailable = assess_runtime({status => 'unavailable'}, 'v5.8.8');
ok(!defined($unavailable->{nonBundledOrInsufficientModuleCount}), 'fetch failure not zero');
my $bad = assess_runtime(row({requires => {Exporter => 'nonsense'}}), 'v5.8.8');
is($bad->{modules}[0]{status}, 'unknown', 'invalid requirement unknown');
ok(!defined($bad->{nonBundledOrInsufficientModuleCount}), 'invalid requirement not zero');
my $unversioned = assess_runtime(row({requires => {Config => '0'}}), 'v5.8.8');
is($unversioned->{modules}[0]{status}, 'bundled_sufficient', 'unversioned bundled name with no minimum');
my $version_required = assess_runtime(row({requires => {Config => '1'}}), 'v5.8.8');
is($version_required->{modules}[0]{status}, 'unknown', 'unversioned bundled name with version requirement');
my $unlisted = assess_runtime(row({requires => {Exporter => '0'}}), 'v99.99.99');
ok(!$unlisted->{coreSnapshotKnown}, 'unknown target snapshot');
ok(!defined($unlisted->{coreOnly}), 'unknown snapshot not core only');
open my $fh, '<:raw', "$FindBin::Bin/../evidence/pause-meta-pilot-2026-12-29.json" or die $!;
my $fixture = JSON::PP->new->utf8->decode(do { local $/; <$fh> });
my ($encode) = grep { $_->{path} eq 'D/DA/DANKOGAI/Encode-3.25.tar.gz' } @{$fixture->{attempted}};
my $old = assess_runtime($encode, 'v5.8.8');
my $new = assess_runtime($encode, 'v5.40.1');
is($old->{releaseVersion}, '3.25', 'exact captured release');
is($old->{sourceSha256}, 'a73229eb796cf5217c486169b3ae5af3d26ae867f546f18a2b5f091ba9df8565', 'source retained');
is($old->{nonBundledOrInsufficientModuleCount}, 1, 'old target needs parent');
if ($new->{coreSnapshotKnown}) {
    is($new->{nonBundledOrInsufficientModuleCount}, 0, 'modern target declared core only');
} else {
    ok(!defined($new->{nonBundledOrInsufficientModuleCount}), 'host CoreList lacks modern target, so count is unknown');
}
{
    # Simulate a host CoreList predating this exact target.
    no warnings 'once';
    local $Module::CoreList::version{'5.040001'} = undef;
    my $historical_corelist = assess_runtime($encode, 'v5.40.1');
    ok(!$historical_corelist->{coreSnapshotKnown}, 'older CoreList does not know the target');
    ok(!defined($historical_corelist->{nonBundledOrInsufficientModuleCount}), 'older CoreList cannot report zero');
}
is($old->{declaredModuleCount}, 3, 'same direct runtime module names');
done_testing;
