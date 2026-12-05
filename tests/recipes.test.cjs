const test = require('node:test');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const { mkdtemp, writeFile, rm } = require('node:fs/promises');
const { tmpdir } = require('node:os');
const { join } = require('node:path');
const http = require('node:http');
const recipes = require('../recipes.js');
const engine = require('../app.js');
const catalog = require('../catalog.js');

async function runRecipe(recipe, args = []) {
  const directory = await mkdtemp(join(tmpdir(), 'cpan-discovery-recipe-'));
  try {
    const script = join(directory, recipe.filename);
    await writeFile(script, recipe.code);
    const env = { ...process.env };
    for (const key of Object.keys(env)) if (/^(http|https|all)_proxy$/i.test(key)) delete env[key];
    env.no_proxy = '127.0.0.1,localhost';
    return await new Promise((resolve, reject) => {
      const child = spawn('perl', [script, ...args], { env, timeout: 10000 });
      let stdout = '', stderr = '';
      child.stdout.on('data', chunk => { stdout += chunk; });
      child.stderr.on('data', chunk => { stderr += chunk; });
      child.on('error', reject);
      child.on('close', (code, signal) => resolve({ code, signal, stdout, stderr }));
    });
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
}

test('CSV recipe really parses the quoted comma and matches the published output', async () => {
  const recipe = recipes.find(r => r.id === 'csv');
  const result = await runRecipe(recipe);
  assert.equal(result.stderr, '');
  assert.equal(result.code, 0);
  assert.equal(result.stdout, recipe.output);
});

test('core data recipe runs without installing Data::Printer and matches its output', async () => {
  const recipe = recipes.find(r => r.id === 'inspect');
  const result = await runRecipe(recipe);
  assert.equal(result.stderr, '');
  assert.equal(result.code, 0);
  assert.equal(result.stdout, recipe.output);
});

test('HTTP recipe handles both successful and failed local HTTP responses', async () => {
  const server = http.createServer((request, response) => {
    response.writeHead(request.url === '/ok' ? 200 : 503, { 'Content-Type': 'text/plain' });
    response.end('fixture\n');
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  try {
    const recipe = recipes.find(r => r.id === 'http');
    const base = 'http://127.0.0.1:' + server.address().port;
    const ok = await runRecipe(recipe, [base + '/ok']);
    assert.equal(ok.code, 0);
    assert.equal(ok.stderr, '');
    assert.equal(ok.stdout, recipe.output);
    const failed = await runRecipe(recipe, [base + '/fail']);
    assert.notEqual(failed.code, 0);
    assert.equal(failed.stdout, '');
    assert.match(failed.stderr, /^HTTP 503:/);
  } finally {
    await new Promise(resolve => server.close(resolve));
  }
});

test('familiar Python and Ruby names lead to candidates for the same task', () => {
  const find = q => engine.search(catalog.modules, { q }, catalog).map(e => e.id);
  assert.deepEqual(find('requests.get'), ['HTTP::Tiny']);
  assert.deepEqual(find('Net::HTTP'), ['HTTP::Tiny']);
  assert.deepEqual(find('csv.reader'), ['Text::CSV_PP']);
  assert.deepEqual(find('CSV.foreach'), ['Text::CSV_PP']);
  assert.deepEqual(find('pprint'), ['Data::Printer']);
  assert.equal(find('pp')[0], 'Data::Printer', 'exact familiar name outranks a partial module-name match');
});

test('shared recipe parameters survive module search and language changes', () => {
  const url = engine.toURL('https://example.org/?recipe=http&from=ruby#start-en', { q: 'Net::HTTP', lang: 'ja' });
  assert.equal(new URL(url).searchParams.get('recipe'), 'http');
  assert.equal(new URL(url).searchParams.get('from'), 'ruby');
  assert.equal(engine.fromURL(url).lang, 'ja');
});

