'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const {rows} = require('../tools/discovery-data.cjs');
const {checkRoutes} = require('../tools/check-module-routes.cjs');

test('compare exported pages with collector routes without network access', t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'collector-'));
  t.after(() => fs.rmSync(dir, {recursive:true, force:true}));
  const file = path.join(dir, 'routes.json');
  const routes = rows.map(({url}) => {
    const route = new URL(url).pathname;
    const page = path.join(dir, route.slice('/discovery/'.length));
    fs.mkdirSync(page, {recursive:true});
    fs.writeFileSync(path.join(page, 'index.html'), '<link rel="canonical" href="' + url + '">');
    return route;
  });
  function check(list) {
    fs.writeFileSync(file, JSON.stringify(list));
    return checkRoutes(dir, file);
  }
  assert.equal(check([...routes].reverse()), rows.length);
  assert.throws(() => check(routes.slice(1)), /Collector mismatch/);
  assert.throws(() => check([...routes, '/discovery/api/']), /Collector mismatch/);
  assert.throws(() => check([...routes, routes[0]]), /Duplicate/);
  assert.throws(() => check([null]), /JSON array/);
});
