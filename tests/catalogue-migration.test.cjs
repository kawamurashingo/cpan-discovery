'use strict';
const assert = require('node:assert/strict');
const test = require('node:test');
const original = require('../catalog.js');
const observations = require('../catalogue-evidence.json');
const { deriveCatalogue, validateManifest, digest, sourceURLs, importBundle } = require('../lib/catalogue.cjs');
const { migrationBaseline, prepareReleaseMigration } = require('../lib/catalogue-migration.cjs');
const recipes = require('../recipe-records.json');
const id = 'HTTP::Tiny';
const selected = catalog => catalog.modules.find(e => e.id === id);
const old = selected(original);
const next = { version: '0.999', releaseSource: 'https://metacpan.org/release/EXAMPLE/HTTP-Tiny-0.999',
  repository: 'https://github.com/EXAMPLE/example' };
const request = { baseline: migrationBaseline(original, observations), candidate: id, fromVersion: old.version, next };

test('prepare an upgrade with unknown claims and keep historical evidence byte-equivalent', () => {
  const before = JSON.stringify([original, observations, recipes]);
  const migrated = prepareReleaseMigration(original, observations, request);
  const current = selected(migrated.catalog);
  assert.equal(current.version, next.version);
  assert.deepEqual(current.releaseHistory, [{ version: old.version, releaseSource: old.release.source,
    repository: old.maintenance.repository }]);
  assert.equal(current.release.checkedAt, undefined);
  assert.equal(current.perl.minimum, null);
  assert.deepEqual(current.perl.tested, []);
  assert.equal(current.security.status, 'unknown');
  assert.equal(current.security.version, next.version);
  assert.equal(current.maintenance.commitDate, null);
  assert.equal(current.provenance, undefined);
  assert.deepEqual(current.adoption, old.adoption);
  assert.deepEqual(migrated.evidence, observations);
  assert.notEqual(migrated.evidence, observations);
  assert.deepEqual(validateManifest(migrated.evidence, migrated.catalog), []);
  assert.equal(JSON.stringify([original, observations, recipes]), before);
  assert.deepEqual(migrated.catalog.modules.filter(e => e.id !== id), original.modules.filter(e => e.id !== id));
});

test('fail closed on stale plans and preserve the original provenance for a downgrade', () => {
  assert.throws(() => prepareReleaseMigration(original, observations, { ...request, baseline: 'stale' }), /baseline changed/);
  assert.throws(() => prepareReleaseMigration(original, observations, { ...request, fromVersion: '0.001' }), /listed release changed/);
  const migrated = prepareReleaseMigration(original, observations, request);
  const seed = deriveCatalogue(migrated.catalog, migrated.evidence);
  const back = { baseline: migrationBaseline(seed, migrated.evidence), candidate: id,
    fromVersion: next.version,
    next: { version: old.version, releaseSource: old.release.source, repository: old.maintenance.repository } };
  assert.throws(() => prepareReleaseMigration(seed, migrated.evidence, {
    ...back, next: { ...back.next, repository: next.repository }
  }), /historical target sources changed/);
  const rolledBack = prepareReleaseMigration(seed, migrated.evidence, back);
  const row = selected(rolledBack.catalog);
  assert.equal(row.version, old.version);
  assert.deepEqual(row.releaseHistory, [next]);
  assert.equal(row.security.status, 'unknown');
  assert.equal(row.perl.minimum, null);
  assert.deepEqual(rolledBack.evidence, observations);
});

test('mixed new source outcomes never restore old version claims', () => {
  const prepared = prepareReleaseMigration(original, observations, request);
  const seed = deriveCatalogue(prepared.catalog, prepared.evidence);
  const e = selected(seed);
  const retrievedAt = '2026-12-07T00:00:00Z';
  function item(kind, options, body, httpStatus) {
    const raw = JSON.stringify(body);
    return { kind, candidate: e.id, distribution: e.distribution, version: e.version, options,
      responses: [{ url: sourceURLs(e, kind, options)[0], retrievedAt, raw, sha256: digest(raw), httpStatus }] };
  }
  const release = item('release', {}, { distribution: e.distribution, version: e.version,
    name: e.distribution + '-' + e.version, date: retrievedAt,
    dependency: [{ module: 'perl', phase: 'runtime', relationship: 'requires', version: '5.020' }]
  }, 200);
  const security = item('security', { commit: 'a'.repeat(40) }, {}, 503);
  const result = importBundle({ schemaVersion: '1.0.0', items: [release, security] }, seed, prepared.evidence, Date.parse(retrievedAt));
  const row = selected(result.catalog);
  assert.equal(row.perl.minimum, '5.20.0');
  assert.deepEqual(row.perl.tested, []);
  assert.equal(row.security.status, 'unknown');
  assert.equal(row.security.refreshStatus, 'unavailable');
  assert.deepEqual(row.security.affected, []);
  assert.deepEqual(result.evidence.observations.slice(0, observations.observations.length), observations.observations);
});
