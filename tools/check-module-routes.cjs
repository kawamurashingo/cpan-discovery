'use strict';
// Run after the embedded export, before deployment:
// node tools/check-module-routes.cjs <export-directory> <collector-routes.json> [--embedded]
const fs = require('node:fs');
const {moduleRoutes} = require('./module-routes.cjs');

const path = require('node:path');

// Only the Rescue wrapper supplies tracking and local privacy links.
// Run against generated files, without loading a page or sending an event.
function checkEmbeddedPage(directory, route) {
  const page = path.join(directory, route.slice('/discovery/'.length), 'index.html');
  const html = fs.readFileSync(page, 'utf8').replace(/<!--[\s\S]*?-->/g, '');
  const tags = html.match(/<script\b[^>]*>/gi) || [];
  if (tags.filter(tag => /\ssrc=["']\/site-analytics\.js["']/.test(tag)).length !== 1)
    throw Error('Expected one shared analytics script on ' + route);
  const links = html.match(/<a\s[^>]*>/gi) || [];
  for (const url of ['/analytics-privacy', '/analytics-privacy-ja']) {
    if (!links.some(tag => tag.includes(' href="' + url + '"') || tag.includes(" href='" + url + "'")))
      throw Error('Missing ' + url + ' on ' + route);
  }
}

function checkRoutes(directory, file, {embedded = false} = {}) {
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
  if (embedded) for (const route of expected) checkEmbeddedPage(directory, route);
  return expected.size;
}

if (require.main === module) {
  const embedded = process.argv[4] === '--embedded';
  if (process.argv.length !== (embedded ? 5 : 4))
    throw Error('Usage: node tools/check-module-routes.cjs <export-directory> <collector-routes.json> [--embedded]');
  console.log(checkRoutes(process.argv[2], process.argv[3], {embedded}), 'module routes verified');
}
module.exports = {checkRoutes};
