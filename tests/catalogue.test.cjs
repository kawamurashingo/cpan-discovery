'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const engine = require('../lib/catalogue.cjs');
const search = require('../app.js');
const catalog = require('../catalog.js');
const evidence = require('../catalogue-evidence.json');
const now = Date.parse('2026-12-06T23:59:59Z');
const time = '2026-12-02T00:00:00Z';
const commit = 'a'.repeat(40);
const empty = () => ({ schemaVersion: '1.0.0', kind: 'cpan-discovery-catalogue-evidence', observations: [] });
const entry = () => structuredClone(catalog.modules.find(e => e.id === 'HTTP::Tiny'));
function item(kind, body, retrievedAt = time) {
  const e = entry();
  const options = kind === 'security' ? { commit } : kind === 'tests' ? { since: '2026-09-01T00:00:00Z' } : {};
  const raw = JSON.stringify(body);
  return { kind, candidate: e.id, distribution: e.distribution, version: e.version, options, responses: [{ url: engine.sourceURLs(e, kind, options)[0], httpStatus: 200, retrievedAt, raw, sha256: engine.digest(raw) }] };
}
function database(range = '<0.095', generatedAt = '2026-12-01T00:00:00Z') {
  return { meta: { commit: 'b'.repeat(40), epoch: Date.parse(generatedAt) / 1000 }, dists: { 'HTTP-Tiny': { advisories: [{ id: 'CPANSA-HTTP-Tiny-2026-1', distribution: 'HTTP-Tiny', cves: ['CVE-2026-1'], affected_versions: [range], fixed_versions: ['>=0.095'] }] }, 'HTTP-Tiny-Other': { advisories: [] } } };
}
function report(grade = 'pass') {
  return { guid: '00000000-0000-0000-0000-000000000001', dist: 'HTTP-Tiny', version: '0.096', grade, perl: '5.42.3', osname: 'linux', platform: 'x86_64-linux', date: '2026-12-01T00:00:00Z' };
}
function run(items, previous = empty(), base = catalog) { return engine.importBundle({ schemaVersion: '1.0.0', items }, base, previous, now); }
const http = result => result.catalog.modules.find(e => e.id === 'HTTP::Tiny');

test('Perl module versions and supported range expressions use Perl ordering', () => {
  assert.equal(engine.compareVersion('1.2', '1.020'), 1);
  assert.equal(engine.compareVersion('v1.2.3', '1.002003'), 0);
  assert.equal(engine.compareVersion('0.096', '0.095'), 1);
  assert.equal(engine.compareVersion('1.2_01', '1.2'), null);
  assert.equal(engine.matchesRange('0.050', '>=0.010, <0.093'), true);
  assert.equal(engine.affectedBy('0.096', ['<0.010', '>=0.095']), true);
  assert.equal(engine.matchesRange('0.096', 'before the next release'), null);
});

test('advisories bind to the exact distribution/version and preserve unknown ranges', () => {
  const result = run([item('security', database())]);
  const e = http(result);
  assert.equal(search.securityStatus(e, result.catalog, now), 'no-listed');
  assert.equal(e.security.database.commit, commit);
  assert.equal(e.security.known[0].matches, false);
  const unknown = run([item('security', database('not a supported expression'))]);
  assert.equal(search.securityStatus(http(unknown), unknown.catalog, now), 'unknown');
  e.version = '0.094';
  assert.equal(search.securityStatus(e, result.catalog, now), 'unknown');
  const absent = database(); delete absent.dists['HTTP-Tiny'];
  const noRecord = run([item('security', absent)]);
  assert.equal(http(noRecord).security.known.length, 0);
  assert.equal(http(noRecord).security.recordPresent, false);
  assert.ok(noRecord.evidence.observations[0].data.distributionNames.includes('HTTP-Tiny-Other'));
});

test('fresh retrieval cannot renew an old database and partial refresh cannot renew security', () => {
  const old = run([item('security', database('<0.095', '2026-10-01T00:00:00Z'))]);
  assert.equal(search.securityStatus(http(old), old.catalog, now), 'stale');
  const fresh = run([item('security', database())]);
  const release = { distribution: 'HTTP-Tiny', version: '0.096', name: 'HTTP-Tiny-0.096', date: '2026-06-08T00:00:00Z', dependency: [{ module: 'perl', phase: 'runtime', relationship: 'requires', version: '5.006' }] };
  const next = run([item('release', release, '2026-12-03T00:00:00Z')], fresh.evidence, fresh.catalog);
  assert.equal(http(next).security.checkedAt, http(fresh).security.checkedAt);
  assert.equal(http(next).perl.minimum, '5.6.0');
  assert.equal(search.securityStatus(http(next), next.catalog, now + 31 * 86400000), 'stale');
});

