import { stationReport, hour, day } from "./weather-service";
type Reading = { issued_at: string; rain_mm: number | null; label: string };
export const example: Reading[] = [
  { issued_at: "2026-08-14T23:00:00Z", label: "06:00", rain_mm: 0 },
  { issued_at: "2026-08-15T05:00:00Z", label: "12:00", rain_mm: 1.2 },
  { issued_at: "2026-08-15T08:00:00Z", label: "15:00", rain_mm: 0.4 },
];

function describe(
  rain: number | null,
  previous: number | null | undefined,
  count: number,
) {
  if (rain === null) return "Rain estimate unavailable";
  if (count === 1) return "Waiting for another forecast";
  if (previous == null)
    return rain > 0
      ? "Rain is in the forecast. Pack the umbrella."
      : "A dry ride home is forecast. Leave the umbrella on its hook.";
  if (rain === previous) return "The rain estimate hasn’t changed.";
  if (!previous) return "Rain entered the forecast. Time to pack the umbrella.";
  if (!rain) return "The forecast is dry again. Put the umbrella away.";
  const change = Number(Math.abs(rain - previous).toFixed(3));
  return (
    change +
    " mm " +
    (rain < previous ? "less" : "more") +
    " rain than before. Keep the umbrella handy."
  );
}

export function startStation() {
  const root = document.querySelector<HTMLElement>(".station");
  if (!root) return;
  const get = <T extends HTMLElement = HTMLElement>(s: string) =>
    document.querySelector<T>(s)!;
  const controller = new AbortController(),
    { signal } = controller;
  const prev = get<HTMLButtonElement>("[data-prev]"),
    next = get<HTMLButtonElement>("[data-next]"),
    times = get("[data-times]");
  let readings = example,
    index = 1,
    touched = false;
  const image = get<HTMLImageElement>(".world img");
  const source = get("[data-source]");
  function select(i: number, manual = true) {
    if (manual) touched = true;
    index = Math.min(Math.max(i, 0), readings.length - 1);
    const { label, rain_mm: rain } = readings[index],
      last = readings[index - 1]?.rain_mm;
    prev.setAttribute("aria-disabled", String(!index));
    next.setAttribute("aria-disabled", String(index === readings.length - 1));
    Array.from(times.children).forEach((b, j) =>
      b.setAttribute("aria-pressed", String(j === index)),
    );
    const selected = times.children[index] as HTMLElement;
    if (times.scrollWidth > times.clientWidth)
      times.scrollLeft =
        selected.offsetLeft -
        times.offsetLeft -
        (times.clientWidth - selected.offsetWidth) / 2;
    get(".world").classList.toggle("unknown", rain === null);
    get("[data-amount]").textContent = rain === null ? "—" : rain + " mm";
    get("[data-sentence]").textContent =
      label + " · " + describe(rain, last, readings.length);
    const poster =
      rain == null
        ? "-unknown"
        : rain === 0
          ? "-dry"
          : rain < 1
            ? "-light"
            : "";
    image.src = "/miniatures/weather" + poster + ".webp";
    root!.dataset.rain = rain == null ? "unknown" : String(rain);
    root!.dispatchEvent(new Event("weatherchange"));
  }
  function controls() {
    times.replaceChildren(
      ...readings.map((r, i) => {
        const b = document.createElement("button");
        b.type = "button";
        b.textContent = r.label;
        b.setAttribute(
          "aria-label",
          "Forecast issued " +
            day(r.issued_at) +
            " at " +
            hour(r.issued_at) +
            " WIB",
        );
        b.addEventListener("click", () => select(i), { signal });
        return b;
      }),
    );
    get(".controls").hidden = false;
    select(index, false);
  }
  prev.addEventListener("click", () => select(index - 1), { signal });
  next.addEventListener("click", () => select(index + 1), { signal });
  get(".controls").addEventListener(
    "keydown",
    (e) => {
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      e.preventDefault();
      select(index + (e.key === "ArrowRight" ? 1 : -1));
      times.querySelector<HTMLButtonElement>('[aria-pressed="true"]')?.focus();
    },
    { signal },
  );
  controls();
  const timeline = get("[data-late-forecast]");
  const deliver = get<HTMLButtonElement>("[data-deliver]");
  timeline.setAttribute("data-waiting", "");
  deliver.hidden = false;
  deliver.addEventListener(
    "click",
    () => {
      const waiting = timeline.toggleAttribute("data-waiting");
      deliver.textContent = waiting
        ? "Deliver the noon forecast →"
        : "Reset example ↻";
    },
    { signal },
  );

  const fail = get<HTMLButtonElement>("[data-outage]");
  const drill = get("[data-update-demo]");
  drill.dataset.state = "ready";
  fail.hidden = false;
  fail.addEventListener(
    "click",
    () => {
      const run = drill.dataset.state === "ready";
      drill.dataset.state = run ? "rejected" : "ready";
      fail.textContent = run ? "Reset example ↻" : "Check the update →";
    },
    { signal },
  );

  const motion = matchMedia("(prefers-reduced-motion: reduce)"),
    device = navigator as Navigator & {
      connection?: { saveData?: boolean };
      deviceMemory?: number;
    };
  let animation: AbortController | undefined;
  async function enhance() {
    animation?.abort();
    if (
      motion.matches ||
      device.connection?.saveData ||
      (device.deviceMemory ?? 8) <= 2 ||
      !window.WebGL2RenderingContext
    )
      return;
    const instance = (animation = new AbortController());
    try {
      const { enhanceWeather } = await import("./miniatures/weather.js");
      if (!instance.signal.aborted && !signal.aborted)
        enhanceWeather(root, instance.signal);
    } catch {
      /* The HTML report and state-specific poster remain usable. */
    }
  }
  motion.addEventListener("change", enhance, { signal });
  const intent = new AbortController();
  // Reading the story needs only the poster. Prepare the model when someone
  // approaches the forecast controls, never in response to page scrolling.
  for (const name of ["pointerenter", "pointerdown", "focusin"]) {
    get(".station .controls").addEventListener(
      name,
      () => {
        intent.abort();
        void enhance();
      },
      { signal: intent.signal, passive: true },
    );
  }
  const local =
    ["localhost", "127.0.0.1"].includes(location.hostname) &&
    new URLSearchParams(location.search).get("station") === "local";
  if (root.dataset.api || local) {
    const request = new AbortController();
    const timeout = setTimeout(() => request.abort(), 6000);
    signal.addEventListener("abort", () => request.abort(), { once: true });
    stationReport(request.signal)
      .then((report) => {
        if (touched || signal.aborted) return;
        if (!report) {
          source.textContent =
            "No 5 pm forecast available. Showing the dated example.";
          return;
        }
        const { f, target, rows, notice } = report;
        const fictional = f.dataset === "synthetic";
        const date = day(target.valid_at);
        readings = rows.map((r) => ({
          ...r,
          label:
            (day(r.issued_at) === date
              ? ""
              : day(r.issued_at).slice(0, 6) + " ") + hour(r.issued_at),
        }));
        index = fictional && readings.length === 3 ? 1 : readings.length - 1;
        get("[data-date]").textContent = date;
        get("[data-mode]").textContent = fictional
          ? "Fictional example"
          : "MET Norway";
        get("[data-credit]").hidden = fictional;
        const check = f.checked_at
          ? day(f.checked_at) + " at " + hour(f.checked_at) + " WIB"
          : "unavailable";
        source.textContent = [
          f.freshness === "stale" ? "Stale forecast." : "",
          notice,
          "Checked " + check + ". Release " + f.release_id + ".",
        ]
          .filter(Boolean)
          .join(" ");
        controls();
      })
      .catch(() => {
        if (!signal.aborted)
          source.textContent =
            "Station unavailable. Showing a saved fictional example.";
      })
      .finally(() => clearTimeout(timeout));
  }
  return () => {
    intent.abort();
    animation?.abort();
    controller.abort();
  };
}
