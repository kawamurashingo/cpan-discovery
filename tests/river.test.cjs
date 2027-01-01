const test = require('node:test');
const assert = require('node:assert/strict');
const data = require('../evidence/river-2027-01-01.json');
const {digest} = require('../lib/catalogue.cjs');
const catalog = require('../catalog.js');
const search = require('../app.js');
const html = require('node:fs').readFileSync(require('node:path').join(__dirname,'../index.html'),'utf8');
test('River snapshot uses direct counts and checked bilingual examples', () => {
  for (const run of data.runs) {
    const entry = catalog.modules.find(m=>m.id===run.module);
    const release = data.releases.find(d=>d.distribution===entry.distribution);
    if (entry.adoption.snapshotDate===data.lastModified) {
      assert.equal(entry.adoption.dependents,release.immediate);
      assert.equal(entry.adoption.source,data.source);
    }
    assert.equal(search.cleanState({purpose:entry.purpose}).purpose,entry.purpose);
    if (entry.version!==release.version) continue;
    for (const lang of ['en','ja']) {
      const card = html.split('<section data-lang="'+lang+'"')[1].split('<article data-module="'+run.module+'"')[1].split('</article>')[0];
      const code = card.split('<pre><code>')[1].split('</code>')[0].replaceAll('&quot;','"').replaceAll('&#x27;',"'").replaceAll('&gt;','>').replaceAll('&lt;','<').replaceAll('&amp;','&');
      assert.equal(digest(code),run.codeSha256);
    }
  }
});
