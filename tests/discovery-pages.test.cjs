'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const {execFileSync} = require('node:child_process');
const {rows,base} = require('../tools/discovery-data.cjs');

test('each release has linked HTML, JSON and sitemap entries', t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(),'discovery-pages-'));
  t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));
  const file = name => fs.readFileSync(path.join(dir,name),'utf8');
  fs.copyFileSync(path.resolve(__dirname,'../index.html'),path.join(dir,'custom.html'));
  execFileSync(process.execPath,[path.resolve(__dirname,'../tools/discovery-pages.cjs'),path.join(dir,'custom.html')]);
  for(const m of rows){
    const rel = m.url.slice(base.length);
    assert.equal(file('custom.html').split('href="'+rel+'"').length,3);
    assert.ok(file('sitemap.xml').includes('<loc>'+m.url+'</loc>'));
    assert.ok(file('llms.txt').includes(m.url));
    assert.deepEqual(JSON.parse(file(rel+'evidence.json')),m);
    const page=file(rel+'index.html');
    assert.ok(page.includes(m.release_source));
    assert.ok(page.includes("Declared runtime modules not satisfied by stock Perl"));
    if(m.module==="Encode") assert.ok(page.includes("Perl 5.8.8: 1/3"));
    if(m.module==="Data::Printer") assert.ok(page.includes("Perl 5.8.8: Not verified / 未確認"));
    assert.equal(JSON.parse(page.match(/application\/ld\+json">([^<]+)/)[1]).about.name,m.distribution);
  }
});
