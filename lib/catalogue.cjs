'use strict';
const crypto = require('node:crypto');
const digest = text => crypto.createHash('sha256').update(text, 'utf8').digest('hex');
const kinds = ['release', 'repository', 'security', 'tests'];
const sha = value => /^[a-f0-9]{40}$/.test(value || '');
const hash = value => /^[a-f0-9]{64}$/.test(value || '');
const object = value => value && typeof value === 'object' && !Array.isArray(value);
const ensure = (condition, message) => { if (!condition) throw new Error(message); };
const timestamp = value => typeof value === 'string' && /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d{1,3})?Z$/.test(value) && Number.isFinite(Date.parse(value));
const utc = value => typeof value === 'string' ? value + (/Z$|[+-]\d\d:\d\d$/.test(value) ? '' : 'Z') : null;

function moduleVersion(value) {
  if (typeof value !== 'string' || value.includes('_')) return null;
  if (/^v?\d+(?:\.\d+){2,}$/.test(value)) return value.replace(/^v/, '').split('.').map(Number);
  if (!/^\d+(?:\.\d+)?$/.test(value)) return null;
  const [major, fraction = ''] = value.split('.');
  const padded = fraction.padEnd(Math.ceil(fraction.length / 3) * 3, '0');
  return [Number(major), ...(padded.match(/\d{3}/g) || []).map(Number)];
}
function compareVersion(left, right) {
  const a = moduleVersion(left), b = moduleVersion(right);
  if (!a || !b) return null;
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    if ((a[i] || 0) !== (b[i] || 0)) return (a[i] || 0) > (b[i] || 0) ? 1 : -1;
  }
  return 0;
}
// CPAN module versions follow Perl version semantics, not semver or parseFloat.
// Unsupported expressions are unknown and cannot produce a negative verdict.
function matchesRange(version, expression) {
  if (typeof expression !== 'string' || !expression.trim()) return null;
  let unknown = false;
  for (const part of expression.split(',')) {
    const match = part.trim().match(/^(<=|>=|==|!=|<|>)\s*(v?\d+(?:\.\d+)*)$/);
    const cmp = match && compareVersion(version, match[2]);
    if (cmp === null || !match) { unknown = true; continue; }
    const passed = { '<': cmp < 0, '<=': cmp <= 0, '>': cmp > 0, '>=': cmp >= 0, '==': cmp === 0, '!=': cmp !== 0 }[match[1]];
    if (!passed) return false;
  }
  return unknown ? null : true;
}
function affectedBy(version, ranges) {
  if (!Array.isArray(ranges) || !ranges.length) return null;
  const results = ranges.map(range => matchesRange(version, range));
  return results.includes(true) ? true : results.includes(null) ? null : false;
}

