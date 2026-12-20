type Revision = { issued_at: string; rain_mm: number | null };
type Target = Revision & { valid_at: string };
type Report = {
  location_id: string;
  release_id: number;
  dataset: "synthetic" | "metno";
  period_minutes: number;
  rain_unit: string;
};
type Forecast = Report & {
  targets: Target[];
  checked_at: string | null;
  freshness: "stale" | "fresh";
};
type History = Report & { valid_at: string; revisions: Revision[] };
const zone = "Asia/Jakarta";
export const hour = (iso: string) =>
  new Date(iso).toLocaleTimeString("en-GB", {
    timeZone: zone,
    hour: "2-digit",
    minute: "2-digit",
  });
export const day = (iso: string) =>
  new Date(iso).toLocaleDateString("en-GB", {
    timeZone: zone,
    day: "numeric",
    month: "short",
    year: "numeric",
  });
function validReading(row: Revision) {
  return (
    Number.isFinite(Date.parse(row.issued_at)) &&
    (row.rain_mm === null || (Number.isFinite(row.rain_mm) && row.rain_mm >= 0))
  );
}
function check(report: Report) {
  if (
    report.location_id !== "surabaya" ||
    !Number.isInteger(report.release_id) ||
    report.period_minutes !== 60 ||
    report.rain_unit !== "mm" ||
    !["metno", "synthetic"].includes(report.dataset)
  )
    throw Error("Unexpected station report");
}
export async function stationReport(signal: AbortSignal) {
  async function read(path: string, retry: boolean) {
    const r = await fetch("/v1/" + path, {
      signal,
      cache: retry ? "reload" : "default",
      headers: { Accept: "application/json" },
    });
    if (!r.ok) throw Error("No verified release");
    return r.json();
  }
  for (const retry of [false, true]) {
    const f: Forecast = await read("forecast/surabaya", retry);
    check(f);
    const targets = f.targets
      .filter((t) => hour(t.valid_at) === "17:00" && validReading(t))
      .sort((a, b) => Date.parse(a.valid_at) - Date.parse(b.valid_at));
    const tomorrow = day(new Date(Date.now() + 86400000).toISOString());
    const target =
      targets.find((t) => day(t.valid_at) === tomorrow) ??
      targets.find((t) => Date.parse(t.valid_at) > Date.now()) ??
      targets.at(-1);
    if (!target) return null;
    const h: History = await read(
      "history/surabaya?valid_at=" + encodeURIComponent(target.valid_at),
      retry,
    );
    check(h);
    if (
      h.release_id !== f.release_id ||
      h.dataset !== f.dataset ||
      Date.parse(h.valid_at) !== Date.parse(target.valid_at)
    ) {
      if (!retry) continue;
      return {
        f,
        target,
        rows: [target],
        notice: "Updates crossed. Showing only the current forecast.",
      };
    }
    if (!h.revisions.length)
      return {
        f,
        target,
        rows: [target],
        notice: "No earlier forecasts are available for this trip.",
      };
    const rows = h.revisions;
    if (
      !rows.every(
        (r, i) =>
          validReading(r) &&
          Date.parse(r.issued_at) <= Date.parse(target.valid_at) &&
          (!i || Date.parse(r.issued_at) > Date.parse(rows[i - 1].issued_at)),
      ) ||
      Date.parse(rows.at(-1)!.issued_at) !== Date.parse(target.issued_at) ||
      rows.at(-1)!.rain_mm !== target.rain_mm
    )
      throw Error("Inconsistent history");
    return { f, target, rows, notice: "" };
  }
  return null;
}
