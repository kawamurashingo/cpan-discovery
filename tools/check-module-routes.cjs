'use strict';
// Run after the embedded export, before deployment:
// node tools/check-module-routes.cjs <export-directory> <collector-routes.json>
const fs = require('node:fs');
const {moduleRoutes} = require('./module-routes.cjs');

function checkRoutes(directory, file) {
  const expected = new Set(moduleRoutes(directory));
  const list = JSON.parse(fs.readFileSync(file, 'utf8'));
  if (!Array.isArray(list) || !list.every(route => typeof route === 'string'))
    throw Error('Expected a JSON array of route strings');
  const actual = new Set(list);
  if (actual.size !== list.length) throw Error('Duplicate collector routes');
  const missing = [...expected].filter(route => !actual.has(route));
  const extra = list.filter(route => !expected.has(route));
  if (missing.length || extra.length)
    throw Error('Collector mismatch ' + JSON.stringify({missing, extra}));
  return expected.size;
}

if (require.main === module) {
  if (process.argv.length !== 4)
    throw Error('Usage: node tools/check-module-routes.cjs <export-directory> <collector-routes.json>');
  console.log(checkRoutes(process.argv[2], process.argv[3]), 'module routes verified');
}
module.exports = {checkRoutes};
