'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { buildRegistry, digest } = require('../lib/registry.cjs');
const root = path.resolve(__dirname, '..');
const reportPath = path.resolve(process.argv[2] || path.join(root, 'reports/recipe-checks.json'));
const registry = buildRegistry({ sourceRevision: process.env.CPAN_DISCOVERY_SOURCE_REVISION || null });
const modules = [...new Set(registry.recipes.flatMap(recipe => recipe.runtimeDependencies.map(d => d.module)))];
const perlProbe = 'use JSON::PP; my %modules; for my $module (@ARGV) { eval "require $module"; $modules{$module} = $@ ? undef : "" . $module->VERSION; } print JSON::PP->new->canonical->encode({perl => "".$^V, os => $^O, architecture => $Config::Config{archname}, modules => \\%modules});';
const environment = spawnSync('perl', ['-MConfig', '-e', perlProbe, ...modules], { encoding: 'utf8', cwd: root });
let measured = null;
try { if (environment.status === 0) measured = JSON.parse(environment.stdout); } catch (_) { /* Failure is recorded below. */ }
const tests = fs.readdirSync(path.join(root, 'tests')).filter(name => name.endsWith('.test.cjs')).sort().map(name => 'tests/' + name);
const result = spawnSync(process.execPath, ['--test', ...tests], { cwd: root, env: process.env, encoding: 'utf8', maxBuffer: 4 * 1024 * 1024 });
process.stdout.write(result.stdout || '');
process.stderr.write(result.stderr || '');
const versionsMatch = measured && registry.recipes.every(recipe => recipe.runtimeDependencies.every(dependency => measured.modules[dependency.module] != null && (dependency.origin === 'perl-core' || measured.modules[dependency.module] === dependency.version)));
const passed = result.status === 0 && !result.signal && Boolean(versionsMatch);
const report = {
  schemaVersion: '1.0.0', kind: 'cpan-discovery-execution-report',
  checkedAt: new Date().toISOString(), sourceRevision: registry.sourceRevision,
  result: passed ? 'passed' : 'failed', environment: measured,
  testExitCode: result.status, signal: result.signal,
  scope: 'Published recipe examples and registry/search tests; HTTP uses loopback fixtures. No public HTTPS, full distribution matrix or production workload claim.',
  recipes: registry.recipes.map(recipe => ({ id: recipe.id, module: recipe.module, codeSha256: digest(recipe.code), protocol: recipe.check.protocol, result: passed ? 'passed' : 'not-confirmed' }))
};
fs.mkdirSync(path.dirname(reportPath), { recursive: true });
fs.writeFileSync(reportPath, JSON.stringify(report, null, 2) + '\n');
console.log('Execution report: ' + reportPath);
if (!passed) process.exitCode = 1;

