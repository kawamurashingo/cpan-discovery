'use strict';
// Run after exporting the site. Redirect stdout to the collector's JSON allowlist.
// The standalone export remains free of deployment-specific scripts.
const fs = require('node:fs');
const path = require('node:path');
const {rows, base} = require('./discovery-data.cjs');

function moduleRoutes(directory) {
  const routes = new Set();
  const onDisk = fs.readdirSync(path.join(directory, 'modules'), {withFileTypes:true})
    .filter(entry => entry.isDirectory()).map(entry => entry.name);
  for (const row of rows) {
    const slug = row.module.replaceAll('::', '-');
    const url = base + 'modules/' + slug + '/';
    const route = new URL(url).pathname;
    if (row.url !== url || routes.has(route) || route.length + 'index.html'.length > 100)
      throw Error('Invalid or duplicate route for ' + slug);
    const page = fs.readFileSync(path.join(directory, 'modules', slug, 'index.html'), 'utf8');
    if (!page.includes('<link rel="canonical" href="' + url + '">'))
      throw Error('Missing canonical for ' + slug);
    routes.add(route);
  }
  if (!routes.size || routes.size !== onDisk.length)
    throw Error('Module export does not match the catalogue');
  return [...routes].sort();
}

module.exports = {moduleRoutes};
if (require.main === module)
  console.log(JSON.stringify(moduleRoutes(process.argv[2]), null, 2));
