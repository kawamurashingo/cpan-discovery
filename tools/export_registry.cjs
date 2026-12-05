'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { buildRegistry, textFields, protocols } = require('../lib/registry.cjs');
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
write('api/v1/contract.json', {
  schemaVersion: '1.0.0',
  kind: 'cpan-discovery-contract',
  description: 'Validated entry contract; this document is not a general JSON Schema.',
  stableRecipeId: 'lowercase letter followed by lowercase letters, digits or hyphens',
  requiredLanguages: ['en', 'ja'], requiredLocalizedFields: textFields,
  executionProtocols: protocols,
  verificationStatuses: ['checked-example', 'unverified'],
  runtimeDependencyOrigins: ['cpan', 'perl-core'],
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

