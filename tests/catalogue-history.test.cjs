'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const engine = require('../lib/catalogue.cjs');

const time = '2026-12-02T00:00:00Z';
const now = Date.parse(time);
const releases = (author, version) => 'https://metacpan.org/release/' + author + '/Example-Dist-' + version;
function makeEntry(author, version) {
  return {
    id: 'Example::Dist', distribution: 'Example-Dist', version,
    release: { source: releases(author, version) },
    maintenance: { repository: 'https://github.com/' + author + '/example' },
    perl: { minimum: null, tested: [] }, adoption: {},
    security: { status: 'unknown', version, known: [], affected: [] }
  };
}
function history(entry) {
  return { version: entry.version, releaseSource: entry.release.source, repository: entry.maintenance.repository };
}
function makeRecord(entry) {
  const options = { commit: 'a'.repeat(40) };
  const raw = JSON.stringify({
    meta: { commit: 'b'.repeat(40), epoch: now / 1000 },
    dists: { 'Example-Dist': { advisories: [{
      id: 'CPANSA-Example-Dist-2026-1', distribution: 'Example-Dist', cves: [],
      affected_versions: ['<2.00'], fixed_versions: ['>=2.00']
    }] } }
  });
  return { candidate: entry.id, distribution: entry.distribution, version: entry.version,
    kind: 'security', options, responses: [{
      url: engine.sourceURLs(entry, 'security', options)[0],
      httpStatus: 200, retrievedAt: time, raw, sha256: engine.digest(raw)
    }] };
}
const catalogue = entry => ({ checkedAt: time, modules: [entry] });
const manifest = (...observations) => ({ schemaVersion: '1.0.0', kind: 'cpan-discovery-catalogue-evidence', observations });

test('only the currently listed identity contributes claims, including on rollback', () => {
  const old = makeEntry('OLDAUTHOR', '1.00');
  const current = makeEntry('NEWAUTHOR', '2.00');
  const observation = engine.observationFromResponses(makeRecord(old), old, now);
  assert.equal(observation.status, 'observed');
  current.releaseHistory = [history(old)];
  const raw = JSON.stringify({ distribution: old.distribution, version: old.version,
    name: old.distribution + '-' + old.version, date: time,
    dependency: [{ module: 'perl', phase: 'runtime', relationship: 'requires', version: '5.014' }] });
  const release = engine.observationFromResponses({ ...makeRecord(old), kind: 'release', options: {},
    responses: [{ url: engine.sourceURLs(old, 'release')[0], httpStatus: 200, retrievedAt: time,
      raw, sha256: engine.digest(raw) }] }, old, now);
  assert.equal(release.status, 'observed');
  const evidence = manifest(observation, release);
  assert.deepEqual(engine.validateManifest(evidence, catalogue(current)), []);
  const projected = engine.deriveCatalogue(catalogue(current), evidence).modules[0];
  assert.equal(projected.security.status, 'unknown');
  assert.deepEqual(projected.security.affected, []);
  assert.equal(projected.provenance, undefined);
  assert.equal(projected.perl.minimum, null);
  assert.equal(evidence.observations[0].version, '1.00');

  const downgraded = { ...old, releaseHistory: [history(current)] };
  const original = engine.deriveCatalogue(catalogue(downgraded), evidence).modules[0];
  assert.equal(original.perl.minimum, '5.14.0');
  assert.match(original.provenance.release.source, /\/OLDAUTHOR\//);
  assert.deepEqual(original.security.affected, ['CPANSA-Example-Dist-2026-1']);
  assert.throws(() => engine.importBundle({ schemaVersion: '1.0.0', items: [makeRecord(old)] },
    engine.deriveCatalogue(catalogue(current), evidence), evidence, now), /observation identity mismatch/);
});

test('undeclared, duplicate and source-mismatched historical identities fail validation', () => {
  const old = makeEntry('OLDAUTHOR', '1.00');
  const current = makeEntry('NEWAUTHOR', '2.00');
  const evidence = manifest(engine.observationFromResponses(makeRecord(old), old, now));
  assert.match(engine.validateManifest(evidence, catalogue(current)).join(' '), /unknown observation identity/);
  current.releaseHistory = [history(current)];
  assert.match(engine.validateManifest(evidence, catalogue(current)).join(' '), /duplicate historical version/);
  current.releaseHistory = [{ ...history(old), releaseSource: current.release.source }];
  assert.match(engine.validateManifest(evidence, catalogue(current)).join(' '), /exact release source required/);
});