function sourceURLs(entry, kind, options = {}) {
  if (kind === 'release') {
    const match = entry.release.source.match(/^https:\/\/metacpan\.org\/release\/([A-Z0-9]+)\/([^/?#]+)$/);
    ensure(match && match[2] === entry.distribution + '-' + entry.version, 'exact release source required');
    return ['https://fastapi.metacpan.org/v1/release/' + match[1] + '/' + match[2]];
  }
  if (kind === 'repository') {
    const forge = entry.maintenance.repository.match(/^https:\/\/codeberg\.org\/([\w.-]+\/[\w.-]+)$/);
    if (forge) {
      const url = 'https://codeberg.org/api/v1/repos/' + forge[1];
      return [url, url + '/commits?limit=1'];
    }
    const match = entry.maintenance.repository.match(/^https:\/\/github\.com\/([\w.-]+\/[\w.-]+)$/);
    ensure(match, 'supported repository source required');
    const url = 'https://api.github.com/repos/' + match[1];
    return [url, url + '/commits?per_page=1'];
  }
  if (kind === 'security') {
    ensure(sha(options.commit), 'pinned CPANSA commit required');
    return ['https://raw.githubusercontent.com/briandfoy/cpan-security-advisory/' + options.commit + '/cpan-security-advisory.json'];
  }
  ensure(kind === 'tests' && timestamp(options.since), 'bounded CPAN Testers query required');
  return ['https://api.cpantesters.org/v3/summary/' + encodeURIComponent(entry.distribution) + '/' + encodeURIComponent(entry.version) + '?since=' + encodeURIComponent(options.since)];
}

function extract(entry, kind, bodies, retrievedAt, options) {
  if (kind === 'release') {
    const release = bodies[0].release || bodies[0];
    ensure(release.distribution === entry.distribution && String(release.version) === entry.version && release.name === entry.distribution + '-' + entry.version, 'release version/distribution mismatch');
    const date = utc(release.date);
    ensure(timestamp(date) && Date.parse(date) <= Date.parse(retrievedAt), 'invalid release date');
    const requirements = (release.dependency || []).filter(d => d.module === 'perl' && d.phase === 'runtime' && d.relationship === 'requires');
    ensure(requirements.length <= 1, 'ambiguous Perl runtime requirement');
    const required = requirements.length ? String(requirements[0].version) : null;
    const parts = required === null ? null : moduleVersion(required);
    ensure(required === null || parts, 'unsupported Perl minimum');
    return { distribution: release.distribution, version: String(release.version), name: release.name, releasedAt: date, declaredPerl: required, minimumPerl: parts ? [...parts, 0, 0].slice(0, 3).join('.') : null };
  }
  if (kind === 'repository') {
    const [repository, commits] = bodies;
    ensure(repository.html_url === entry.maintenance.repository && typeof repository.archived === 'boolean' && Array.isArray(commits) && commits.length === 1 && sha(commits[0].sha), 'repository/head mismatch');
    const head = commits[0], committedAt = utc(head.commit?.committer?.date);
    ensure(timestamp(committedAt) && Date.parse(committedAt) <= Date.parse(retrievedAt), 'invalid commit date');
    return { repository: repository.html_url, archived: repository.archived, commit: head.sha, committedAt };
  }
  if (kind === 'security') {
    const database = bodies[0];
    ensure(object(database.dists) && sha(database.meta?.commit) && Number.isInteger(database.meta.epoch), 'incomplete CPANSA database');
    const generatedAt = new Date(database.meta.epoch * 1000).toISOString();
    ensure(Date.parse(generatedAt) <= Date.parse(retrievedAt), 'future CPANSA generation date');
    const distributionNames = Object.keys(database.dists).sort();
    const record = database.dists[entry.distribution];
    ensure(!record || Array.isArray(record.advisories), 'malformed CPANSA distribution record');
    const advisories = (record?.advisories || []).map(advisory => {
      ensure(advisory.distribution === entry.distribution && /^CPANSA-[\w.-]+$/.test(advisory.id || '') && Array.isArray(advisory.affected_versions) && advisory.affected_versions.every(v => typeof v === 'string'), 'malformed or unrelated advisory');
      ensure(Array.isArray(advisory.cves) && advisory.cves.every(v => /^CVE-\d{4}-\d+$/.test(v)), 'invalid advisory CVE identifiers');
      return { id: advisory.id, cves: advisory.cves, affectedVersions: advisory.affected_versions, fixedVersions: advisory.fixed_versions || [] };
    });
    return { distribution: entry.distribution, version: entry.version, databaseCommit: options.commit, generatedFromCommit: database.meta.commit, generatedAt, distributionNames, recordPresent: Boolean(record), advisories };
  }
  const reports = bodies[0];
  ensure(Array.isArray(reports), 'CPAN Testers summary must be an array');
  const counts = { pass: 0, fail: 0, na: 0, unknown: 0 }, ids = new Set();
  const selected = reports.map(report => {
    ensure(report.dist === entry.distribution && String(report.version) === entry.version, 'CPAN Testers distribution/version mismatch');
    ensure(/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(report.guid || '') && !ids.has(report.guid), 'invalid or duplicate report GUID');
    ids.add(report.guid);
    ensure(Object.hasOwn(counts, report.grade), 'unsupported report grade');
    // CPAN Testers also reports explicitly labelled release candidates (e.g. 5.30.0 RC2).
    // Preserve the raw interpreter label; never treat it as a final patch.
    ensure(typeof report.perl === 'string' && /^5\.\d+\.\d+(?: RC[1-9]\d*)?$/.test(report.perl) && report.osname && report.platform && timestamp(report.date), 'missing exact report environment');
    ensure(Date.parse(report.date) <= Date.parse(retrievedAt) && Date.parse(report.date) >= Date.parse(options.since), 'report outside captured time window');
    counts[report.grade]++;
    return { guid: report.guid, grade: report.grade, distribution: report.dist, version: String(report.version), perl: report.perl, os: report.osname, architecture: report.platform, reportedAt: report.date };
  }).sort((a, b) => b.reportedAt.localeCompare(a.reportedAt) || a.guid.localeCompare(b.guid));
  return { since: options.since, total: reports.length, counts, selection: 'newest 60 summaries, all grades; counts describe the complete returned response, not all CPAN tests', reports: selected.slice(0, 60) };
}

function observationFromResponses(item, entry, now = Date.now()) {
  ensure(kinds.includes(item.kind) && item.candidate === entry.id && item.distribution === entry.distribution && item.version === entry.version, 'observation identity mismatch');
  const urls = sourceURLs(entry, item.kind, item.options || {});
  ensure(Array.isArray(item.responses) && item.responses.length === urls.length, 'source response count mismatch');
  const bodies = [], sources = [];
  let error = null;
  for (let i = 0; i < urls.length; i++) {
    const response = item.responses[i];
    ensure(response.url === urls[i], 'unexpected source URL');
    ensure(timestamp(response.retrievedAt) && Date.parse(response.retrievedAt) <= now + 300000, 'invalid or future retrieval time');
    ensure(typeof response.raw === 'string' && response.sha256 === digest(response.raw), 'raw upstream response hash mismatch');
    sources.push({ url: response.url, retrievedAt: response.retrievedAt, sha256: response.sha256, httpStatus: response.httpStatus });
    if (response.httpStatus !== 200) error = response.httpStatus === null ? 'fetch-unavailable' : 'http-' + response.httpStatus;
    if (!error) { try { bodies.push(JSON.parse(response.raw)); } catch (_) { error = 'invalid-json'; } }
  }
  const retrievedAt = sources.map(s => s.retrievedAt).sort().at(-1);
  let data = null;
  if (!error) { try { data = extract(entry, item.kind, bodies, retrievedAt, item.options || {}); } catch (e) { error = e.message; } }
  const result = { kind: item.kind, candidate: entry.id, distribution: entry.distribution, version: entry.version, retrievedAt, options: item.options || {}, sources, status: error ? 'unavailable' : 'observed', error, preservation: 'selected factual records; original response SHA-256 retained for re-fetch verification', data };
  result.dataSha256 = digest(JSON.stringify(data));
  result.id = digest(JSON.stringify(result));
  return result;
}

// A reviewed catalogue change may declare old identities. Keep the source
// identities that were valid for each version, not the new release's author
// or repository. The collector and importer still target the listed release.
function evidenceIdentityIndex(catalog) {
  const candidates = new Map();
  for (const entry of catalog.modules) {
    const versions = new Map([[entry.version, entry]]);
    candidates.set(entry.id, versions);
    if (!Object.hasOwn(entry, 'releaseHistory')) continue;
    ensure(Array.isArray(entry.releaseHistory), 'invalid release history');
    for (const old of entry.releaseHistory) {
      ensure(old && typeof old.version === 'string' && moduleVersion(old.version)
        && !versions.has(old.version), 'invalid or duplicate historical version');
      ensure(typeof old.releaseSource === 'string' && typeof old.repository === 'string', 'invalid historical sources');
      const identity = {
        id: entry.id, distribution: entry.distribution, version: old.version,
        release: { source: old.releaseSource },
        maintenance: { repository: old.repository }
      };
      sourceURLs(identity, 'release');
      sourceURLs(identity, 'repository');
      versions.set(old.version, identity);
    }
  }
  return candidates;
}

function validateManifest(manifest, catalog) {
  const errors = [], ids = new Set();
  if (manifest?.schemaVersion !== '1.0.0' || manifest.kind !== 'cpan-discovery-catalogue-evidence' || !Array.isArray(manifest.observations)) return ['invalid catalogue evidence manifest'];
  let identities;
  try { identities = evidenceIdentityIndex(catalog); } catch (e) { return [e.message]; }
  for (const o of manifest.observations) {
    try {
      const entry = identities.get(o.candidate)?.get(o.version);
      ensure(entry && o.distribution === entry.distribution && o.version === entry.version && kinds.includes(o.kind), 'unknown observation identity');
      const { id, ...content } = o;
      ensure(hash(id) && !ids.has(id) && digest(JSON.stringify(content)) === id, 'observation hash mismatch or duplicate');
      ids.add(id);
      ensure(timestamp(o.retrievedAt) && hash(o.dataSha256) && digest(JSON.stringify(o.data)) === o.dataSha256, 'observation data hash/time mismatch');
      const urls = sourceURLs(entry, o.kind, o.options);
      ensure(o.sources.length === urls.length && o.sources.every((s, i) => s.url === urls[i] && timestamp(s.retrievedAt) && hash(s.sha256)) && o.retrievedAt === o.sources.map(s => s.retrievedAt).sort().at(-1), 'invalid provenance');
      ensure(['observed', 'unavailable'].includes(o.status) && (o.status === 'observed' ? o.data !== null && o.error === null && o.sources.every(s => s.httpStatus === 200) : o.data === null && typeof o.error === 'string' && o.error.length > 0), 'invalid observation outcome');
      if (o.status === 'observed') {
        const d = o.data;
        const past = date => timestamp(date) && Date.parse(date) <= Date.parse(o.retrievedAt);
        if (o.kind === 'release') {
          ensure(d.distribution === entry.distribution && d.version === entry.version && d.name === entry.distribution + '-' + entry.version && past(d.releasedAt), 'invalid release facts');
          const parts = d.declaredPerl === null ? null : moduleVersion(d.declaredPerl);
          ensure(d.minimumPerl === (parts ? [...parts, 0, 0].slice(0, 3).join('.') : null), 'invalid Perl minimum');
        } else if (o.kind === 'repository') ensure(d.repository === entry.maintenance.repository && typeof d.archived === 'boolean' && sha(d.commit) && past(d.committedAt), 'invalid repository facts');
        else if (o.kind === 'security') {
          ensure(d.distribution === entry.distribution && d.version === entry.version && d.databaseCommit === o.options.commit && sha(d.generatedFromCommit) && past(d.generatedAt), 'invalid advisory snapshot');
          ensure(Array.isArray(d.distributionNames) && d.distributionNames.every(n => typeof n === 'string') && new Set(d.distributionNames).size === d.distributionNames.length && d.recordPresent === d.distributionNames.includes(entry.distribution) && Array.isArray(d.advisories) && (d.recordPresent || d.advisories.length === 0), 'incomplete advisory name index');
          for (const a of d.advisories) ensure(a.id.startsWith('CPANSA-' + entry.distribution + '-') && Array.isArray(a.cves) && a.cves.every(cve => /^CVE-\d{4}-\d+$/.test(cve)) && Array.isArray(a.affectedVersions) && a.affectedVersions.every(v => typeof v === 'string') && Array.isArray(a.fixedVersions) && a.fixedVersions.every(v => typeof v === 'string'), 'invalid advisory range record');
        } else {
          ensure(d.since === o.options.since && Number.isInteger(d.total) && d.total >= 0 && Array.isArray(d.reports) && d.reports.length === Math.min(60, d.total) && Object.keys(d.counts).sort().join(',') === 'fail,na,pass,unknown' && Object.values(d.counts).every(c => Number.isInteger(c) && c >= 0) && Object.values(d.counts).reduce((a, b) => a + b, 0) === d.total, 'invalid report counts');
          const sample = extract(entry, 'tests', [d.reports.map(r => ({ guid: r.guid, grade: r.grade, dist: r.distribution, version: r.version, perl: r.perl, osname: r.os, platform: r.architecture, date: r.reportedAt }))], o.retrievedAt, o.options);
          ensure(JSON.stringify(sample.reports) === JSON.stringify(d.reports) && Object.keys(d.counts).every(key => d.counts[key] >= sample.counts[key]), 'invalid report sample');
        }
      }
    } catch (e) { errors.push((o?.candidate || '?') + ': ' + e.message); }
  }
  return errors;
}

function applyObservation(entry, o) {
  if (entry.version !== o.version) return; // Archive only; never a current claim.
  const provenance = { id: o.id, status: o.status, retrievedAt: o.retrievedAt, source: o.sources[0].url, preservedRecord: 'api/v1/catalogue/observations/' + o.id + '.json', scope: o.preservation, error: o.error };
  entry.provenance ||= {};
  entry.provenance[o.kind] = provenance;
  if (o.status !== 'observed') {
    if (o.kind === 'security') entry.security = { ...entry.security, refreshStatus: 'unavailable', lastAttemptAt: o.retrievedAt };
    return;
  }
  const d = o.data;
  if (o.kind === 'release') {
    entry.release = { ...entry.release, date: d.releasedAt.slice(0, 10), checkedAt: o.retrievedAt, observationId: o.id };
    if (d.minimumPerl) entry.perl = { ...entry.perl, minimum: d.minimumPerl, basis: 'metadata', source: o.sources[0].url, checkedAt: o.retrievedAt, declaredRequirement: d.declaredPerl };
  } else if (o.kind === 'repository') {
    entry.maintenance = { archived: d.archived, commitDate: d.committedAt.slice(0, 10), source: d.repository + '/commit/' + d.commit, repository: d.repository, checkedAt: o.retrievedAt, observationId: o.id };
  } else if (o.kind === 'security') {
    const known = d.advisories.map(a => ({ id: a.id, cve: a.cves[0] || null, cves: a.cves, affected: a.affectedVersions.join(' OR '), fixed: a.fixedVersions.join(' OR '), matches: affectedBy(entry.version, a.affectedVersions) }));
    entry.security = { status: known.some(a => a.matches === null) ? 'unknown' : 'reviewed', version: entry.version, checkedAt: o.retrievedAt, refreshStatus: 'observed', known, affected: known.filter(a => a.matches === true).map(a => a.id), source: o.sources[0].url, observationId: o.id, database: { commit: d.databaseCommit, generatedFromCommit: d.generatedFromCommit, updatedAt: d.generatedAt, url: o.sources[0].url }, recordPresent: d.recordPresent };
  } else {
    entry.perl.tested = d.reports.map(r => ({ version: r.perl, distributionVersion: r.version, grade: r.grade, os: r.os, architecture: r.architecture, reportedAt: r.reportedAt, checkedAt: o.retrievedAt, source: 'https://www.cpantesters.org/cpan/report/' + r.guid, observationId: o.id }));
    entry.perl.testSummary = { total: d.total, counts: d.counts, since: d.since, selection: d.selection };
  }
}
function deriveCatalogue(catalog, manifest) {
  const errors = validateManifest(manifest, catalog);
  if (errors.length) throw new Error(errors.join('\n'));
  const result = structuredClone(catalog);
  // Backfill the date of legacy observations without renewing their age.
  for (const entry of result.modules) {
    entry.perl.checkedAt ||= catalog.checkedAt;
    entry.adoption.checkedAt ||= catalog.checkedAt;
  }
  const latestGeneration = new Map();
  for (const o of [...manifest.observations].sort((a, b) => Date.parse(a.retrievedAt) - Date.parse(b.retrievedAt))) {
    if (o.kind === 'security' && o.status === 'observed') {
      const generation = Date.parse(o.data.generatedAt);
      // Keep older snapshots in the manifest, but a newer retrieval of
      // older database contents cannot supersede a confirmed finding.
      const identity = JSON.stringify([o.candidate, o.distribution, o.version]);
      if (latestGeneration.has(identity) && generation < latestGeneration.get(identity)) continue;
      latestGeneration.set(identity, generation);
    }
    applyObservation(result.modules.find(e => e.id === o.candidate), o);
  }
  return result;
}
function validateCatalogue(catalog, manifest) {
  try {
    const expected = deriveCatalogue(catalog, manifest);
    return JSON.stringify(expected) === JSON.stringify(catalog) ? [] : ['catalogue facts do not match the preserved observations'];
  } catch (e) { return [e.message]; }
}
function importBundle(bundle, catalog, manifest, now = Date.now()) {
  // Refuse imports if the stored history or its derived catalogue has drifted.
  // Otherwise a new capture could accidentally bless a tampered baseline.
  const existingErrors = validateCatalogue(catalog, manifest);
  ensure(existingErrors.length === 0, 'existing catalogue evidence invalid: ' + existingErrors.join('; '));
  ensure(bundle?.schemaVersion === '1.0.0' && Array.isArray(bundle.items) && bundle.items.length, 'invalid or empty refresh bundle');
  const observations = [...manifest.observations], identities = new Set();
  for (const item of bundle.items) {
    const entry = catalog.modules.find(e => e.id === item.candidate);
    ensure(entry, 'unknown candidate');
    const key = item.candidate + ':' + item.kind;
    ensure(!identities.has(key), 'duplicate provider/candidate in refresh bundle'); identities.add(key);
    const o = observationFromResponses(item, entry, now);
    if (!observations.some(existing => existing.id === o.id)) observations.push(o);
  }
  const evidence = { schemaVersion: '1.0.0', kind: 'cpan-discovery-catalogue-evidence', observations };
  return { catalog: deriveCatalogue(catalog, evidence), evidence };
}
module.exports = { digest, kinds, sourceURLs, observationFromResponses, validateManifest, deriveCatalogue, validateCatalogue, importBundle, moduleVersion, compareVersion, matchesRange, affectedBy };
