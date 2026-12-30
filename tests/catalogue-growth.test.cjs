'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const {growth} = require('../tools/catalogue-growth.cjs');
const snapshot = (...names) => ({
  catalogue: {modules: names.map(distribution => ({distribution}))},
  recipes: ['not a reviewed distribution']
});
test('count unique distributions and subtract removals', () => {
  assert.deepEqual(growth(snapshot('A','B'), snapshot('A','A','D','C')), {
    before:2, after:3, net:1, added:['C','D'], removed:['B']
  });
  assert.equal(growth(snapshot('A','B'),snapshot('A')).net,-1);
});
test('version refresh is not growth', () => {
  const newer = snapshot('A');
  newer.catalogue.modules[0].version = '2.0';
  assert.equal(growth(snapshot('A'),newer).net,0);
});
test('fail closed on missing, empty or invalid records', () => {
  for (const bad of [null,{},snapshot(),snapshot(''),snapshot(null),snapshot(' A')])
    assert.throws(() => growth(snapshot('A'),bad));
});
