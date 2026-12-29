'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const engine = require('../app.js');
const catalog = require('../catalog.js');
const now = Date.parse('2026-12-25T00:00:00Z');

test('export preserves search order, exact versions and sources without UI text', () => {
  const rows = engine.search(catalog.modules, {purpose:'json'}, catalog, now);
  assert.ok(rows.some(row => row.id === 'JSON::PP'));
  const snapshot = engine.evidenceSnapshot(rows.map(row => ({...row, searchText:'PRIVATE'})), catalog, now);
  assert.equal(snapshot.kind, 'cpan-discovery-search-evidence');
  assert.equal(snapshot.evaluatedAt, new Date(now).toISOString());
  assert.ok(!JSON.stringify(snapshot).includes('PRIVATE'));
  assert.deepEqual(snapshot.modules.map(m => m.id), rows.map(m => m.id));
  snapshot.modules.forEach((m,i) => {
    assert.equal(m.version, rows[i].version);
    assert.deepEqual(m.provenance, rows[i].provenance);
    assert.deepEqual(m.perl, rows[i].perl);
  });
});

test('missing tests and expired advisory checks remain explicit', () => {
  const later = Date.parse('2027-06-01T00:00:00Z');
  const {modules} = engine.evidenceSnapshot(catalog.modules, catalog, later);
  assert.ok(modules.some(m => m.securityStatus === 'stale'));
  assert.ok(modules.every(m => m.securityStatus !== 'no-listed'));
  for (const m of modules.filter(m => m.provenance.tests?.status === 'unavailable')) {
    assert.equal(m.sourceStatus.tests, 'unknown');
  }
  assert.deepEqual(engine.evidenceSnapshot([], catalog, now).modules, []);
});

test('each language has one initially disabled JSON export button', () => {
  const html = fs.readFileSync(require.resolve('../index.html'), 'utf8');
  for (const lang of ['en','ja']) {
    const section = html.split('data-lang="' + lang + '"')[1].split('data-lang=')[0];
    assert.equal(section.match(/data-export-evidence disabled/g)?.length, 1);
  }
});

test('shared evidence resolves beneath its publication directory without search or local details', () => {
  const snapshot = url => engine.evidenceSnapshot(catalog.modules, catalog, now, url);
  const data = snapshot('https://user:secret@example.org/discovery/index.html?q=private#frag');
  assert.equal(data.evidenceBaseUrl, 'https://example.org/discovery/');
  for (const m of data.modules) {
    for (const source of Object.values(m.provenance)) {
      if (source.preservedRecord) assert.equal(new URL(source.preservedRecord, data.evidenceBaseUrl).href,
        'https://example.org/discovery/api/v1/catalogue/observations/' + source.id + '.json');
    }
  }
  assert.equal(snapshot('file:///private/index.html').evidenceBaseUrl, 'https://cpan-rescue.com/discovery/');
  assert.equal(snapshot('https://example.org/?q=private').evidenceBaseUrl, 'https://example.org/');
});

test('coverage retains mixed dates and database revisions without renewing old or missing records', () => {
  const old = '2026-12-06T00:00:00.000Z', recent = '2026-12-29T09:24:00.000Z';
  const a = 'a'.repeat(40), b = 'b'.repeat(40);
  function entry(id, time, commit) {
    const source = 'https://raw.githubusercontent.com/briandfoy/cpan-security-advisory/' + commit + '/cpan-security-advisory.json';
    const obs = id.repeat(64);
    return {id, version:'1.0', provenance:{security:{id:obs,status:'observed',retrievedAt:time,source}},
      security:{version:'1.0',observationId:obs,checkedAt:time,source,refreshStatus:'observed',database:{commit,updatedAt:time,url:source}}};
  }
  const oldRecord = entry('1',old,a), newRecord = entry('2',recent,b);
  const failed = entry('3',recent,b);
  failed.provenance.security.status = 'unavailable';
  // Retained positive evidence from an earlier successful observation.
  failed.security.affected = ['historic-positive'];
  const mismatch = entry('4',recent,b); mismatch.security.version = '0.9';
  const missing = {id:'5',version:'1.0'};
  const malformed = entry('6',recent,b); malformed.provenance.security.retrievedAt = 'not a date';
  const entries = [oldRecord,newRecord,failed,mismatch,missing,malformed];
  const summary = engine.catalogueCoverage(entries);
  assert.equal(summary.total,6);
  assert.deepEqual(summary.sourceChecks.security,{observed:3,unavailable:1,missingOrInvalid:2,oldestObservedAt:old,newestObservedAt:recent});
  assert.equal(summary.sourceChecks.tests.missingOrInvalid,6);
  assert.deepEqual(summary.securityDatabases,[{commit:a,generatedAt:old,count:1},{commit:b,generatedAt:recent,count:1}]);
  assert.equal(summary.observedSecurityWithoutMatchingDatabase,1);
  assert.deepEqual(engine.catalogueCoverage(entries.slice().reverse()),summary);
  const empty = engine.evidenceSnapshot([],catalog,now);
  assert.equal(empty.coverage.total,0);
  assert.equal(empty.coverage.sourceChecks.security.oldestObservedAt,null);
  assert.equal(empty.coverage.securityDatabases.length,0);
  const subset = engine.evidenceSnapshot([catalog.modules[0]],catalog,now);
  assert.equal(subset.coverage.total,1);
  assert.deepEqual(subset.securityDatabase,catalog.securityDatabase);
  assert.equal(subset.legacyHeaderScope,engine.legacyHeaderScope);
});
