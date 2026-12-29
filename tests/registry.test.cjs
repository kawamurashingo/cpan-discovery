const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const os = require('node:os');
const { execFileSync } = require('node:child_process');
const { buildRegistry, validateRegistry } = require('../lib/registry.cjs');
const sourceRecipes = require('../recipes.js');
const records = require('../recipe-records.json');
const revision = 'a'.repeat(40);

test('registry retains exact published code, output, language content and evidence scope', () => {
  const registry = buildRegistry({ sourceRevision: revision });
  assert.deepEqual(validateRegistry(registry), []);
  for (const recipe of registry.recipes) {
    const source = sourceRecipes.find(r => r.id === recipe.id);
    assert.equal(recipe.code, source.code);
    assert.equal(recipe.output, source.output);
    assert.deepEqual(recipe.en, source.en);
    assert.deepEqual(recipe.ja, source.ja);
    assert.equal(recipe.verificationEvidence.status, 'checked-example');
    assert.equal(recipe.verificationEvidence.environment.perl, '5.40.1');
  }
  assert.equal(registry.recipes.find(r => r.id === 'http').verificationEvidence.scope, 'http-fixture-v1');
  assert.ok(registry.catalogue.modules[2].perl.tested.length > 0);
  for (const report of registry.catalogue.modules[2].perl.tested) {
    assert.equal(report.distributionVersion, registry.catalogue.modules[2].version);
    assert.match(report.source, /^https:\/\/www\.cpantesters\.org\/cpan\/report\//);
    assert.ok(['pass', 'fail', 'na', 'unknown'].includes(report.grade));
  }
});

test('unsafe IDs, missing translations, unsupported protocols and stale code evidence are rejected', () => {
  for (const [change, expected] of [
    [r => { r.recipes[0].id = '../escape'; }, /unsafe/],
    [r => { r.recipes[0].filename = '../escape.pl'; }, /unsafe/],
    [r => { r.recipes[0].ja = {}; }, /ja.title/],
    [r => { r.recipes[0].check.protocol = 'just-trust-it'; }, /unsupported/],
    [r => { r.recipes[0].code += '\nprint "changed";\n'; }, /code changed/],
    [r => { r.recipes[0].verificationEvidence.source = null; }, /dated primary record/],
    [r => { r.recipes[0].runtimeDependencies[0].version = null; }, /require a version/]
  ]) {
    const registry = structuredClone(buildRegistry());
    change(registry);
    assert.match(validateRegistry(registry).join('\n'), expected);
  }
});

test('recipe metadata cannot replace displayed code and orphaned records cannot be published', () => {
  const changed = structuredClone(records);
  changed.csv.code = 'different code';
  assert.throws(() => buildRegistry({ records: changed }), /Unexpected recipe record field/);
  const orphaned = structuredClone(records);
  orphaned.unpublished = structuredClone(records.csv);
  assert.throws(() => buildRegistry({ records: orphaned }), /Orphaned/);
});

test('unverified evidence stays unknown and cannot inherit a successful check', () => {
  const registry = structuredClone(buildRegistry());
  registry.recipes[0].verificationEvidence = { status: 'unverified' };
  assert.deepEqual(validateRegistry(registry), []);
  registry.recipes[0].verificationEvidence.status = 'checked-example';
  assert.match(validateRegistry(registry).join('\n'), /dated primary record/);
});

test('export is deterministic and every JSON record and downloaded script matches its canonical recipe', async () => {
  const directory = await fs.mkdtemp(path.join(os.tmpdir(), 'discovery-registry-'));
  try {
    const env = { ...process.env, CPAN_DISCOVERY_SOURCE_REVISION: revision };
    execFileSync(process.execPath, ['tools/export_registry.cjs', directory], { cwd: path.join(__dirname, '..'), env });
    const first = await fs.readFile(path.join(directory, 'api/v1/registry.json'), 'utf8');
    const registry = JSON.parse(first);
    for (const recipe of registry.recipes) {
      assert.equal(await fs.readFile(path.join(directory, recipe.links.script), 'utf8'), recipe.code);
      const exported = JSON.parse(await fs.readFile(path.join(directory, recipe.links.record), 'utf8'));
      assert.equal(exported.recipe.code, recipe.code);
      assert.equal(exported.sourceRevision, revision);
    }
    execFileSync(process.execPath, ['tools/export_registry.cjs', directory], { cwd: path.join(__dirname, '..'), env });
    assert.equal(await fs.readFile(path.join(directory, 'api/v1/registry.json'), 'utf8'), first);
  } finally {
    await fs.rm(directory, { recursive: true, force: true });
  }
});


test('registry preserves legacy header and exposes additive verified-source coverage', () => {
  const catalog = require('../catalog.js');
  const engine = require('../app.js');
  const registry = buildRegistry({sourceRevision:revision});
  assert.equal(registry.schemaVersion,'1.0.0');
  assert.equal(registry.catalogue.checkedAt,catalog.checkedAt);
  assert.equal(registry.catalogue.displayDate,catalog.displayDate);
  assert.deepEqual(registry.catalogue.securityDatabase,catalog.securityDatabase);
  assert.equal(registry.catalogue.legacyHeaderScope,engine.legacyHeaderScope);
  assert.deepEqual(registry.catalogue.coverage,engine.catalogueCoverage(catalog.modules));
  for (const counts of Object.values(registry.catalogue.coverage.sourceChecks)) {
    assert.equal(counts.observed+counts.unavailable+counts.missingOrInvalid,catalog.modules.length);
  }
  const tampered = structuredClone(registry);
  tampered.catalogue.coverage.sourceChecks.tests.observed++;
  assert.match(validateRegistry(tampered).join('\n'),/catalogue.coverage/);
  const historicalV1 = structuredClone(registry);
  delete historicalV1.catalogue.coverage;
  delete historicalV1.catalogue.legacyHeaderScope;
  assert.deepEqual(validateRegistry(historicalV1),[]);
});