test('a later retrieval of an older advisory generation cannot replace a newer finding', () => {
  for (const [newRange, oldRange, expected] of [
    ['<0.100', '<0.095', 'affected'],
    ['<0.095', '<0.100', 'no-listed'],
  ]) {
    const first = run([item('security', database(newRange))]);
    const old = item('security', database(oldRange, '2026-11-20T00:00:00Z'), '2026-12-03T00:00:00Z');
    const result = run([old], first.evidence, first.catalog);
    assert.equal(search.securityStatus(http(result), result.catalog, now), expected);
    assert.deepEqual(http(result).security, http(first).security);
    assert.deepEqual(http(result).provenance.security, http(first).provenance.security);
    const archived = result.evidence.observations[1];
    assert.equal(archived.retrievedAt, '2026-12-03T00:00:00Z');
    assert.equal(archived.data.generatedAt, '2026-11-20T00:00:00.000Z');
    assert.deepEqual(engine.validateCatalogue(result.catalog, result.evidence), []);
  }
});

test('failed refreshes preserve history and positive findings without becoming negative results', () => {
  for (const [range, expected] of [['<0.100', 'affected'], ['<0.095', 'unknown']]) {
    const first = run([item('security', database(range))]);
    const failed = item('security', { message: 'unavailable' }, '2026-12-03T00:00:00Z');
    failed.responses[0].httpStatus = 503;
    const result = run([failed], first.evidence, first.catalog);
    assert.equal(result.evidence.observations.length, 2);
    assert.deepEqual(result.evidence.observations[0], first.evidence.observations[0]);
    assert.equal(http(result).provenance.security.status, 'unavailable');
    assert.equal(http(result).security.checkedAt, time);
    assert.equal(search.securityStatus(http(result), result.catalog, now), expected);
  }
});

test('hashes, source identity and retrieval times are checked before import', () => {
  const damaged = item('security', database()); damaged.responses[0].raw += ' ';
  assert.throws(() => run([damaged]), /hash mismatch/);
  const url = item('security', database()); url.responses[0].url = 'https://example.invalid/data';
  assert.throws(() => run([url]), /source URL/);
  const future = item('security', database(), '2027-01-01T00:00:00Z');
  assert.throws(() => run([future]), /future retrieval/);
  const invalid = item('security', database()); invalid.responses[0].raw = '{'; invalid.responses[0].sha256 = engine.digest('{');
  assert.equal(http(run([invalid])).provenance.security.status, 'unavailable');
  const changed = item('release', { distribution: 'HTTP-Tiny', version: '0.082', name: 'HTTP-Tiny-0.082' });
  assert.equal(http(run([changed])).provenance.release.status, 'unavailable');
});

test('report filters require a recent captured PASS for the listed release and exact requested patch', () => {
  const result = run([item('tests', [report()])]);
  const e = http(result);
  const count = perl => search.search([e], { perl, perlMode: 'tested' }, result.catalog, now).length;
  assert.equal(count('5.42'), 1);
  assert.equal(count('5.42.3'), 1);
  assert.equal(count('5.42.2'), 0);
  assert.equal(count('５．４２．２'), 0);
  assert.equal(search.search([e], { perlMode: 'tested' }, result.catalog, now + 91 * 86400000).length, 0);
  for (const grade of ['fail', 'na', 'unknown']) {
    const failed = run([item('tests', [report(grade)])]);
    assert.equal(search.search([http(failed)], { perl: '5.42', perlMode: 'tested' }, failed.catalog, now).length, 0);
    assert.equal(http(failed).perl.testSummary.counts[grade], 1);
  }
  const wrong = report(); wrong.version = '0.082';
  assert.equal(http(run([item('tests', [wrong])])).provenance.tests.status, 'unavailable');
});

test('release-candidate reports are retained without claiming final-patch compatibility', () => {
  const rc = { ...report(), perl: '5.30.0 RC2' };
  const stable = { ...report('fail'), perl: '5.30.0', guid: '00000000-0000-0000-0000-000000000002' };
  const result = run([item('tests', [rc, stable])]);
  const e = http(result);
  assert.equal(e.provenance.tests.status, 'observed');
  assert.deepEqual(e.perl.testSummary.counts, { pass: 1, fail: 1, na: 0, unknown: 0 });
  assert.equal(e.perl.tested.find(r => r.grade === 'pass').version, '5.30.0 RC2');
  for (const perl of ['', '5.30', '5.30.0']) {
    assert.equal(search.search([e], { perl, perlMode: 'tested' }, result.catalog, now).length, 0);
  }
  assert.deepEqual(engine.validateCatalogue(result.catalog, result.evidence), []);
  const good = run([item('tests', [rc, { ...stable, grade: 'pass' }])]);
  assert.equal(search.search([http(good)], { perl: '5.30.0', perlMode: 'tested' }, good.catalog, now).length, 1);
  for (const perl of ['', '5.30.0 RC0', '5.30.0 RC', '5.30.0 garbage', '5.30', 5.30]) {
    const bad = run([item('tests', [{ ...rc, perl }, stable])]);
    assert.equal(http(bad).provenance.tests.status, 'unavailable');
  }
  for (const invalid of [{ osname: '' }, { platform: '' }, { version: '0.082' }, { date: '2027-01-01T00:00:00Z' }]) {
    const bad = run([item('tests', [{ ...rc, ...invalid }])]);
    assert.equal(http(bad).provenance.tests.status, 'unavailable');
  }
});

