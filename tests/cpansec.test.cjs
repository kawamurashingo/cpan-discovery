'use strict';
const {test} = require('node:test');
const assert = require('node:assert/strict');
const data = require('../evidence/cpansec-2027-01-01.json');
const catalog = require('../catalog.js');
const search = require('../app.js');
const {digest} = require('../lib/catalogue.cjs');
const html = require('node:fs').readFileSync(require('node:path').join(__dirname,'../index.html'),'utf8');
test('CPANSec guide entries have matching bilingual examples and task filters', () => {
  for (const r of data.runs) {
    const entry = catalog.modules.find(m => m.id === r.module);
    assert.equal(entry.guide.url,data.guide);
    for (const purpose of ['random',r.module.includes('Token') || r.module.startsWith('UUID') ? 'identifiers' : 'randombytes'])
      assert.ok(search.search(catalog.modules,{purpose,q:'CPANSec'},catalog).some(m => m.id===r.module));
    for (const lang of ['en','ja']) {
      const card = html.split('<section data-lang="'+lang+'"')[1].split('<article data-module="'+r.module+'"')[1].split('</article>')[0];
      assert.ok(card.includes(data.guide));
      if (entry.version===r.moduleVersion) assert.equal(digest(card.split('<pre><code>')[1].split('</code>')[0].replaceAll('&quot;','"')),r.codeSha256);
    }
  }
});
