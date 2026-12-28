import { studio } from "./studio.js";
import * as T from "three";
const pi = Math.PI,
  Tau = pi * 2,
  { sin, cos } = Math,
  clamp = (t) => Math.max(0, Math.min(1, t)),
  mix = (x, y, t) => x + (y - x) * t,
  ease = (t) => clamp(t) ** 2 * (3 - 2 * clamp(t)),
  ramp = (t, a, b) => ease((t - a) / (b - a));
export function mount(root) {
  const $ = (s) => root.querySelector(s),
    reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const isCase = root.dataset.motion === "case",
    art = $("canvas#art") || $("canvas");
  // Multisampling a full viewport is expensive even when only a small
  // miniature is visible. Keep it on the smaller case-study canvases.
  const antialias = isCase;
  const gl = art.getContext("webgl2", {
    alpha: true,
    antialias,
    powerPreference: "low-power",
  });
  if (!gl) return;
  const renderer = new T.WebGLRenderer({
    canvas: art,
    context: gl,
    antialias,
    alpha: true,
  });
  const { scene, cam, create, release } = studio();
  const pages = [...(isCase ? [root] : root.querySelectorAll(".chapter"))].map(
    (el) => ({
      mount: null,
      el,
      scene: el.dataset.scene,
      copy: el.querySelector(".copy"),
    }),
  );
  function prepare(page) {
    if (!page.mount) Object.assign(page, create(page.scene));
  }
  // Build only the visible models on the first frame. Prepare later chapters
  // one at a time during idle periods, with a synchronous path for anchor jumps.
  let idle;
  function warm() {
    if (destroyed || !window.requestIdleCallback || document.hidden || isCase)
      return;
    const next = pages.find((page) => !page.mount);
    if (!next) return;
    idle = requestIdleCallback((deadline) => {
      idle = undefined;
      if (destroyed || document.hidden) return;
      if (deadline.timeRemaining() > 6) {
        if (!next.mount) {
          prepare(next);
          next.mount.visible = false;
        }
      }
      warm();
    });
  }
  const events = new AbortController(),
    on = (target, type, fn) =>
      target.addEventListener(type, fn, {
        passive: true,
        signal: events.signal,
      });
  let destroyed = false,
    start = performance.now();
  function dispose() {
    if (destroyed) return;
    destroyed = true;
    cancelAnimationFrame(raf);
    if (idle !== undefined) cancelIdleCallback(idle);
    events.abort();
    root.classList.remove("animated");
    for (const a of pages) {
      a.copy?.removeAttribute("style");
      a.copy?.classList.remove("in-view");
      const button = a.el.querySelector(".actions button");
      if (button) button.hidden = true;
    }
    if (!isCase) {
      hero.removeAttribute("style");
      hero.inert = false;
      person.removeAttribute("style");
      document.body.style.removeProperty("background-color");
      document.querySelector(".mast")?.classList.remove("moving");
    }
    release();
    renderer.dispose();
  }
  function caseFrame(now) {
    const a = pages[0],
      u = ramp(now - start, 0, 1350);
    prepare(a);
    a.mount.visible = true;
    a.mount.scale.setScalar(Math.min(W, H) / 5.7);
    a.mount.rotation.set(
      a.scene === "town" ? 0.74 : 0.34,
      (a.scene === "town" ? 0.52 : -0.4) + (1 - u) * 0.85,
      0.03,
    );
    a.animate(u);
    renderer.render(scene, cam);
    if (u < 1) request();
  }
  const mobile = matchMedia("(max-width:600px),(max-aspect-ratio:4/5)");
  const sky = $("#sky"),
    g = sky?.getContext("2d"),
    hero = $("#intro"),
    person = $("#portrait"),
    mast = document.querySelector(".mast");
  const colors = ["#fff2dc", "#e5f0ec", "#ffe8cf", "#fff5e3"].map(
    (hex) => new T.Color(hex),
  );
  const color = new T.Color();
  let heroHeight,
    heroHidden = false;
  let W,
    H,
    U,
    raf = 0,
    mx = 0,
    my = 0,
    dx = 0,
    dy = 0,
    playing = null;
  function request() {
    if (!destroyed && !raf && !document.hidden)
      raf = requestAnimationFrame(render);
  }
  function replay(a) {
    if (reduced.matches) return;
    playing = { a, at: performance.now(), scroll: scrollY };
    request();
  }
  function disk(x, y, r, col) {
    g.beginPath();
    g.arc(x, y, r, 0, Tau);
    g.fillStyle = col;
    g.fill();
  }
  let skyClear = false;
  function sun(q) {
    if (skyClear && q >= 0.78) return;
    skyClear = q >= 0.78;
    const mob = mobile.matches,
      travel = ramp(q, 0, 0.96);
    const x = W * (0.5 + 0.24 * travel),
      y = mix(
        H - Math.min(W * (mob ? 0.31 : 0.205), H * 0.264),
        H * 0.51,
        travel,
      );
    const r = mix(
      Math.min(W * (mob ? 0.273 : 0.177), H * 0.25),
      Math.max(W, H) * 0.76,
      ramp(q, 0.06, 0.72),
    );
    g.setTransform(sky.width / W, 0, 0, sky.height / H, 0, 0);
    g.clearRect(0, 0, W, H);
    let fade = 1 - ramp(q, 0.42, 0.78);
    if (fade > 0.001) {
      g.save();
      g.globalAlpha = fade;
      const bg = g.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, "#fff9ee");
      bg.addColorStop(0.55, "#fff0d6");
      bg.addColorStop(1, "#ffd19b");
      g.fillStyle = bg;
      g.fillRect(0, 0, W, H);
      g.save();
      g.translate(W * 0.5, y - r);
      g.strokeStyle = "#c63e21";
      g.lineWidth = Math.max(2, U * 0.005);
      g.lineCap = "round";
      g.globalAlpha = 1 - ramp(q, 0, 0.2);
      for (let i = 0; i < 3; i++) {
        g.beginPath();
        g.moveTo(-r * (0.28 + i * 0.11), r * (0.08 + i * 0.045));
        g.lineTo(-r * (0.32 + i * 0.17), -r * (0.06 - i * 0.08));
        g.stroke();
      }
      g.restore();
      g.translate(x + mx * U * 0.09, y + my * U * 0.06);
      g.rotate(-0.23 + travel * 0.9);
      for (let j = 0; j < 2; j++) {
        g.beginPath();
        g.ellipse(
          0,
          0,
          r * (1.52 + j * 0.17),
          r * (0.56 + 0.19 * j),
          0,
          0,
          Tau,
        );
        g.strokeStyle = "#cb572880";
        g.lineWidth = 1;
        g.stroke();
        let v = travel * 3.9 + mx * 0.23 + (j ? 3.48 : -0.29);
        disk(
          cos(v) * r * (1.52 + j * 0.17),
          sin(v) * r * (0.56 + 0.19 * j),
          r * 0.035,
          "#d34224",
        );
      }
      const f = g.createLinearGradient(0, -r, 0, r);
      f.addColorStop(0, "#ffae62");
      f.addColorStop(0.74, "#fc713a");
      f.addColorStop(1, "#ed4024");
      disk(0, 0, r, f);
      g.clip();
      g.fillStyle = "#fff6d642";
      for (let i = -50; i < 51; i++)
        g.fillRect(-r, (r * i) / 50, 2 * r, Math.max(0.6, r / 290));
      g.restore();
    }
  }
  let lastFrame = 0,
    ratio;
  function render(now) {
    raf = 0;
    if (destroyed) return;
    if (isCase) return caseFrame(now);
    const elapsed = now - lastFrame;
    lastFrame = now;
    const mob = mobile.matches,
      still = reduced.matches;
    if (still) {
      mx = my = 0;
    } else {
      // Time-based damping keeps pointer response consistent across displays.
      const follow = 1 - Math.exp(-Math.min(elapsed, 48) / 120);
      mx += (dx - mx) * follow;
      my += (dy - my) * follow;
      if (Math.abs(mx - dx) + Math.abs(my - dy) > 0.003) request();
    }
    const scroll = scrollY;
    const q = scroll / heroHeight,
      p = still ? Math.round(q) : q;
    sun(p);
    if (p < 0.78 || !heroHidden) {
      const drop = ramp(p, 0, 0.63);
      person.style.transform =
        "translate3d(" +
        mx * U * 0.08 +
        "px," +
        drop * H * 0.58 +
        "px,0) scale(" +
        (1 + drop * 0.6) +
        ")";
      person.style.opacity = 1 - ramp(p, 0.12, 0.58);
      hero.style.opacity = still ? 1 : 1 - ramp(p, 0.025, 0.27);
      hero.style.pointerEvents = "none";
      hero.inert = p > 0.29;
      heroHidden = p >= 0.78;
    }
    mast.classList.toggle("moving", !still && q > 0.08);
    color.copy(colors[0]);
    for (let [i, a] of pages.entries()) {
      let y = (scroll - a.top) / H;
      if (i > 0) color.lerp(colors[i % colors.length], ramp(y, -0.83, -0.09));
      // CSS finishes the fade even if scrolling stops right at the handoff.
      const next = pages[i + 1];
      const exit = next ? (scroll - next.top + H) / H : 0;
      const active = scroll >= a.start && (!next || scroll < next.start);
      a.copy.classList.toggle("in-view", still || active);
      const offset = Math.max(
        -1,
        Math.min(1, Math.min(y, 0) + Math.max(exit, 0)),
      );
      a.copy.style.transform = still
        ? "none"
        : "translateY(" + H * 0.88 * offset + "px)";
      let v = still ? (y < -0.52 ? -1 : y > 0.7 ? 1 : 0) : y;
      // On wide screens the new object enters the previous text column.
      const enterAt = mob ? -0.83 : -0.68;
      const lead = i === 0 || i === 1,
        arrive = i === 0 ? ramp(p, 0.02, 0.88) : ramp(v, enterAt, -0.12),
        depart = i === pages.length - 1 ? 0 : ramp(exit, 0.12, 0.63);
      const intro = lead ? 1 - ramp(p, 0.045, i === 0 ? 0.99 : 0.55) : 0;
      const visible = (v >= enterAt && exit <= 0.63) || intro > 0;
      if (!visible) {
        if (a.mount) a.mount.visible = false;
        continue;
      }
      prepare(a);
      a.mount.visible = true;
      const side = i % 2 ? -1 : 1;
      let x = (mob ? 0.5 : 0.5 + side * 0.224) * W;
      let yy = H * (mob ? 0.286 : 0.514);
      let size = Math.min(W * (mob ? 0.154 : 0.099), H * (mob ? 0.082 : 0.112));
      let u = still ? 1 : ramp(v, -0.55, 0);
      let angle = a.scene === "town" ? 0.73 : a.scene === "mail" ? 0.1 : 0.32;
      if (a.scene === "workspace") {
        angle = 0.46;
        size *= 0.93;
      }
      let yaw =
        a.scene === "computer"
          ? -0.39
          : a.scene === "town"
            ? 0.51
            : a.scene === "mail"
              ? -0.19
              : -0.45;
      if (i === 0) {
        let flight = sin(pi * arrive);
        x = mix(W * (mob ? 0.19 : 0.185), x, arrive);
        yy =
          mix(H * (mob ? 0.447 : 0.55), yy, arrive) +
          flight * H * (mob ? 0.09 : 0.06);
        size =
          mix(Math.min(W * (mob ? 0.059 : 0.048), H * 0.059), size, arrive) *
          (1 + flight * 0.55);
        yaw += sin(arrive * Tau) * 0.64;
        angle += flight * 0.4;
        u = still ? 1 : 1 - ramp(p, 0.015, 0.48) + ramp(p, 0.48, 1);
      } else {
        let away = 1 - arrive;
        x += side * away * (0.57 - 0.55 * sin(pi * away)) * W;
        if (!mob) yy += away * H * 0.22;
        size *= arrive + 0.36 * sin(pi * away);
        if (i === 1 && intro > 0) {
          x = W * (mob ? 0.81 : 0.813) + W * 0.36 * (1 - intro);
          yy = H * (mob ? 0.47 : 0.6) - H * 0.38 * (1 - intro);
          size = Math.min(W * (mob ? 0.055 : 0.043), H * 0.052) * intro;
          u = 1;
          yaw += 2.5 * (1 - intro);
        } else {
          yaw -= away * 1.62 * side;
          angle += away * 0.65;
        }
      }
      if (playing && playing.a === a) {
        if (
          Math.abs(scroll - playing.scroll) > 15 ||
          still ||
          now - playing.at > 2100
        )
          playing = null;
        else {
          let t = clamp((now - playing.at) / 2100);
          // Replay the full route even if scrolling paused partway through it.
          if (t < 0.21) u *= 1 - ramp(t, 0, 0.21);
          else u = mix(ramp(t, 0.21, 0.82), u, ramp(t, 0.88, 1));
          request();
        }
      }
      if (a.scene === "town") yaw -= 0.93 * ramp(v, -0.25, 0.55);
      if (a.scene === "machine") angle += 0.28 * sin(u * pi);
      const smoothExit = depart;
      yy -= smoothExit * 0.74 * H;
      x += side * smoothExit * 0.32 * W;
      size *= 1 - ramp(smoothExit, 0.46, 1);
      a.mount.scale.setScalar(Math.max(size, 0.01));
      a.mount.position.set(x - W / 2, H / 2 - yy, 0);
      a.mount.rotation.order = "XYZ";
      a.mount.rotation.set(
        angle + my * 0.19 + depart * 0.48,
        yaw + mx * 0.38 + depart * 1.6,
        -side * (0.1 * intro + depart * 0.37),
      );
      a.animate(u);
    }
    document.body.style.backgroundColor = "#" + color.getHexString();
    renderer.render(scene, cam);
  }
  function resize() {
    const width = art.clientWidth,
      height = art.clientHeight;
    if (!width || !height) return;
    // Use one stable backing size throughout a scroll, even on high-DPI displays.
    const d = Math.min(
      1.65,
      devicePixelRatio,
      Math.sqrt(1500000 / (width * height)),
    );
    const changed = W !== width || H !== height || d !== ratio;
    W = width;
    H = height;
    // Sections have fixed viewport-based heights while animated. Batch all
    // geometry reads before changing canvas sizes or writing per-frame styles.
    if (!isCase) {
      heroHeight = hero.offsetHeight;
      for (const a of pages) {
        a.top = a.el.offsetTop;
        a.start = a === pages[0] ? heroHeight * 0.66 : a.top - H * 0.6;
      }
    }
    U = Math.min(W, H);
    if (!changed) {
      request();
      return;
    }
    ratio = d;
    lastFrame = 0;
    if (sky) {
      sky.width = W * Math.min(1.25, d);
      sky.height = H * Math.min(1.25, d);
      skyClear = false;
    }
    renderer.setDrawingBufferSize(W, H, ratio);
    cam.left = -W / 2;
    cam.right = W / 2;
    cam.top = H / 2;
    cam.bottom = -H / 2;
    cam.near = 0.1;
    cam.far = 12 * W;
    cam.position.z = W * 5;
    cam.updateProjectionMatrix();
    request();
  }

  const sizing = new ResizeObserver(resize);
  sizing.observe(art);
  if (!isCase) sizing.observe(root);
  events.signal.addEventListener("abort", () => sizing.disconnect());
  on(window, "resize", resize);
  on(document, "visibilitychange", () => {
    if (document.hidden) {
      cancelAnimationFrame(raf);
      raf = 0;
    } else {
      request();
      if (idle === undefined) warm();
    }
  });
  on(art, "webglcontextlost", dispose);
  if (!isCase) {
    on(window, "scroll", request);
    on(window, "pointermove", (e) => {
      if (e.pointerType === "mouse") {
        dx = e.clientX / W - 0.5;
        dy = e.clientY / H - 0.5;
        request();
      }
    });
    on(document.documentElement, "pointerleave", () => {
      dx = dy = 0;
      request();
    });
    for (const a of pages) {
      const button = a.el.querySelector("button");
      if (button) {
        button.hidden = false;
        on(button, "click", () => replay(a));
      }
      on(a.el, "focusin", (e) => {
        if (
          e.target.matches(":focus-visible") &&
          !a.copy.classList.contains("in-view")
        )
          window.scrollTo({ top: a.el.offsetTop, behavior: "instant" });
      });
    }
  }
  // The static layout is shorter. Preserve deep links when switching to the scroll scene.
  const target =
    !isCase && pages.find(({ el }) => "#" + el.id === location.hash);
  root.classList.add("animated");
  if (target)
    window.scrollTo({ top: target.el.offsetTop, behavior: "instant" });
  resize();
  warm();
  return dispose;
}
