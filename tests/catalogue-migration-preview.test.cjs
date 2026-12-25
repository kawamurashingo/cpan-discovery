'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const catalog = require('../catalog.js');
const evidence = require('../catalogue-evidence.json');
const cli = path.join(__dirname, '../tools/preview-release-migration.cjs');
const run = (cwd, ...args) => spawnSync(process.execPath, [cli, ...args], { cwd, encoding: 'utf8' });
const inputs = ['catalog.js', 'catalogue-evidence.json', 'recipe-records.json'];
const readInputs = () => inputs.map(name => fs.readFileSync(path.join(__dirname, '..', name), 'utf8'));

test('offline migration preview prints only a review summary and makes no changes', t => {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'discovery-preview-'));
  t.after(() => fs.rmSync(cwd, { recursive: true, force: true }));
  const before = readInputs();
  const old = catalog.modules.find(e => e.id === 'HTTP::Tiny');
  const base = run(cwd, '--baseline');
  assert.equal(base.status, 0, base.stderr);
  const request = {
    baseline: base.stdout.trim(), candidate: old.id, fromVersion: old.version,
    next: { version: '0.999', releaseSource: 'https://metacpan.org/release/EXAMPLE/HTTP-Tiny-0.999',
      repository: 'https://github.com/EXAMPLE/example' }
  };
  const requestFile = 'request.json';
  const requestText = JSON.stringify(request);
  fs.writeFileSync(path.join(cwd, requestFile), requestText);
  const ok = run(cwd, '--preview', requestFile);
  assert.equal(ok.status, 0, ok.stderr);
  assert.equal(ok.stderr, '');
  const summary = JSON.parse(ok.stdout);
  assert.equal(summary.reviewOnly, true);
  assert.deepEqual(summary.archived,
    { version: old.version, releaseSource: old.release.source, repository: old.maintenance.repository });
  assert.equal(summary.proposed.version, '0.999');
  assert.equal(summary.proposed.minimumPerl, null);
  assert.deepEqual(summary.proposed.testedPerl, []);
  assert.equal(summary.proposed.security, 'unknown');
  assert.equal(summary.observationsRetained, evidence.observations.length);
  assert.equal(Object.hasOwn(summary, 'catalog'), false);
  assert.equal(Object.hasOwn(summary, 'evidence'), false);
  assert.deepEqual(readInputs(), before);
  assert.deepEqual(fs.readdirSync(cwd), [requestFile]);
  assert.equal(fs.readFileSync(path.join(cwd, requestFile), 'utf8'), requestText);

  fs.writeFileSync(path.join(cwd, requestFile), JSON.stringify({ ...request, baseline: 'stale' }));
  const stale = run(cwd, '--preview', requestFile);
  assert.equal(stale.status, 1);
  assert.equal(stale.stdout, '');
  assert.match(stale.stderr, /baseline changed/);
  const missing = run(cwd, '--preview', 'missing.json');
  assert.equal(missing.status, 1);
  assert.equal(missing.stdout, '');
  assert.match(missing.stderr, /cannot read request/);
  assert.deepEqual(readInputs(), before);
});
