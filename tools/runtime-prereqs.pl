#!/usr/bin/env perl
use strict;
use warnings;
use JSON::PP ();
use Module::CoreList ();
use CPAN::Meta::Requirements ();
use version ();

# The collector has already checked release identity and JSON META v2.
# Classify declared direct module requirements, not installed distributions.
sub assess_runtime {
    my ($record, $target) = @_;
    die "target must be vMAJOR.MINOR.PATCH\n"
        unless defined($target) && $target =~ /\Av[0-9]+\.[0-9]+\.[0-9]+\z/;
    my $perl = version->parse($target)->numify;
    my $core = $Module::CoreList::version{$perl};
    my $facts = ref($record->{facts}) eq 'HASH' ? $record->{facts} : {};
    my $out = {
        distribution => $facts->{distribution}, releaseVersion => $facts->{version},
        archivePath => $record->{path}, source => $record->{source},
        sourceSha256 => $record->{raw_sha256}, checkedAt => $record->{retrieved_at},
        targetPerl => $target, coreListVersion => "$Module::CoreList::VERSION",
        coreSnapshotKnown => $core ? JSON::PP::true : JSON::PP::false,
        dynamicConfig => $facts->{dynamicConfig},
        scope => 'Declared direct runtime requires only; not a distribution count, installation, transitive dependency or safety assessment.',
        status => 'unknown', declaredModuleCount => undef,
        nonBundledOrInsufficientModuleCount => undef, coreOnly => undef,
        modules => [], perlRequirement => undef, otherRelations => {},
    };
    return $out unless ($record->{status} || '') eq 'observed'
        && ($facts->{metaSpec} || '') eq '2'
        && ($facts->{prereqsStatus} || '') eq 'declared'
        && ref($facts->{prereqs}) eq 'HASH';
    my $pr = $facts->{prereqs};
    for my $phase (qw(runtime configure build test develop)) {
        for my $relation (qw(requires recommends suggests conflicts)) {
            next if $phase eq 'runtime' && $relation eq 'requires';
            my $value = ref($pr->{$phase}) eq 'HASH' ? $pr->{$phase}{$relation} : undef;
            $out->{otherRelations}{$phase}{$relation} =
                ref($value) eq 'HASH' ? { %$value } : undef;
        }
    }
    return $out unless ref($pr->{runtime}) eq 'HASH'
        && ref($pr->{runtime}{requires}) eq 'HASH';
    my $requires = $pr->{runtime}{requires};
    my ($outside, $unknown) = (0, 0);
    for my $module (sort keys %$requires) {
        my $constraint = $requires->{$module};
        my $entry = { module => $module, requirement => $constraint,
                      bundledVersion => undef, status => 'unknown' };
        my $req = eval {
            die "invalid requirement" unless defined($constraint)
                && !ref($constraint) && length($constraint)
                && $module =~ /\A[A-Za-z_][A-Za-z0-9_]*(?:::[A-Za-z_][A-Za-z0-9_]*)*\z/;
            local $SIG{__WARN__} = sub { die @_ };
            CPAN::Meta::Requirements->from_string_hash({ $module => $constraint });
        };
        if ($module eq 'perl') {
            if ($req) {
                my $ok = eval { $req->accepts_module($module, $perl) ? 1 : 0 };
                $entry->{status} = defined($ok) ? ($ok ? 'met' : 'not_met') : 'unknown';
            }
            $out->{perlRequirement} = $entry;
            next;
        }
        if ($req && $core) {
            if (!exists $core->{$module}) {
                $entry->{status} = 'not_bundled';
            } elsif (defined $core->{$module}) {
                $entry->{bundledVersion} = "$core->{$module}";
                my $ok = eval { $req->accepts_module($module, $core->{$module}) ? 1 : 0 };
                $entry->{status} = defined($ok) ? ($ok ? 'bundled_sufficient' : 'bundled_insufficient') : 'unknown';
            } elsif ($req->requirements_for_module($module) eq '0') {
                $entry->{status} = 'bundled_sufficient';
            }
        }
        $outside++ if $entry->{status} =~ /\A(?:not_bundled|bundled_insufficient)\z/;
        $unknown++ if $entry->{status} eq 'unknown';
        push @{$out->{modules}}, $entry;
    }
    $out->{declaredModuleCount} = scalar @{$out->{modules}};
    $out->{status} = $unknown ? 'partial' : 'verified';
    $out->{nonBundledOrInsufficientModuleCount} = $unknown ? undef : $outside;
    $out->{coreOnly} = $outside ? JSON::PP::false : $unknown ? undef : JSON::PP::true;
    return $out;
}

unless (caller) {
    my ($file, $archive, $target) = @ARGV;
    die "usage: perl tools/runtime-prereqs.pl CAPTURE.json ARCHIVE_PATH vMAJOR.MINOR.PATCH\n"
        unless @ARGV == 3;
    open my $fh, '<:raw', $file or die "$file: $!";
    my $capture = JSON::PP->new->utf8->decode(do { local $/; <$fh> });
    close $fh;
    my @matches = grep { ($_->{path} || '') eq $archive } @{$capture->{attempted}};
    die "expected one exact archive capture\n" unless @matches == 1;
    print JSON::PP->new->utf8->canonical->pretty->encode(assess_runtime($matches[0], $target));
}
1;
