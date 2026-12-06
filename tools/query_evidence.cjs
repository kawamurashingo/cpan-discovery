'use strict';
const { buildRegistry, digest } = require('../lib/registry.cjs');
const data = require('../execution-evidence-data.js');
const engine = require('../execution-evidence.js');
const args = process.argv.slice(2), options = {};
for (let i = 0; i < args.length; i += 2) {
  if (!['--recipe', '--perl', '--os', '--at'].includes(args[i]) || !args[i + 1]) throw new Error('Usage: node tools/query_evidence.cjs [--recipe csv] [--perl 5.42] [--os linux] [--at ISO-date]');
  options[args[i].slice(2)] = args[i + 1];
}
const registry = buildRegistry();
const recipes = options.recipe ? registry.recipes.filter(recipe => recipe.id === options.recipe) : registry.recipes;
if (!recipes.length) throw new Error('Unknown recipe: ' + options.recipe);
const now = options.at ? Date.parse(options.at) : Date.now();
const results = recipes.map(recipe => ({ id: recipe.id, module: recipe.module, ...engine.assess(recipe, data, digest(recipe.code), { now, perl: options.perl, os: options.os }) }));
process.stdout.write(JSON.stringify({ schemaVersion: '1.0.0', kind: 'cpan-discovery-evidence-query', recipes: results }, null, 2) + '\n');

