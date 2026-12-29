'use strict';
const crypto = require('node:crypto');
const recipes = require('../recipes.js');
const catalog = require('../catalog.js');
const records = require('../recipe-records.json');
const executionData = require('../execution-evidence-data.js');
const executionEngine = require('../execution-evidence.js');
const catalogueEvidence = require('../catalogue-evidence.json');
const catalogueEngine = require('./catalogue.cjs');
const { catalogueCoverage, legacyHeaderScope } = require('../app.js');
const digest = code => crypto.createHash('sha256').update(code, 'utf8').digest('hex');
const repository = 'https://github.com/kawamurashingo/cpan-discovery';
const textFields = ['title', 'summary', 'fit', 'benefit', 'boundary', 'task', 'outputLabel', 'verification', 'runNote'];
const protocols = ['script-output-v1', 'http-fixture-v1'];

function validateRegistry(registry) {
  const errors = [];
  const issue = (path, message) => errors.push(path + ': ' + message);
  const object = value => value && typeof value === 'object' && !Array.isArray(value);
  const https = value => { try { return new URL(value).protocol === 'https:'; } catch { return false; } };
  if (!object(registry) || registry.schemaVersion !== '1.0.0') return ['schemaVersion: expected 1.0.0'];
  if (registry.sourceRevision !== null && !/^[a-f0-9]{40}$/.test(registry.sourceRevision || '')) issue('sourceRevision', 'must be a full commit SHA or null');
  if (!Array.isArray(registry.recipes) || !registry.recipes.length) return errors.concat('recipes: must be a non-empty array');
  if (!Array.isArray(registry.catalogue?.modules)) return errors.concat('catalogue.modules: must be an array');
  if (!Number.isFinite(Date.parse(registry.catalogue.checkedAt))) issue('catalogue.checkedAt', 'must identify the dated snapshot');
  for (const error of catalogueEngine.validateCatalogue(registry.catalogue, catalogueEvidence)) issue('catalogue', error);
  // The additive summary is optional for older v1 consumers/fixtures.
  if (registry.catalogue.coverage !== undefined &&
      JSON.stringify(registry.catalogue.coverage) !== JSON.stringify(catalogueCoverage(registry.catalogue.modules))) {
    issue('catalogue.coverage', 'does not match the source observations');
  }
  if (registry.catalogue.legacyHeaderScope !== undefined && registry.catalogue.legacyHeaderScope !== legacyHeaderScope) {
    issue('catalogue.legacyHeaderScope', 'unexpected header interpretation');
  }
  const ids = new Set(), filenames = new Set();
  for (const recipe of registry.recipes) {
    if (!object(recipe)) { issue('recipes', 'entry must be an object'); continue; }
    const path = 'recipes.' + recipe.id;
    if (!/^[a-z][a-z0-9-]*$/.test(recipe.id || '') || ids.has(recipe.id)) issue(path, 'missing, unsafe or duplicate id');
    ids.add(recipe.id);
    if (!/^[a-zA-Z0-9_-]+\.pl$/.test(recipe.filename || '') || filenames.has(recipe.filename)) issue(path + '.filename', 'unsafe or duplicate filename');
    filenames.add(recipe.filename);
    for (const key of ['module', 'candidate', 'domain', 'code', 'run']) if (typeof recipe[key] !== 'string' || !recipe[key].trim()) issue(path + '.' + key, 'required non-empty string');
    for (const key of ['output', 'install']) if (typeof recipe[key] !== 'string') issue(path + '.' + key, 'required string, possibly empty');
    if (!https(recipe.docs)) issue(path + '.docs', 'requires an HTTPS documentation source');
    if (!registry.catalogue.modules.some(entry => entry.id === recipe.candidate)) issue(path + '.candidate', 'must reference a catalogue candidate');
    for (const language of ['en', 'ja']) {
      for (const field of textFields) if (typeof recipe[language]?.[field] !== 'string' || !recipe[language][field].trim()) issue(path + '.' + language + '.' + field, 'required non-empty string');
    }
    for (const language of ['python', 'ruby']) if (!recipe.familiar?.[language]?.label || !https(recipe.familiar[language].url)) issue(path + '.familiar.' + language, 'requires a label and documentation source');
    if (!protocols.includes(recipe.check?.protocol)) issue(path + '.check.protocol', 'unsupported execution protocol');
    if (!Array.isArray(recipe.runtimeDependencies) || !recipe.runtimeDependencies.length) issue(path + '.runtimeDependencies', 'requires a non-empty array');
    else for (const dependency of recipe.runtimeDependencies) {
      if (!object(dependency)) { issue(path + '.runtimeDependencies', 'entry must be an object'); continue; }
      if (!/^[A-Za-z]\w*(?:::\w+)*$/.test(dependency.module || '')) issue(path + '.runtimeDependencies', 'invalid module name');
      if (!['cpan', 'perl-core'].includes(dependency.origin)) issue(path + '.runtimeDependencies', 'unknown origin');
      if (dependency.origin === 'cpan' && (typeof dependency.version !== 'string' || !dependency.version || !https(dependency.source))) issue(path + '.runtimeDependencies', 'CPAN runtime dependencies require a version and primary source');
      if (!https(dependency.source)) issue(path + '.runtimeDependencies', 'requires a primary source');
      if (dependency.origin === 'perl-core' && dependency.version !== null) issue(path + '.runtimeDependencies', 'core version varies by interpreter; record null and measure the actual installed version');
    }
    const verification = recipe.verificationEvidence;
    if (!['checked-example', 'unverified'].includes(verification?.status)) issue(path + '.verificationEvidence', 'unknown verification status');
    if (verification?.status === 'checked-example') {
      if (!https(verification.source) || !/^\d{4}-\d{2}-\d{2}$/.test(verification.checkedAt || '') || !Number.isFinite(Date.parse(verification.checkedAt))) issue(path + '.verificationEvidence', 'checked examples require a dated primary record');
      for (const key of ['perl', 'os', 'architecture']) if (!verification.environment?.[key]) issue(path + '.verificationEvidence.environment.' + key, 'required');
      if (verification.codeSha256 !== digest(String(recipe.code))) issue(path + '.verificationEvidence.codeSha256', 'code changed since the recorded example check');
      if (verification.scope !== recipe.check?.protocol) issue(path + '.verificationEvidence.scope', 'must match the actual execution protocol');
    }
    if (recipe.executionEvidence) {
      try {
        const expected = executionEngine.assess(recipe, executionData, digest(String(recipe.code)), { now: Date.parse(recipe.executionEvidence.evaluatedAt) });
        if (JSON.stringify(expected) !== JSON.stringify(recipe.executionEvidence)) issue(path + '.executionEvidence', 'assessment does not match current recipe and source observations');
      } catch (_) { issue(path + '.executionEvidence', 'invalid execution assessment'); }
    }
    if (recipe.check?.protocol === 'script-output-v1' && !['inline', 'embedded-data'].includes(recipe.input?.kind)) issue(path + '.input', 'script protocol requires explicit inline or embedded input');
    if (recipe.input?.kind === 'embedded-data' && (typeof recipe.input.text !== 'string' || !recipe.code.endsWith(recipe.input.text))) issue(path + '.input.text', 'must match the actual embedded script input');
    if (recipe.check?.protocol === 'http-fixture-v1' && recipe.input?.kind !== 'loopback-http') issue(path + '.input', 'HTTP fixture must identify loopback input');
  }
  return errors;
}

