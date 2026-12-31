use strict;
use warnings;
use Text::CSV_PP 2.06;

my $csv = Text::CSV_PP->new({ binary => 1, auto_diag => 1 });
while (my $row = $csv->getline(*DATA)) {
    print "$row->[0]: $row->[1]\n";
}

__DATA__
alpha,"Tokyo, Japan"
beta,Osaka
