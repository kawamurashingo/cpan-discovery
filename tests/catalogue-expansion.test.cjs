'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const engine = require('../app.js');
const catalog = require('../catalog.js');
const evidence = require('../catalogue-evidence.json');
const {validateCatalogue, validateManifest} = require('../lib/catalogue.cjs');
const ids = ['JSON::PP','Path::Tiny','DBI','Try::Tiny','URI','DateTime','Text::Diff','Getopt::Long','List::Util','MIME::Base64','Archive::Tar','Time::Piece'];
const today = Date.parse('2026-12-25T12:00:00Z');
const search = patch => engine.search(catalog.modules,patch,catalog,today).map(e=>e.id);
test('expanded catalogue retains originals and adds all twelve real task candidates', () => {
  assert.equal(new Set(catalog.modules.map(e=>e.id)).size,catalog.modules.length);
  assert.ok(catalog.modules.length >= 15);
  assert.equal(search({}).length,catalog.modules.length);
  for (const id of ids) assert.equal(search({q:id})[0],id);
});
test('familiar aliases, Japanese terms and expanded task filters work', () => {
  assert.equal(search({q:'json.loads'})[0],'JSON::PP');
  assert.equal(search({q:'pathlib.Path'})[0],'Path::Tiny');
  assert.equal(search({q:'argparse'})[0],'Getopt::Long');
  assert.ok(search({q:'データベース'}).includes('DBI'));
  assert.ok(search({q:'例外'}).includes('Try::Tiny'));
  for (const [purpose,id] of [['json','JSON::PP'],['filesystem','Path::Tiny'],['database','DBI'],['errors','Try::Tiny'],['dates','DateTime'],['data','List::Util'],['cli','Getopt::Long']]) {
    assert.ok(search({purpose}).includes(id));
    assert.ok(engine.search(catalog.modules,{purpose},catalog,today).every(e=>e.purpose===purpose));
    assert.equal(engine.fromURL(engine.toURL('https://example.org/discovery/',{purpose})).purpose,purpose);
  }
});
test('catalogue facts are version-scoped, with unknowns not promoted', () => {
  assert.deepEqual(validateManifest(evidence,catalog),[]);
  assert.deepEqual(validateCatalogue(catalog,evidence),[]);
  for (const id of ids) {
    const entry=catalog.modules.find(e=>e.id===id);
    assert.equal(entry.security.version,entry.version);
    assert.match(entry.release.source,/^https:\/\/metacpan\.org\/release\//);
    assert.ok(entry.release.date);
    if (!entry.perl.minimum) assert.equal(entry.perl.source,null);
    if (entry.provenance.tests?.status!=='observed') {
      assert.deepEqual(entry.perl.tested,[]);
      assert.ok(!search({perlMode:'tested'}).includes(id));
    }
    if (!entry.adoption.source) assert.equal(entry.adoption.dependents,null);
  }
});
test('all catalogue modules and purpose filters appear in both language sections', () => {
  const html=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
  for (const lang of ['en','ja']) {
    const section=html.split('<section data-lang="'+lang+'"')[1].split('</section>')[0];
    // Existing layout contains one card per candidate in each language section.
    const cards=[...section.matchAll(/<article data-module="([^"]+)"/g)].map(x=>x[1]);
    assert.equal(cards.length,catalog.modules.length,lang);
    assert.deepEqual(new Set(cards),new Set(catalog.modules.map(e=>e.id)),lang);
    for (const p of new Set(catalog.modules.map(e=>e.purpose))) {
      assert.ok(section.includes('data-purpose="'+p+'"'),lang+': '+p);
    }
  }
});
