'use strict';
const { digest, moduleVersion, sourceURLs, validateCatalogue, validateManifest } = require('./catalogue.cjs');

function migrationBaseline(catalog, evidence) {
  return digest(JSON.stringify([catalog, evidence]));
}

function requireValid(ok, message) {
  if (!ok) throw new Error(message);
}

// Prepare a review-only seed; the caller must not publish it directly.
// Do not project archived observations here. A later evidence review can
// restore matching observations, using the database generation guard.
function prepareReleaseMigration(catalog, evidence, request) {
  requireValid(request?.baseline === migrationBaseline(catalog, evidence), 'catalogue migration baseline changed');
  const errors = validateCatalogue(catalog, evidence);
  requireValid(!errors.length, 'existing catalogue evidence invalid: ' + errors.join('; '));
  const proposed = structuredClone(catalog);
  const entry = proposed.modules.find(e => e.id === request.candidate);
  requireValid(entry && entry.version === request.fromVersion, 'listed release changed');
  const next = request.next;
  requireValid(next && typeof next.version === 'string' && moduleVersion(next.version)
    && next.version !== entry.version, 'different exact target version required');
  requireValid(typeof next.releaseSource === 'string' && typeof next.repository === 'string', 'target sources required');
  const archive = entry.releaseHistory || [];
  const returning = archive.find(e => e.version === next.version);
  requireValid(!returning || (returning.releaseSource === next.releaseSource
    && returning.repository === next.repository), 'historical target sources changed');

  const currentIdentity = { version: entry.version, releaseSource: entry.release.source,
    repository: entry.maintenance.repository };
  entry.releaseHistory = [...archive.filter(e => e.version !== next.version), currentIdentity];
  entry.version = next.version;
  entry.release = { source: next.releaseSource, date: null };
  entry.maintenance = { repository: next.repository, source: next.repository, archived: null, commitDate: null };
  entry.perl = { minimum: null, basis: 'unknown', source: null, tested: [] };
  entry.security = { status: 'unknown', version: next.version, known: [], affected: [] };
  delete entry.provenance;
  sourceURLs(entry, 'release');
  sourceURLs(entry, 'repository');

  const historyErrors = validateManifest(evidence, proposed);
  requireValid(!historyErrors.length, 'historical evidence invalid: ' + historyErrors.join('; '));
  return { catalog: proposed, evidence: structuredClone(evidence) };
}

module.exports = { migrationBaseline, prepareReleaseMigration };
