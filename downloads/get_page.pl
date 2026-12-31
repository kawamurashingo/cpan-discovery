use strict;
use warnings;
use HTTP::Tiny 0.096;

my $url = shift @ARGV || 'https://example.com/';
my $res = HTTP::Tiny->new(verify_SSL => 1, timeout => 10)->get($url);
die "HTTP $res->{status}: $res->{reason}\n" unless $res->{success};
print "HTTP $res->{status}\n";
