use strict;
use warnings;
use Data::Dumper;

local $Data::Dumper::Sortkeys = 1;
local $Data::Dumper::Terse = 1;
print Dumper({ job => 'backup', status => 'ok' });
