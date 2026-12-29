'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { buildRegistry, textFields, protocols } = require('../lib/registry.cjs');
const executionData = require('../execution-evidence-data.js');
const catalogueEvidence = require('../catalogue-evidence.json');
const root = path.resolve(__dirname, '..');
const output = path.resolve(process.argv[2] || path.join(root, 'dist'));
const revision = process.env.CPAN_DISCOVERY_SOURCE_REVISION || null;
const registry = buildRegistry({ sourceRevision: revision });
const write = (name, value) => {
  const target = path.join(output, name);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, typeof value === 'string' ? value : JSON.stringify(value, null, 2) + '\n');
};
// All records are validated before any published data is written.
write('api/v1/registry.json', registry);
write('api/v1/catalogue-evidence.json', catalogueEvidence);
for (const observation of catalogueEvidence.observations) write('api/v1/catalogue/observations/' + observation.id + '.json', { schemaVersion: catalogueEvidence.schemaVersion, sourceRevision: revision, observation });
write('api/v1/execution-evidence.json', registry.executionEvidence);
for (const artifact of executionData.artifacts) write('api/v1/execution/reports/' + artifact.artifactId + '.json', artifact.rawReport);
write('api/v1/contract.json', {
  schemaVersion: '1.0.0',
  kind: 'cpan-discovery-contract',
  description: 'Validated entry contract; this document is not a general JSON Schema.',
  stableRecipeId: 'lowercase letter followed by lowercase letters, digits or hyphens',
  requiredLanguages: ['en', 'ja'], requiredLocalizedFields: textFields,
  executionProtocols: protocols,
  verificationStatuses: ['checked-example', 'unverified'],
  runtimeDependencyOrigins: ['cpan', 'perl-core'],
  executionAssessmentStatuses: ['checked-example', 'historical-only', 'not-confirmed', 'mixed', 'unverified'],
  catalogueObservationStatuses: ['observed', 'unavailable'],
  catalogueSourceKinds: ['release', 'repository', 'security', 'tests'],
  catalogueHeaderScope: registry.catalogue.legacyHeaderScope,
  catalogueCoverageScope: registry.catalogue.coverage.scope,
  catalogueFreshness: 'Facts have independent retrieval times. Security negatives require both retrieval and database generation within the review window. Exact Perl patch queries require the same recorded numeric patch; a series query selects reported numeric patches. Explicit RC labels are preserved in counts and samples but do not qualify as numeric patch PASS evidence. Failed refreshes never renew confirmation.',
  executionFreshness: 'Assessments are dated snapshots. Re-evaluate the original observations at consumer time; a series query only selects the actual observed patch versions.',
  checkedExampleRequirements: ['dated HTTPS evidence source', 'actual environment', 'matching codeSha256', 'matching execution scope'],
  versioning: 'Additive fields may appear within v1. Breaking changes require another API major version.',
  validator: registry.repository + '/blob/main/lib/registry.cjs',
  documentation: registry.repository + '/blob/main/API.md'
});
const recipeDirectory = path.join(output, 'api/v1/recipes');
if (fs.existsSync(recipeDirectory)) {
  for (const filename of fs.readdirSync(recipeDirectory)) if (filename.endsWith('.json') && !registry.recipes.some(recipe => filename === recipe.id + '.json')) fs.unlinkSync(path.join(recipeDirectory, filename));
}
const downloads = path.join(output, 'downloads');
if (fs.existsSync(downloads)) {
  for (const filename of fs.readdirSync(downloads)) if (filename.endsWith('.pl') && !registry.recipes.some(recipe => filename === recipe.filename)) fs.unlinkSync(path.join(downloads, filename));
}
for (const recipe of registry.recipes) {
  write(recipe.links.record, { schemaVersion: registry.schemaVersion, sourceRevision: registry.sourceRevision, policy: registry.policy, recipe });
  write(recipe.links.script, recipe.code);
}
console.log('Exported registry and ' + registry.recipes.length + ' matching scripts to ' + output);

