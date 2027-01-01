'use strict';
// Review-only staged refresh. Run in a disposable checkout; no network.
// Existing immutable facts remain in the manifest. No live publication.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { deriveCatalogue, validateCatalogue } = require('../lib/catalogue.cjs');
const catalog = require('../catalog.js');
const old = require('../catalogue-evidence.json');
const captured = require('../evidence/testers-recovery-2026-12-31.json');
const ids = ['JSON::PP', 'Text::Diff', 'List::Util', 'YAML::PP'];
const output = process.argv[2];
if (!output || process.argv.length !== 3) throw Error('Usage: node tools/stage-testers-recovery-2026-12-31.cjs NEW_OUTPUT_DIRECTORY');
assert.deepEqual(validateCatalogue(catalog, old), []);
assert.deepEqual(captured.observations.map(o => o.candidate).sort(), [...ids].sort());
const observed = new Map(old.observations.map(o => [o.id, o]));
for (const o of captured.observations) {
  const entry = catalog.modules.find(e => e.id === o.candidate);
  assert.ok(entry && entry.distribution === o.distribution && entry.version === o.version, 'Listed release changed; recapture for the new release');
  assert.equal(o.kind, 'tests');
  assert.equal(o.status, 'observed');
  if (observed.has(o.id)) assert.deepEqual(observed.get(o.id), o);
  observed.set(o.id, o);
}
const evidence = { ...old, observations: [...observed.values()] };
const next = deriveCatalogue(catalog, evidence);
assert.deepEqual(validateCatalogue(next, evidence), []);
for (const before of catalog.modules) {
  const after = next.modules.find(e => e.id === before.id);
  if (!ids.includes(before.id)) assert.deepEqual(before, after);
  else {
    assert.equal(after.provenance.tests.status, 'observed');
    assert.deepEqual(after.release, before.release);
    assert.deepEqual(after.security, before.security);
    assert.deepEqual(after.maintenance, before.maintenance);
  }
}
fs.mkdirSync(output); // Fail if output already exists.
fs.writeFileSync(path.join(output, 'catalog.js'), '"use strict";\n// Generated from reviewed, preserved observations.\nconst DISCOVERY_CATALOG = ' + JSON.stringify(next, null, 2).replaceAll('<', '\\u003c') + ';\nif (typeof module !== "undefined" && module.exports) module.exports = DISCOVERY_CATALOG;\n');
fs.writeFileSync(path.join(output, 'catalogue-evidence.json'), JSON.stringify(evidence, null, 2) + '\n');
console.log(next.modules.filter(e => e.provenance.tests.status === 'observed').length + '/' + next.modules.length + ' test-source observations; ' + evidence.observations.length + ' immutable observations total.');
