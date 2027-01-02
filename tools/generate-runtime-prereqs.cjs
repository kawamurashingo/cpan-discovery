'use strict';
// Offline publication pilot, intentionally bound to the preserved exact META capture.
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const root = path.resolve(__dirname, '..');
const capturePaths = ['evidence/pause-meta-pilot-2026-12-29.json',
  'evidence/runtime-prereqs-files-terminal-2027-01-02.json'];
const targets = ['v5.8.8', 'v5.40.1'];
const records = [];
for (const capturePath of capturePaths) {
const capture = require('../' + capturePath);
for (const row of capture.attempted) {
  if (row.status !== 'observed') continue;
  for (const target of targets) {
    const record = JSON.parse(execFileSync('perl', [path.join(root, 'tools/runtime-prereqs.pl'),
      path.join(root, capturePath), row.path, target], {encoding:'utf8'}));
    // Keep all classifier fields for inspection. Refuse a missing target during
    // generation instead of replacing a reviewed record with an unsupported one.
    if (!record.coreSnapshotKnown) throw Error('Unable to classify '+row.path+' '+target);
    // A captured META with no declared runtime requires remains unknown.
    // Keep its original evidence; do not publish a numerical record.
    if (record.status === 'unknown' && !Object.hasOwn(row.facts.prereqs?.runtime || {}, 'requires')) continue;
    if (record.status !== 'verified') throw Error('Unable to classify '+row.path+' '+target);
    records.push(record);
  }
}
}
const data = '"use strict";\n// Generated from '+capturePaths.join(', ')+' by tools/generate-runtime-prereqs.cjs.\n'+
  'const DISCOVERY_RUNTIME_PREREQS = '+JSON.stringify(records,null,2)+';\n'+
  'if (typeof module !== "undefined" && module.exports) module.exports = DISCOVERY_RUNTIME_PREREQS;\n';
fs.writeFileSync(process.argv[2] || path.join(root,'runtime-prereqs-data.js'),data);
