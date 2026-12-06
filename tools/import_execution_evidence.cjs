'use strict';
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const engine = require('../execution-evidence.js');
const root = path.resolve(__dirname, '..');
const directory = path.resolve(process.argv[2] || '');
if (!process.argv[2]) throw new Error('Usage: node tools/import_execution_evidence.cjs <reviewed-artifact-bundle-directory>');
const run = JSON.parse(fs.readFileSync(path.join(directory, 'run.json'), 'utf8'));
if (run.status !== 'completed') throw new Error('Import completed runs only');
const artifacts = fs.readdirSync(directory).filter(name => /^\d+\.json$/.test(name)).sort().map(name => {
  const file = JSON.parse(fs.readFileSync(path.join(directory, name), 'utf8'));
  return {
    artifactId: file.artifactId, artifactName: file.artifactName,
    archiveSha256: file.archiveSha256, reportSha256: file.reportSha256, rawReport: file.rawReport,
    run: { id: run.id, url: run.html_url, sourceRevision: run.head_sha, conclusion: run.conclusion }
  };
});
if (!artifacts.length) throw new Error('No report snapshots in bundle');
let previous = { schemaVersion: '1.0.0', kind: 'cpan-discovery-execution-evidence', recentMaxAgeDays: 90, artifacts: [] };
const target = path.join(root, 'execution-evidence-data.js');
if (fs.existsSync(target)) previous = require(target);
const merged = new Map(previous.artifacts.map(artifact => [artifact.artifactId, artifact]));
let added = 0;
for (const artifact of artifacts) {
  if (merged.has(artifact.artifactId) && JSON.stringify(merged.get(artifact.artifactId)) !== JSON.stringify(artifact)) throw new Error('Conflicting immutable artifact ID: ' + artifact.artifactId);
  if (!merged.has(artifact.artifactId)) added++;
  merged.set(artifact.artifactId, artifact);
}
const manifest = { schemaVersion: '1.0.0', kind: 'cpan-discovery-execution-evidence', importedAt: added ? new Date().toISOString() : previous.importedAt, recentMaxAgeDays: previous.recentMaxAgeDays, artifacts: [...merged.values()].sort((a,b) => a.artifactId - b.artifactId) };
const errors = engine.validate(manifest, value => crypto.createHash('sha256').update(value).digest('hex'));
if (errors.length) throw new Error(errors.join('\n'));
const encoded = JSON.stringify(manifest, null, 2);
if (encoded.toLowerCase().includes('</script')) throw new Error('Unsafe inline closing tag in evidence data');
fs.writeFileSync(target, '"use strict";\n// Reviewed CI snapshots. Import with tools/import_execution_evidence.cjs.\nconst DISCOVERY_EXECUTIONS = ' + encoded + ';\nif (typeof module !== "undefined" && module.exports) module.exports = DISCOVERY_EXECUTIONS;\n');
console.log('Imported ' + artifacts.length + ' report snapshots; retained ' + manifest.artifacts.length + ' immutable artifacts.');

