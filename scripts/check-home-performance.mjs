import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import config from "../lighthouserc.cjs";

const directory = process.argv[2] ?? ".lighthouseci";
const reports = readdirSync(directory)
  .filter((file) => /^lhr-.*\.json$/.test(file))
  .map((file) => JSON.parse(readFileSync(join(directory, file), "utf8")))
  .sort((a, b) => a.fetchTime.localeCompare(b.fetchTime));
const runs = reports.filter(
  (result) => new URL(result.requestedUrl).pathname === "/",
);
for (const report of reports) {
  const path = new URL(report.requestedUrl).pathname;
  if (path !== "/")
    console.log(path, Math.round(report.categories.performance.score * 100));
}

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
  const tasks = run.audits["long-tasks"]?.details?.items ?? [];
  for (const task of tasks.slice(0, 3)) {
    const source = task.url?.replace(/^https?:\/\/[^/]+/, "") || "unknown";
    console.log(
      `  ${Math.round(task.duration)} ms at ${Math.round(task.startTime)} ms on ${source}`,
    );
  }
  // Surface outliers even when the median passes.
  if (!Number.isFinite(score) || score < minimum) process.exitCode = 1;
}
