'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const {execFileSync} = require('node:child_process');
const {rows} = require('../tools/discovery-data.cjs');
const {moduleRoutes} = require('../tools/module-routes.cjs');

test('generate exact routes only from a complete, consistent export', t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(),'discovery-routes-'));
  t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));
  const index = path.join(dir,'index.html');
  fs.copyFileSync(path.resolve(__dirname,'../index.html'),index);
  execFileSync(process.execPath,[path.resolve(__dirname,'../tools/discovery-pages.cjs'),index]);
  const routes = moduleRoutes(dir);
  assert.deepEqual(routes,rows.map(row=>new URL(row.url).pathname).sort());
  const extra = path.join(dir,'modules','Unknown');
  fs.mkdirSync(extra);
  assert.throws(()=>moduleRoutes(dir),/does not match/);
  fs.rmdirSync(extra);
  const page = path.join(dir,routes[0].slice('/discovery/'.length),'index.html');
  fs.writeFileSync(page,'<html></html>');
  assert.throws(()=>moduleRoutes(dir),/Missing canonical/);
});
