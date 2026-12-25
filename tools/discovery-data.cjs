'use strict';
const {modules} = require('../catalog.js');
const base = 'https://cpan-rescue.com/discovery/';
const rows = modules.map(m => {
  if (!/^[A-Za-z][A-Za-z0-9_]*(?:::[A-Za-z0-9_]+)*$/.test(m.id)) throw Error(m.id);
  const slug = m.id.replaceAll('::','-');
  const tests = m.perl.tested.filter(t => t.distributionVersion === m.version);
  const pass = tests.filter(t => t.grade === 'pass');
  return {
    module:m.id, distribution:m.distribution, version:m.version, purpose:m.purpose,
    url:base+'modules/'+slug+'/', release_source:m.release.source, checked_at:m.release.checkedAt,
    minimum_perl:m.perl.minimum, minimum_source:m.perl.source, minimum_checked_at:m.perl.checkedAt,
    tests_checked_at:m.provenance.tests.retrievedAt, tests_status:m.provenance.tests.status,
    sampled_reports:tests.length, sampled_passes:pass.length,
    example_pass:pass.length ? {perl:pass[0].version,os:pass[0].os,architecture:pass[0].architecture,
      reported_at:pass[0].reportedAt,source:pass[0].source} : null
  };
});
module.exports = {base,rows};
if (require.main === module) {
  const fs = require('node:fs');
  const file = require('node:path').resolve(__dirname,'../cpan/lib/CPAN/Discovery.pm');
  const src = fs.readFileSync(file,'utf8');
  const marker = '\n__DATA__\n';
  if (!src.includes(marker)) throw Error('Missing DATA marker');
  fs.writeFileSync(file,src.split(marker)[0]+marker+JSON.stringify(rows,null,2)+'\n');
}
