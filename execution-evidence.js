"use strict";

const DiscoveryEvidence = (() => {
  const protocols = ["script-output-v1", "http-fixture-v1"];
  const repository = "https://github.com/kawamurashingo/cpan-discovery";
  const sha = (value, size) => typeof value === "string" && new RegExp("^[a-f0-9]{" + size + "}$").test(value);
  const object = value => value && typeof value === "object" && !Array.isArray(value);
  const perl = value => /^v?5\.\d{1,3}(?:\.\d{1,3})?$/.test(String(value)) ? String(value).replace(/^v/, "") : null;
  const parse = artifact => JSON.parse(artifact.rawReport);

  function validate(manifest, hash) {
    const errors = [], add = text => errors.push(text);
    if (!object(manifest) || manifest.schemaVersion !== "1.0.0" || manifest.kind !== "cpan-discovery-execution-evidence") return ["Unsupported execution evidence manifest"];
    if (!Number.isFinite(Date.parse(manifest.importedAt))) add("Invalid import date");
    if (!Number.isInteger(manifest.recentMaxAgeDays) || manifest.recentMaxAgeDays < 1 || manifest.recentMaxAgeDays > 365) add("Invalid recent-observation window");
    if (!Array.isArray(manifest.artifacts)) return errors.concat("Artifacts must be an array");
    const seen = new Set();
    for (const artifact of manifest.artifacts) {
      if (!object(artifact)) { add("Artifact must be an object"); continue; }
      const id = artifact.artifactId;
      if (!Number.isSafeInteger(id) || id < 1 || seen.has(id)) add("Invalid or duplicate artifact ID");
      seen.add(id);
      const run = artifact.run;
      if (!object(run) || !Number.isSafeInteger(run.id) || run.id < 1 || run.url !== repository + "/actions/runs/" + run.id || !sha(run.sourceRevision, 40) || !["success", "failure", "cancelled", "timed_out", "neutral", "action_required", "stale", "skipped"].includes(run.conclusion)) add("Invalid run provenance for artifact " + id);
      if (!sha(artifact.archiveSha256, 64) || !sha(artifact.reportSha256, 64) || typeof artifact.rawReport !== "string") { add("Missing report bytes or hashes for artifact " + id); continue; }
      if (hash && hash(artifact.rawReport) !== artifact.reportSha256) add("Report bytes do not match recorded hash for artifact " + id);
      let report;
      try { report = parse(artifact); } catch (_) { add("Malformed report JSON for artifact " + id); continue; }
      if (report.schemaVersion !== "1.0.0" || report.kind !== "cpan-discovery-execution-report") add("Unsupported report for artifact " + id);
      if (!sha(report.sourceRevision, 40) || report.sourceRevision !== run?.sourceRevision) add("Report and run commits differ for artifact " + id);
      const checked = Date.parse(report.checkedAt);
      if (!Number.isFinite(checked) || checked > Date.parse(manifest.importedAt) + 60000) add("Invalid or future report date for artifact " + id);
      if (!object(report.environment) || !/^v?5\.\d{1,3}\.\d{1,3}$/.test(String(report.environment.perl)) || !report.environment.os || !report.environment.architecture || !object(report.environment.modules)) add("Missing measured environment for artifact " + id);
      if (!["passed", "failed"].includes(report.result)) add("Unknown suite result for artifact " + id);
      if (report.result === "passed" && (report.testExitCode !== 0 || report.signal !== null)) add("Contradictory passing suite for artifact " + id);
      if (!Array.isArray(report.recipes) || !report.recipes.length) { add("Missing recipe observations for artifact " + id); continue; }
      const recipes = new Set();
      for (const row of report.recipes) {
        if (!object(row)) { add("Invalid recipe observation"); continue; }
        if (!/^[a-z][a-z0-9-]*$/.test(row.id || "") || recipes.has(row.id) || !row.module || !sha(row.codeSha256, 64) || !protocols.includes(row.protocol) || !["passed", "not-confirmed"].includes(row.result)) add("Malformed recipe observation for artifact " + id);
        recipes.add(row.id);
        if ((report.result === "passed") !== (row.result === "passed")) add("Contradictory recipe/suite result for artifact " + id);
      }
    }
    return errors;
  }

  function assess(recipe, manifest, codeSha256, options = {}) {
    const now = options.now == null ? Date.now() : Number(options.now);
    const targetPerl = options.perl ? perl(options.perl) : null;
    if (options.perl && !targetPerl) throw new Error("Invalid Perl version filter");
    if (!Number.isFinite(now)) throw new Error("Invalid evidence evaluation time");
    const observations = [];
    for (const artifact of manifest.artifacts) {
      const report = parse(artifact), row = report.recipes.find(item => item.id === recipe.id);
      if (!row) continue;
      const environment = report.environment, version = perl(environment.perl);
      if (targetPerl && (targetPerl.split(".").length === 3 ? version !== targetPerl : !version.startsWith(targetPerl + "."))) continue;
      if (options.os && environment.os.toLowerCase() !== String(options.os).toLowerCase()) continue;
      const reasons = [];
      if (!sha(codeSha256, 64) || codeSha256 !== row.codeSha256) reasons.push("code-mismatch");
      if (recipe.module !== row.module) reasons.push("module-mismatch");
      if (recipe.check.protocol !== row.protocol) reasons.push("protocol-mismatch");
      const runtimeMatches = recipe.runtimeDependencies.every(dependency => {
        const measured = environment.modules[dependency.module];
        return typeof measured === "string" && measured && (dependency.origin === "perl-core" || measured === dependency.version);
      });
      if (!runtimeMatches) reasons.push("runtime-mismatch");
      const matchesCurrentRecipe = reasons.length === 0;
      const checked = Date.parse(report.checkedAt);
      const recentUntil = new Date(checked + manifest.recentMaxAgeDays * 86400000).toISOString();
      const freshness = checked > now + 60000 ? "future" : now > Date.parse(recentUntil) ? "historical" : "recent";
      if (freshness === "future") reasons.push("observation-after-evaluation-time");
      const outcome = artifact.run.conclusion === "success" && report.result === "passed" && row.result === "passed" ? "passed" : "not-confirmed";
      observations.push({
        artifactId: artifact.artifactId, runId: artifact.run.id, source: artifact.run.url,
        sourceRevision: report.sourceRevision, checkedAt: report.checkedAt,
        reportSha256: artifact.reportSha256, report: "api/v1/execution/reports/" + artifact.artifactId + ".json",
        codeSha256: row.codeSha256, protocol: row.protocol, environment,
        outcome, matchesCurrentRecipe, freshness, recentUntil, reasons
      });
    }
    const applicable = observations.filter(row => row.matchesCurrentRecipe && row.freshness !== "future");
    const recentPassed = applicable.filter(row => row.freshness === "recent" && row.outcome === "passed");
    const unconfirmed = applicable.filter(row => row.freshness === "recent" && row.outcome === "not-confirmed");
    let status = "unverified";
    if (recentPassed.length && unconfirmed.length) status = "mixed";
    else if (recentPassed.length) status = "checked-example";
    else if (unconfirmed.length) status = "not-confirmed";
    else if (applicable.some(row => row.outcome === "passed")) status = "historical-only";
    return {
      status, evaluatedAt: new Date(now).toISOString(), scope: "Recorded small recipe checks only; no full module/platform or production compatibility claim.",
      selection: { perl: options.perl || null, os: options.os || null, perlMatch: targetPerl && targetPerl.split(".").length === 2 ? "observed patches within requested series" : "exact observed version when specified" },
      observedEnvironments: recentPassed.map(row => ({ ...row.environment, checkedAt: row.checkedAt, source: row.source })),
      observations
    };
  }

  function publicManifest(manifest) {
    return {
      schemaVersion: manifest.schemaVersion, kind: manifest.kind, importedAt: manifest.importedAt,
      recentMaxAgeDays: manifest.recentMaxAgeDays,
      interpretation: "Re-evaluate freshness against consumer time. Historical passing observations remain facts about their recorded environment, not current support guarantees.",
      artifacts: manifest.artifacts.map(artifact => ({
        artifactId: artifact.artifactId, artifactName: artifact.artifactName, archiveSha256: artifact.archiveSha256,
        reportSha256: artifact.reportSha256, run: artifact.run,
        report: "api/v1/execution/reports/" + artifact.artifactId + ".json"
      }))
    };
  }
  return { validate, assess, publicManifest, perl };
})();
if (typeof module !== "undefined" && module.exports) module.exports = DiscoveryEvidence;

