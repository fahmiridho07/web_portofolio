import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import config from "../lighthouserc.cjs";

const directory = process.argv[2] ?? ".lighthouseci";
const reports = readdirSync(directory)
  .filter((file) => /^lhr-.*\.json$/.test(file))
  .map((file) => JSON.parse(readFileSync(join(directory, file), "utf8")))
  .sort((a, b) => a.fetchTime.localeCompare(b.fetchTime));
const minimum =
  config.ci.assert.assertions["categories:performance"][1].minScore;
const expected = config.ci.collect.numberOfRuns;
for (const url of config.ci.collect.url) {
  const path = new URL(url).pathname;
  const runs = reports.filter(
    (report) => new URL(report.requestedUrl).pathname === path,
  );
  if (runs.length !== expected) {
    throw new Error(
      `Expected ${expected} Lighthouse reports for ${path}, got ${runs.length}`,
    );
  }
  for (const [index, run] of runs.entries()) {
    const score = run.categories.performance.score;
    if (!Number.isFinite(score) || score < minimum) process.exitCode = 1;
    if (path !== "/") {
      console.log(path, Math.round(score * 100));
      continue;
    }
    const metric = (name) => Math.round(run.audits[name].numericValue);
    console.log(
      `Homepage run ${index + 1}: ${Math.round(score * 100)}/100, LCP ${metric("largest-contentful-paint")} ms, TBT ${metric("total-blocking-time")} ms, CLS ${run.audits["cumulative-layout-shift"].numericValue.toFixed(3)}`,
    );
    const work = run.audits["mainthread-work-breakdown"]?.details?.items ?? [];
    console.log(
      "  Main thread (ms)",
      work
        .map(({ group, duration }) => `${group}=${Math.round(duration)}`)
        .join(" "),
    );
    const tasks = run.audits["long-tasks"]?.details?.items ?? [];
    for (const task of tasks.slice(0, 3)) {
      const source = task.url?.replace(/^https?:\/\/[^/]+/, "") || "unknown";
      console.log(
        `  ${Math.round(task.duration)} ms at ${Math.round(task.startTime)} ms on ${source}`,
      );
    }
  }
}
