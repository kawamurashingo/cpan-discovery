'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const crypto = require('node:crypto');
const catalog = require('../catalog.js');
const evidence = require('../catalogue-evidence.json');
const search = require('../app.js');
const bundle = require('../evidence/candidate-logging-testing-2026-12-30.json');
const html = fs.readFileSync(require('node:path').join(__dirname,'../index.html'),'utf8');
const hash = code => crypto.createHash('sha256').update(code).digest('hex');
const decode = s => s.replace(/&(?:amp|lt|gt|quot|#x27);/g, v => ({'&amp;':'&','&lt;':'<','&gt;':'>','&quot;':'"','&#x27;':"'"}[v]));
test('candidate examples are exact and bilingual, and observations remain version scoped', () => {
  for (const r of bundle.reviews) {
    const entry = catalog.modules.find(m => m.id === r.module);
    assert.equal(entry.version, r.version);
    for (const lang of ['en','ja']) {
      const section = html.split('<section data-lang="'+lang+'"')[1].split('</section>')[0];
      const card = section.split('<article data-module="'+r.module+'"')[1].split('</article>')[0];
      const code = decode(card.split('<pre><code>')[1].split('</code></pre>')[0]);
      assert.equal(code, r.example.code);
      assert.equal(hash(code), r.example.codeSha256);
    }
    for (const o of bundle.observations.filter(o => o.candidate===r.module)) {
      assert.ok(evidence.observations.some(saved => saved.id===o.id));
      assert.equal(entry.provenance[o.kind].id,o.id);
    }
  }
});
test('test groups offer distinct structures and exception tasks, unknowns remain unknown', () => {
  const ids = purpose => search.search(catalog.modules,{purpose},catalog).map(m=>m.id).sort();
  assert.deepEqual(ids('structures'),['Test::Deep','Test::Differences']);
  assert.deepEqual(ids('exceptions'),['Test::Exception','Test::Fatal','Test::Warnings']);
  assert.equal(catalog.modules.find(m=>m.id==='Log::Any').provenance.tests.status,'unavailable');
  assert.equal(catalog.modules.find(m=>m.id==='Test::Differences').provenance.repository.status,'unavailable');
  assert.ok(ids('debugging').includes('Log::Any'));
  for(const purpose of ['structures','exceptions'])assert.equal(search.fromURL(search.toURL('https://example.org/discovery/',{purpose,lang:'ja'})).purpose,purpose);
});