test('capture retains all-grade counts and makes sampling and immutable history explicit', () => {
  const reports = Array.from({ length: 65 }, (_, i) => ({ ...report(i === 0 ? 'fail' : 'pass'), guid: '00000000-0000-0000-0000-' + String(i + 1).padStart(12, '0'), date: new Date(Date.parse('2026-12-01T00:00:00Z') + i * 1000).toISOString() }));
  const result = run([item('tests', reports)]);
  assert.equal(http(result).perl.tested.length, 60);
  assert.deepEqual(http(result).perl.testSummary.counts, { pass: 64, fail: 1, na: 0, unknown: 0 });
  const repeated = run([item('tests', reports)], result.evidence, result.catalog);
  assert.deepEqual(repeated, result);
  const duplicated = { schemaVersion: '1.0.0', items: [item('tests', reports), item('tests', reports)] };
  assert.throws(() => engine.importBundle(duplicated, catalog, empty(), now), /duplicate provider/);
});

test('published facts and exported observations agree and tampered claims are rejected', () => {
  assert.deepEqual(engine.validateCatalogue(catalog, evidence), []);
  assert.equal(evidence.observations.length >= 12, true);
  const changed = structuredClone(catalog); changed.modules[2].security.affected = ['invented'];
  assert.match(engine.validateCatalogue(changed, evidence).join(), /do not match/);
  const bad = structuredClone(evidence); bad.observations[0].data.version = 'changed';
  assert.match(engine.validateManifest(bad, catalog).join(), /hash mismatch/);
  const { buildRegistry, validateRegistry } = require('../lib/registry.cjs');
  const registry = buildRegistry();
  registry.catalogue.modules = structuredClone(registry.catalogue.modules);
  registry.catalogue.modules[0].provenance.tests.status = 'invented';
  assert.match(validateRegistry(registry).join(), /catalogue/);
});

test('import rejects corrupted existing history or drifted catalogue', () => {
  const baseline = run([item('security', database())]);
  const incoming = { schemaVersion: '1.0.0', items: [item('tests', [report()])] };

  const damagedHistory = structuredClone(baseline.evidence);
  damagedHistory.observations[0].data.version = '0.000';
  assert.throws(
    () => engine.importBundle(incoming, baseline.catalog, damagedHistory, now),
    /existing catalogue evidence invalid:.*hash mismatch/
  );

  const driftedCatalogue = structuredClone(baseline.catalog);
  driftedCatalogue.modules.find(e => e.id === 'HTTP::Tiny').security.affected = ['invented'];
  assert.throws(
    () => engine.importBundle(incoming, driftedCatalogue, baseline.evidence, now),
    /existing catalogue evidence invalid:.*do not match/
  );

  const result = engine.importBundle(incoming, baseline.catalog, baseline.evidence, now);
  assert.equal(result.evidence.observations.length, 2);
  assert.deepEqual(result.evidence.observations[0], baseline.evidence.observations[0]);
});

test('import command is review-only by default and a bad hash leaves files unchanged', () => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'discovery-catalogue-'));
  const root = path.resolve(__dirname, '..');
  const filenames = ['catalog.js', 'catalogue-evidence.json'];
  const before = filenames.map(name => engine.digest(fs.readFileSync(path.join(root, name), 'utf8')));
  try {
    const input = path.join(directory, 'bundle.json');
    const bundle = { schemaVersion: '1.0.0', items: [item('tests', [report()])] };
    fs.writeFileSync(input, JSON.stringify(bundle));
    const output = execFileSync(process.execPath, ['tools/import_catalogue.cjs', input], { cwd: root, encoding: 'utf8' });
    assert.match(output, /Review only/);
    bundle.items[0].responses[0].raw += ' ';
    fs.writeFileSync(input, JSON.stringify(bundle));
    assert.throws(() => execFileSync(process.execPath, ['tools/import_catalogue.cjs', input, '--apply'], { cwd: root, stdio: 'pipe' }));
    assert.deepEqual(filenames.map(name => engine.digest(fs.readFileSync(path.join(root, name), 'utf8'))), before);
  } finally { fs.rmSync(directory, { recursive: true, force: true }); }
});
