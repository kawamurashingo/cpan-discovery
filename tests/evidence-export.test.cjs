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
