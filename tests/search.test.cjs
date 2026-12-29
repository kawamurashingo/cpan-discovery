const test = require('node:test');
const assert = require('node:assert/strict');
const engine = require('../app.js');
const catalog = require('../catalog.js');
// Evaluate the original entry set after its latest preserved evidence capture.
// A future observation must not be considered valid at an earlier fixture date.
const originalIds = ['Data::Printer', 'Text::CSV_PP', 'HTTP::Tiny'];
const original = catalog.modules.filter(entry => originalIds.includes(entry.id));
const now = Math.max(...original.flatMap(entry => Object.values(entry.provenance).map(p => Date.parse(p.retrievedAt))));
const find = patch => engine.search(original, patch, catalog, now).map(entry => entry.id);

test('module spelling, Japanese use cases and CVE identifiers are searchable', () => {
  assert.deepEqual(find({ q: 'ＨＴＴＰ－Ｔｉｎｙ' }), ['HTTP::Tiny']);
  assert.deepEqual(find({ q: 'Text CSV PP' }), ['Text::CSV_PP']);
  assert.deepEqual(find({ q: 'API 通信' }), ['HTTP::Tiny']);
  assert.deepEqual(find({ q: 'データ表示' }), ['Data::Printer']);
  assert.deepEqual(find({ q: 'CVE-2026-7017' }), ['HTTP::Tiny']);
});

test('all-word and any-word queries compose with purpose filters', () => {
  assert.deepEqual(find({ q: 'debug csv' }), []);
  assert.deepEqual(find({ q: 'debug csv', match: 'any' }).sort(), ['Data::Printer', 'Text::CSV_PP']);
  assert.deepEqual(find({ q: 'debug csv', match: 'any', purpose: 'csv' }), ['Text::CSV_PP']);
  assert.equal(find({ q: '   ' }).length, 3);
  assert.deepEqual(find({ q: '<script>alert(1)</script>' }), []);
});

test('Perl versions use components and respect the exact minimum patch version', () => {
  assert.equal(engine.comparePerl('5.10', '5.8.9'), 1);
  assert.equal(engine.comparePerl('v5.6.1', '5.6.0'), 1);
  assert.deepEqual(find({ perl: '5.6.0' }), ['HTTP::Tiny']);
  assert.deepEqual(find({ perl: '5.6.1' }), ['Text::CSV_PP', 'HTTP::Tiny']);
  assert.equal(find({ perl: '５．８．０' }).length, 3);
  assert.deepEqual(find({ perl: 'not-a-version' }), []);
});

test('declared minimums never pass a filter that requires verified tests', () => {
  const entry = structuredClone(catalog.modules[0]);
  entry.perl.tested = [];
  assert.equal(engine.search([entry], { perl: '5.32.1', perlMode: 'tested' }, catalog, now).length, 0);
  entry.provenance.tests = { status: 'observed', retrievedAt: new Date(now).toISOString() };
  entry.perl.tested = [{ version: '5.32.0', distributionVersion: entry.version, grade: 'pass', source: 'https://example.org/report' }];
  assert.equal(engine.search([entry], { perl: '5.32', perlMode: 'tested' }, catalog, now).length, 1);
  assert.equal(engine.search([entry], { perl: '5.32.1', perlMode: 'tested' }, catalog, now).length, 0);
  assert.equal(engine.search([entry], { perl: '5.34.0', perlMode: 'tested' }, catalog, now).length, 0);
});

test('security checks bind to the listed version and expire without claiming safety', () => {
  const entry = structuredClone(catalog.modules[2]);
  assert.equal(engine.securityStatus(entry, catalog, now), 'no-listed');
  assert.equal(engine.securityStatus(entry, catalog, now + 31 * 86400000), 'stale');
  entry.version = '0.082';
  assert.equal(engine.securityStatus(entry, catalog, now), 'unknown');
  entry.security.version = entry.version;
  entry.security.affected = ['CVE-2023-31486'];
  assert.equal(engine.securityStatus(entry, catalog, now + 90 * 86400000), 'affected');
  assert.deepEqual(find({ security: 'history' }), ['HTTP::Tiny']);
});

test('missing evidence is never counted as a negative advisory result or a verified fact', () => {
  const entry = { id: 'Unknown::Module', purpose: 'http', version: '1', perl: { minimum: null, tested: [] }, security: null, release: { date: null }, maintenance: { archived: null, commitDate: null }, adoption: { dependents: null, core: null, caseStudies: [] } };
  const search = patch => engine.search([entry], patch, catalog, now);
  assert.equal(search({ security: 'unknown' }).length, 1);
  assert.equal(search({ maintenance: 'unknown', adoption: 'unknown' }).length, 1);
  for (const patch of [{ security: 'no-listed' }, { perl: '5.42' }, { maintenance: 'release-year' }, { adoption: 'dependents-100' }, { adoption: 'core' }]) assert.equal(search(patch).length, 0);
});

