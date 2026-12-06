const test = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const fs = require('node:fs/promises');
const path = require('node:path');
const os = require('node:os');
const { execFileSync, spawnSync } = require('node:child_process');
const engine = require('../execution-evidence.js');
const data = require('../execution-evidence-data.js');
const { buildRegistry, validateRegistry, digest } = require('../lib/registry.cjs');
const root = path.join(__dirname, '..');
const now = Date.parse(data.importedAt);
const recipe = id => buildRegistry().recipes.find(row => row.id === id);
function changeReport(artifact, edit) {
  const report = JSON.parse(artifact.rawReport); edit(report);
  artifact.rawReport = JSON.stringify(report, null, 2) + '\n';
  artifact.reportSha256 = digest(artifact.rawReport);
}
const assess = (manifest = data, options = {}, selected = recipe('csv')) => engine.assess(selected, manifest, digest(selected.code), { now, ...options });

test('durable snapshots preserve measured versions and select only actually observed patch versions', () => {
  assert.deepEqual(engine.validate(data, digest), []);
  const result = assess();
  assert.equal(result.status, 'checked-example');
  assert.deepEqual(result.observedEnvironments.map(row => row.perl).sort(), ['v5.40.5', 'v5.42.3', 'v5.44.0']);
  const selected = assess(data, { perl: '5.42', os: 'linux' });
  assert.equal(selected.status, 'checked-example');
  assert.equal(selected.observations.length, 1);
  assert.equal(selected.observations[0].environment.perl, 'v5.42.3');
  assert.equal(assess(data, { perl: '5.42.2' }).status, 'unverified');
  assert.equal(assess(data, { os: 'MSWin32' }).observations.length, 0);
});

test('code, protocol, module and pinned runtime changes cannot reuse matching evidence', () => {
  for (const change of [
    r => { r.code += '\nprint "changed";\n'; },
    r => { r.check.protocol = 'http-fixture-v1'; },
    r => { r.module = 'Other::CSV'; },
    r => { r.runtimeDependencies[0].version = '9.99'; }
  ]) {
    const changed = structuredClone(recipe('csv')); change(changed);
    const result = assess(data, {}, changed);
    assert.equal(result.status, 'unverified');
    assert.equal(result.observedEnvironments.length, 0);
    assert.ok(result.observations.every(row => !row.matchesCurrentRecipe));
  }
  assert.equal(assess(data, {}, recipe('inspect')).status, 'checked-example', 'measured core module versions are allowed to vary with Perl');
});

test('historical observations retain their outcome while future observations do not count as current evidence', () => {
  const old = assess(data, { now: now + 100 * 86400000 });
  assert.equal(old.status, 'historical-only');
  assert.ok(old.observations.every(row => row.outcome === 'passed' && row.freshness === 'historical'));
  const future = assess(data, { now: Date.parse('2026-12-01T00:00:00Z') });
  assert.equal(future.status, 'unverified');
  assert.ok(future.observations.every(row => row.freshness === 'future'));
});

test('failed suites stay unconfirmed and a mix of outcomes cannot become an unqualified pass', () => {
  const failed = structuredClone(data);
  for (const artifact of failed.artifacts) {
    artifact.run.conclusion = 'failure';
    changeReport(artifact, report => { report.result = 'failed'; report.testExitCode = 1; report.recipes.forEach(row => { row.result = 'not-confirmed'; }); });
  }
  assert.deepEqual(engine.validate(failed, digest), []);
  assert.equal(assess(failed).status, 'not-confirmed');
  failed.artifacts[0] = structuredClone(data.artifacts[0]);
  assert.equal(assess(failed).status, 'mixed');
});

test('tampered bytes, mismatched commits, inferred Perl versions and contradictory results are rejected', () => {
  for (const [edit, expected] of [
    [m => { m.artifacts[0].rawReport += ' '; }, /hash/],
    [m => { changeReport(m.artifacts[0], r => { r.sourceRevision = 'b'.repeat(40); }); }, /commits differ/],
    [m => { changeReport(m.artifacts[0], r => { r.environment.perl = 'v5.42'; }); }, /measured environment/],
    [m => { changeReport(m.artifacts[0], r => { r.result = 'failed'; }); }, /Contradictory/],
    [m => { m.artifacts.push(structuredClone(m.artifacts[0])); }, /duplicate artifact/]
  ]) {
    const changed = structuredClone(data); edit(changed);
    assert.match(engine.validate(changed, digest).join('\n'), expected);
  }
});

test('a registry assessment cannot be altered independently of the source observations', () => {
  const registry = buildRegistry();
  registry.recipes[0].executionEvidence.observedEnvironments[0].perl = 'v5.99.0';
  assert.match(validateRegistry(registry).join('\n'), /assessment does not match/);
});

test('public report files preserve the original downloaded report bytes and hashes', async () => {
  const directory = await fs.mkdtemp(path.join(os.tmpdir(), 'discovery-proof-export-'));
  try {
    execFileSync(process.execPath, ['tools/export_registry.cjs', directory], { cwd: root });
    const manifest = JSON.parse(await fs.readFile(path.join(directory, 'api/v1/execution-evidence.json'), 'utf8'));
    for (const artifact of manifest.artifacts) {
      const raw = await fs.readFile(path.join(directory, artifact.report), 'utf8');
      assert.equal(digest(raw), artifact.reportSha256);
      assert.equal(JSON.parse(raw).sourceRevision, artifact.run.sourceRevision);
    }
  } finally { await fs.rm(directory, { recursive: true, force: true }); }
});

test('the import is repeatable and conflicting immutable artifact IDs leave the prior record intact', async () => {
  const directory = await fs.mkdtemp(path.join(os.tmpdir(), 'discovery-proof-import-'));
  try {
    await fs.mkdir(path.join(directory, 'tools'));
    await fs.copyFile(path.join(root, 'execution-evidence.js'), path.join(directory, 'execution-evidence.js'));
    await fs.copyFile(path.join(root, 'tools/import_execution_evidence.cjs'), path.join(directory, 'tools/import_execution_evidence.cjs'));
    const bundle = path.join(directory, 'bundle'); await fs.mkdir(bundle);
    const artifact = structuredClone(data.artifacts[0]), run = artifact.run;
    await fs.writeFile(path.join(bundle, 'run.json'), JSON.stringify({ id: run.id, html_url: run.url, head_sha: run.sourceRevision, conclusion: run.conclusion, status: 'completed' }));
    const file = path.join(bundle, artifact.artifactId + '.json');
    await fs.writeFile(file, JSON.stringify(artifact));
    const args = ['tools/import_execution_evidence.cjs', bundle];
    execFileSync(process.execPath, args, { cwd: directory });
    const target = path.join(directory, 'execution-evidence-data.js');
    const before = await fs.readFile(target, 'utf8');
    execFileSync(process.execPath, args, { cwd: directory });
    assert.equal(await fs.readFile(target, 'utf8'), before);
    artifact.rawReport += ' '; artifact.reportSha256 = digest(artifact.rawReport);
    await fs.writeFile(file, JSON.stringify(artifact));
    const result = spawnSync(process.execPath, args, { cwd: directory, encoding: 'utf8' });
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, /Conflicting immutable artifact/);
    assert.equal(await fs.readFile(target, 'utf8'), before);
  } finally { await fs.rm(directory, { recursive: true, force: true }); }
});