function buildRegistry(options = {}) {
  const sourceRecipes = options.recipes || recipes;
  const sourceRecords = options.records || records;
  const sourceCatalog = options.catalog || catalog;
  const executionErrors = executionEngine.validate(executionData, digest);
  if (executionErrors.length) throw new Error(executionErrors.join("\n"));
  const allowedRecordFields = ['domain', 'input', 'runtimeDependencies', 'check', 'verificationEvidence'];
  for (const [id, record] of Object.entries(sourceRecords)) if (Object.keys(record).some(key => !allowedRecordFields.includes(key))) throw new Error('Unexpected recipe record field: ' + id);
  const orphaned = Object.keys(sourceRecords).filter(id => !sourceRecipes.some(recipe => recipe.id === id));
  if (orphaned.length) throw new Error('Orphaned recipe records: ' + orphaned.join(', '));
  const result = {
    schemaVersion: '1.0.0',
    kind: 'cpan-discovery-registry',
    repository,
    sourceRevision: options.sourceRevision || null,
    policy: {
      catalogueScope: 'Dated module observations, not a security certification or production adoption count.',
      recipeScope: 'A checked small example is not a complete distribution test or support matrix.',
      securityFreshness: 'Apply per-record checkedAt, provenance, security database generation time and securityMaxAgeDays; missing or expired evidence is not a clean result.',
      catalogueEvidence: 'Use each fact\'s provenance and security database generation time. Preserved records are factual excerpts with upstream response hashes; CPAN Testers summaries are reported distribution outcomes, not independent log reviews or recipe CI.',
      mappings: 'Python/Ruby tools are task starting points, not equivalent APIs or a language ranking.',
      executionFreshness: 'Execution summaries are evaluated at the recorded snapshot time. Re-evaluate recentUntil at consumer time; older results remain historical observations.'
    },
    executionEvidence: executionEngine.publicManifest(executionData),
    links: { catalogueEvidence: 'api/v1/catalogue-evidence.json', executionEvidence: 'api/v1/execution-evidence.json', registry: 'api/v1/registry.json', contract: 'api/v1/contract.json', roadmap: repository + '/issues/3', contributionGuide: repository + '/blob/main/CONTRIBUTING.md' },
    catalogue: {
      checkedAt: sourceCatalog.checkedAt, displayDate: sourceCatalog.displayDate,
      securityMaxAgeDays: sourceCatalog.securityMaxAgeDays,
      securityDatabase: sourceCatalog.securityDatabase, legacyHeaderScope,
      coverage: catalogueCoverage(sourceCatalog.modules), modules: sourceCatalog.modules
    },
    recipes: sourceRecipes.map(recipe => ({
      ...recipe, ...sourceRecords[recipe.id],
      executionEvidence: executionEngine.assess({ ...recipe, ...sourceRecords[recipe.id] }, executionData, digest(recipe.code), { now: Date.parse(executionData.importedAt) }),
      links: { record: 'api/v1/recipes/' + recipe.id + '.json', script: 'downloads/' + recipe.filename }
    }))
  };
  const errors = validateRegistry(result);
  if (errors.length) throw new Error('Invalid registry:\n' + errors.join('\n'));
  return result;
}

module.exports = { buildRegistry, validateRegistry, digest, textFields, protocols };

