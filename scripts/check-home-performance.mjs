import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import config from "../lighthouserc.cjs";

const directory = process.argv[2] ?? ".lighthouseci";
const runs = readdirSync(directory)
  .filter((file) => /^lhr-.*\.json$/.test(file))
  .map((file) => JSON.parse(readFileSync(join(directory, file), "utf8")))
  .filter((result) => new URL(result.requestedUrl).pathname === "/");

const minimum =
  config.ci.assert.assertions["categories:performance"][1].minScore;
if (runs.length < config.ci.collect.numberOfRuns) {
  throw new Error("Missing homepage Lighthouse reports");
}
for (const [index, run] of runs.entries()) {
  const score = run.categories.performance.score;
  const metric = (name) => Math.round(run.audits[name].numericValue);
  console.log(
    `Homepage run ${index + 1}: ${Math.round(score * 100)}/100, LCP ${metric("largest-contentful-paint")} ms, TBT ${metric("total-blocking-time")} ms, CLS ${run.audits["cumulative-layout-shift"].numericValue.toFixed(3)}`,
  );
  // Surface outliers even when the median passes.
  if (!Number.isFinite(score) || score < minimum) process.exitCode = 1;
}