test('maintenance signals and adoption evidence can be combined', () => {
  assert.deepEqual(find({ maintenance: 'release-year' }), ['HTTP::Tiny']);
  assert.deepEqual(find({ maintenance: 'commit-year' }), ['Text::CSV_PP', 'HTTP::Tiny']);
  assert.deepEqual(find({ maintenance: 'release-older' }), ['Data::Printer']);
  assert.deepEqual(find({ adoption: 'dependents-200' }), ['Data::Printer', 'HTTP::Tiny']);
  assert.deepEqual(find({ adoption: 'core' }), ['HTTP::Tiny']);
  assert.deepEqual(find({ adoption: 'case-study' }), []);
  assert.deepEqual(find({ perl: '5.6', security: 'no-listed', maintenance: 'release-year', adoption: 'dependents-200' }), ['HTTP::Tiny']);
});

test('unsourced values never satisfy evidence-backed filters', () => {
  const entry = structuredClone(catalog.modules[2]);
  entry.perl.source = null;
  entry.release.source = null;
  entry.maintenance.source = null;
  entry.adoption.source = null;
  entry.security.source = null;
  for (const patch of [{ perl: '5.32' }, { security: 'no-listed' }, { maintenance: 'release-year' }, { maintenance: 'commit-year' }, { adoption: 'dependents-100' }]) assert.equal(engine.search([entry], patch, catalog, now).length, 0);
});

test('sort order follows the selected observable metric', () => {
  assert.deepEqual(find({ sort: 'release' }), ['HTTP::Tiny', 'Text::CSV_PP', 'Data::Printer']);
  assert.deepEqual(find({ sort: 'dependents' }), ['HTTP::Tiny', 'Data::Printer', 'Text::CSV_PP']);
  assert.deepEqual(find({ sort: 'name' }), ['Data::Printer', 'HTTP::Tiny', 'Text::CSV_PP']);
});

test('all filters and language round-trip through a shareable URL', () => {
  const state = engine.cleanState({ q: 'HTTP API', perl: '5.32.1', perlMode: 'tested', purpose: 'http', security: 'history', maintenance: 'commit-year', adoption: 'core', sort: 'dependents', match: 'any', lang: 'ja' });
  const url = engine.toURL('https://example.org/?utm_source=example#main', state);
  assert.deepEqual(engine.fromURL(url), state);
  assert.equal(new URL(url).searchParams.get('utm_source'), 'example');
  assert.equal(engine.fromURL('https://example.org/?lang=en', 'ja').lang, 'en');
  assert.equal(engine.fromURL('https://example.org/?security=safe&sort=evil').security, 'all');
});

test('published evidence is dated, version-scoped and links to primary sources', () => {
  assert.ok(Number.isFinite(Date.parse(catalog.checkedAt)));
  assert.equal(catalog.securityDatabase.commit.length, 40);
  for (const entry of original) {
    assert.ok(engine.perlParts(entry.perl.minimum));
    assert.equal(entry.security.version, entry.version);
    for (const source of [entry.perl.source, entry.release.source, entry.maintenance.source, entry.security.source, entry.adoption.source]) assert.match(source, /^https:\/\//);
  }
  const http = catalog.modules.find(entry => entry.id === 'HTTP::Tiny');
  for (const advisory of http.security.known) {
    assert.match(advisory.affected, /^<0\.\d+$/);
    assert.ok(Number(http.version) >= Number(advisory.affected.slice(1)), advisory.id);
  }
  assert.notEqual(http.adoption.core.version, http.version, 'bundled and current CPAN versions must stay distinct');
});

test('declared downstream requirements are not production case studies', () => {
  const entry = catalog.modules.find(m => m.id === 'HTTP::API::Core');
  const edge = entry.adoption.dependencyEvidence[0];
  assert.equal(entry.adoption.dependents, 1);
  assert.equal(entry.adoption.caseStudies.length, 0);
  assert.deepEqual([edge.distribution, edge.distributionVersion, edge.module,
    edge.phase, edge.relationship, edge.requirement],
    ['Cloudflare-API', '1.011', 'HTTP::API::Core', 'runtime', 'requires', '1.08']);
  assert.equal(edge.source, 'https://metacpan.org/release/ASPEER/Cloudflare-API-1.011');
  assert.match(edge.metadataSha256, /^[a-f0-9]{64}$/);
  for (const lang of ['en', 'ja']) {
    assert.equal(engine.search(catalog.modules, { q: entry.id, lang }, catalog, now)[0].id, entry.id);
    assert.equal(engine.search([entry], { q: entry.id, lang, adoption: 'case-study' }, catalog, now).length, 0);
    assert.equal(engine.search([entry], { q: entry.id, lang, adoption: 'unknown' }, catalog, now).length, 0);
  }
  const exported = engine.evidenceSnapshot([entry], catalog, now, 'https://cpan-rescue.com/discovery/');
  assert.deepEqual(exported.modules[0].adoption.dependencyEvidence, [edge]);
});
