// Enhance server-rendered evidence. With scripts off, all captions and rows remain visible.
export function initStory() {
  const abort = new AbortController();
  const { signal } = abort;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  function appear(el: Element) {
    if (!reduced.matches)
      el.animate(
        [
          { opacity: 0.55, translate: "0 5px" },
          { opacity: 1, translate: "0 0" },
        ],
        { duration: 230, easing: "ease-out" },
      );
  }
  function onceVisible(el: Element, fn: () => void) {
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        observer.disconnect();
        fn();
      },
      { threshold: 0.18 },
    );
    observer.observe(el);
    signal.addEventListener("abort", () => observer.disconnect());
  }
  for (const group of document.querySelectorAll<HTMLElement>(".week")) {
    const buttons = group.querySelectorAll("button");
    const output = group.querySelector("output")!;
    for (const btn of buttons) {
      const detail = btn.nextElementSibling as HTMLElement;
      detail.hidden = true;
      btn.disabled = false;
      function select() {
        buttons.forEach((b) =>
          b.setAttribute("aria-pressed", String(b === btn)),
        );
        output.textContent =
          btn.firstElementChild!.textContent + " · " + detail.textContent;
      }
      if (btn.getAttribute("aria-pressed") === "true") select();
      btn.addEventListener(
        "click",
        () => {
          select();
          appear(output);
        },
        { signal },
      );
    }
    onceVisible(group, () => group.classList.add("shown"));
  }
  for (const gallery of document.querySelectorAll<HTMLElement>(
    "[data-gallery]",
  )) {
    const frames = [
      ...gallery.querySelectorAll<HTMLElement>("figure[data-step]"),
    ];
    const controls = document.createElement("div");
    controls.className = "steps";
    controls.setAttribute("role", "group");
    controls.setAttribute("aria-label", "Choose a view");
    const buttons = frames.map((frame, i) => {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = frame.dataset.step!;
      button.setAttribute("aria-pressed", String(i === 0));
      frame.hidden = i !== 0;
      button.addEventListener(
        "click",
        () => {
          if (!frame.hidden) return;
          buttons.forEach((b, j) => {
            b.setAttribute("aria-pressed", String(j === i));
            frames[j].hidden = j !== i;
          });
          appear(frame);
        },
        { signal },
      );
      return button;
    });
    controls.append(...buttons);
    gallery.prepend(controls);
  }
  const chart = document.querySelector<HTMLElement>(".convergence");
  if (chart) {
    const plot = chart.querySelector<HTMLElement>(".plot")!;
    const range = chart.querySelector("input")!;
    const label = chart.querySelector("strong")!;
    const note = chart.querySelector("figcaption span")!;
    const max = Number(range.max);
    let frame = 0;
    function show(v: number) {
      range.value = String(v);
      // The plotted x axis spans 10% to 94.8% of the original notebook image.
      plot.style.setProperty("--x", 10 + (84.8 * v) / max + "%");
      label.textContent = "Iteration " + v.toLocaleString("en-US");
      note.textContent =
        v === 1
          ? "First route · 52.06 km"
          : v < 3292
            ? "The search is still running."
            : v === 3292
              ? "The route drops to 45.95 km."
              : "The best route held at 45.95 km.";
    }
    range.parentElement!.hidden = false;
    let manual = false;
    const stop = () => {
      manual = true;
      cancelAnimationFrame(frame);
    };
    range.addEventListener(
      "input",
      () => {
        stop();
        show(Number(range.value));
      },
      { signal },
    );
    range.addEventListener("pointerdown", stop, { signal });
    range.addEventListener("keydown", stop, { signal });
    signal.addEventListener("abort", stop);
    if (!reduced.matches) {
      show(1);
      onceVisible(plot, () => {
        const start = performance.now();
        function reveal(now: number) {
          if (manual) return;
          const t = reduced.matches
            ? 1
            : Math.min(1, Math.max(0, (now - start) / 2400));
          show(
            Math.round(
              t < 0.68
                ? 1 + (t / 0.68) * 3291
                : t < 0.82
                  ? 3292
                  : 3292 + ((t - 0.82) / 0.18) * (max - 3292),
            ),
          );
          if (t < 1) frame = requestAnimationFrame(reveal);
        }
        frame = requestAnimationFrame(reveal);
      });
    }
  }
  return () => abort.abort();
}
