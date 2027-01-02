'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const engine = require('../app.js');
const catalog = require('../catalog.js');
const records = require('../runtime-prereqs-data.js');
const capture = require('../evidence/pause-meta-pilot-2026-12-29.json');
const rows = (patch) => engine.search(catalog.modules, patch, catalog).map(x=>x.id).sort();
test('pilot retains exact versions, source and requirement names', () => {
  assert.equal(records.length, 12);
  for (const r of records) {
    const c = capture.attempted.find(x=>x.path===r.archivePath);
    assert.equal(r.distribution,c.facts.distribution);
    assert.equal(r.releaseVersion,c.facts.version);
    assert.equal(r.source,c.source);
    assert.equal(r.sourceSha256,c.raw_sha256);
    assert.equal(r.checkedAt,c.retrieved_at);
    assert.equal(r.dynamicConfig,c.facts.dynamicConfig);
    assert.deepEqual(Object.fromEntries(r.modules.map(m=>[m.module,m.requirement])),
      Object.fromEntries(Object.entries(c.facts.prereqs.runtime.requires).filter(([m])=>m!=='perl')));
    assert.equal(r.declaredModuleCount,r.modules.length);
    assert.equal(r.nonBundledOrInsufficientModuleCount,r.modules.filter(m=>['not_bundled','bundled_insufficient'].includes(m.status)).length);
    assert.ok(catalog.modules.some(m=>m.version===r.releaseVersion&&m.distribution===r.distribution));
  }
});
test('pilot filters only matching release and fixed target, unknown remains unknown', () => {
  assert.deepEqual(rows({runtimeDeps:'more-5.8.8'}),['Encode','File::Temp','JSON::PP']);
  assert.deepEqual(rows({runtimeDeps:'zero-5.8.8'}),['File::Path','File::Slurper','Unicode::Normalize']);
  assert.equal(rows({runtimeDeps:'zero-5.40.1'}).length,6);
  assert.equal(rows({runtimeDeps:'unknown-5.40.1'}).length,catalog.modules.length-6);
  const m = catalog.modules.find(x=>x.id==='Encode');
  assert.equal(engine.runtimePrerequisites({...m,version:'99'})[0].status,'unknown');
  assert.equal(engine.runtimePrerequisites(m,[...records,records[0]])[0].status,'unknown');
  assert.equal(engine.runtimePrerequisites(m,[])[0].nonBundledOrInsufficientModuleCount,null);
  assert.equal(engine.runtimePrerequisites(m,records.map(x=>({...x,sourceSha256:null})))[0].status,'unknown');
});
test('filter state, share URLs and evidence retain target separately from minimum Perl', () => {
  const state = engine.fromURL(engine.toURL('https://example.invalid/',{runtimeDeps:'zero-5.8.8',perl:'5.40.1',lang:'ja'}));
  assert.equal(state.perl,'5.40.1');
  assert.equal(state.runtimeDeps,'zero-5.8.8');
  const snapshot = engine.evidenceSnapshot([catalog.modules.find(x=>x.id==='Encode')],catalog);
  assert.equal(snapshot.modules[0].runtimePrerequisites[0].nonBundledOrInsufficientModuleCount,1);
  assert.equal(snapshot.modules[0].runtimePrerequisites[1].nonBundledOrInsufficientModuleCount,0);
  assert.equal(rows({runtimeDeps:'invalid'}).length,catalog.modules.length);
});
test('both languages include the explicit fixed-target filter', () => {
  const html=fs.readFileSync(require.resolve('../index.html'),'utf8');
  assert.equal((html.match(/data-filter="runtimeDeps"/g)||[]).length,2);
  for(const v of ['zero-5.8.8','more-5.8.8','unknown-5.8.8','zero-5.40.1','more-5.40.1','unknown-5.40.1']) {
    assert.equal((html.match(new RegExp('value="'+v+'"','g'))||[]).length,2);
  }
});
