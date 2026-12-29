'use strict';
const fs = require('node:fs');
const catalog = require('../catalog.js');
const evidence = require('../catalogue-evidence.json');
const { migrationBaseline, prepareReleaseMigration } = require('../lib/catalogue-migration.cjs');

const usage = 'Usage: node tools/preview-release-migration.cjs --baseline\n'
  + '       node tools/preview-release-migration.cjs --preview REQUEST.json\n\n'
  + 'Request fields: baseline, candidate, fromVersion, next {version, releaseSource, repository}.\n'
  + 'The preview writes no files, performs no network requests and cannot publish.\n';

function main(args) {
  if (args.length === 1 && args[0] === '--help') return process.stdout.write(usage);
  if (args.length === 1 && args[0] === '--baseline') {
    return process.stdout.write(migrationBaseline(catalog, evidence) + '\n');
  }
  if (args.length !== 2 || args[0] !== '--preview') throw new Error(usage.trimEnd());

  let request;
  try {
    request = JSON.parse(fs.readFileSync(args[1], 'utf8'));
  } catch {
    throw new Error('cannot read request as JSON');
  }
  const prepared = prepareReleaseMigration(catalog, evidence, request);
  const entry = prepared.catalog.modules.find(e => e.id === request.candidate);
  const archive = entry.releaseHistory.find(e => e.version === request.fromVersion);
  const summary = {
    reviewOnly: true,
    baseline: request.baseline,
    candidate: entry.id,
    archived: archive,
    proposed: {
      version: entry.version,
      releaseSource: entry.release.source,
      repository: entry.maintenance.repository,
      releaseDate: entry.release.date,
      lastCommit: entry.maintenance.commitDate,
      minimumPerl: entry.perl.minimum,
      testedPerl: entry.perl.tested,
      security: entry.security.status
    },
    observationsRetained: prepared.evidence.observations.length
  };
  process.stdout.write(JSON.stringify(summary, null, 2) + '\n');
}

try {
  main(process.argv.slice(2));
} catch (error) {
  process.stderr.write('Migration preview refused: ' + error.message + '\n');
  process.exitCode = 1;
}
