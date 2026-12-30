'use strict';
// Compare archived public registry responses at two JST cutoffs. A checkout
// alone cannot prove publication. Verify both snapshots before reporting.
const fs = require('node:fs');
function distributions(snapshot) {
  const rows = snapshot?.catalogue?.modules;
  if (!Array.isArray(rows) || !rows.length) throw Error('Missing or empty catalogue');
  const names = new Set();
  for (const row of rows) {
    const name = row?.distribution;
    if (typeof name !== 'string' || !name.trim() || name.trim() !== name)
      throw Error('Invalid distribution');
    names.add(name);
  }
  return names;
}
function growth(before, after) {
  const a = distributions(before);
  const b = distributions(after);
  return {
    before: a.size, after: b.size, net: b.size - a.size,
    added: [...b].filter(name => !a.has(name)).sort(),
    removed: [...a].filter(name => !b.has(name)).sort()
  };
}
if (require.main === module) {
  const files = process.argv.slice(2);
  if (files.length !== 2) throw Error('Usage: node tools/catalogue-growth.cjs before.json after.json');
  console.log(JSON.stringify(growth(...files.map(file => JSON.parse(fs.readFileSync(file,'utf8')))), null, 2));
}
module.exports = {growth};
