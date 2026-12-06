'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { sourceURLs, digest, kinds } = require('../lib/catalogue.cjs');
const catalog = require('../catalog.js');
const output = process.argv[2];
if (!output || process.argv.length !== 3) { console.error('Usage: node tools/collect_catalogue.cjs /absolute/path/review-bundle.json'); process.exit(1); }
if (fs.existsSync(output)) { console.error('Choose a new bundle path; existing captures are never overwritten.'); process.exit(1); }
const userAgent = 'CPAN-Discovery/0.8 (+https://github.com/kawamurashingo/cpan-discovery)';
async function capture(url) {
  let raw = '', httpStatus = null;
  try {
    const response = await fetch(url, { headers: { 'User-Agent': userAgent, Accept: 'application/json' }, redirect: 'error', signal: AbortSignal.timeout(20000) });
    httpStatus = response.status;
    const reader = response.body.getReader();
    const chunks = []; let length = 0;
    for (;;) { const { value, done } = await reader.read(); if (done) break; length += value.length; if (length > 8 * 1024 * 1024) { await reader.cancel(); throw new Error('response-too-large'); } chunks.push(Buffer.from(value)); }
    raw = Buffer.concat(chunks).toString('utf8');
  } catch (_) { raw = ''; httpStatus = null; }
  return { url, httpStatus, retrievedAt: new Date().toISOString(), raw, sha256: digest(raw) };
}
(async () => {
  // Read-only, sequential, no retries. Reuse one pinned database response.
  const head = await capture('https://api.github.com/repos/briandfoy/cpan-security-advisory/commits?per_page=1');
  let commit;
  try { if (head.httpStatus === 200) commit = JSON.parse(head.raw)[0].sha; } catch (_) { /* Explicitly stop before selecting a stale fallback. */ }
  if (!/^[a-f0-9]{40}$/.test(commit || '')) throw new Error('Unable to resolve the current CPANSA commit; no catalogue changes made.');
  const since = new Date(Date.now() - 90 * 86400000).toISOString();
  const shared = await capture(sourceURLs(catalog.modules[0], 'security', { commit })[0]);
  const bundle = { schemaVersion: '1.0.0', items: [] };
  for (const entry of catalog.modules) for (const kind of kinds) {
    const options = kind === 'security' ? { commit } : kind === 'tests' ? { since } : {};
    const responses = [];
    for (const url of sourceURLs(entry, kind, options)) responses.push(kind === 'security' ? shared : await capture(url));
    bundle.items.push({ candidate: entry.id, distribution: entry.distribution, version: entry.version, kind, options, responses });
    console.log(entry.id + ' / ' + kind + ': ' + responses.map(r => r.httpStatus === null ? 'unavailable' : r.httpStatus).join(', '));
  }
  fs.mkdirSync(path.dirname(path.resolve(output)), { recursive: true });
  fs.writeFileSync(output, JSON.stringify(bundle, null, 2) + '\n', { flag: 'wx' });
  console.log('Captured review bundle: ' + path.resolve(output) + '\nNext: node tools/import_catalogue.cjs ' + path.resolve(output) + ' (review only by default)');
})().catch(error => { console.error(error.message); process.exitCode = 1; });
