import { createStage } from "./stage.js";
import { frameCount, weatherFlight } from "./flight.js";
const pi = Math.PI,
  Tau = pi * 2,
  { sin, cos } = Math,
  clamp = (t) => Math.max(0, Math.min(1, t)),
  mix = (x, y, t) => x + (y - x) * t,
  ease = (t) => clamp(t) ** 2 * (3 - 2 * clamp(t)),
  ramp = (t, a, b) => ease((t - a) / (b - a));
export function mount(root, localRenderer, flightSheet) {
  const $ = (s) => root.querySelector(s),
    reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const isCase = root.dataset.motion === "case",
    art = $("canvas#art") || $("canvas");
  let revealedAt;
  const stage = createStage(art, isCase, dispose, localRenderer, () => {
    // At rest the hero is already in its poster pose.
    revealedAt = scrollY === 0 ? -Infinity : performance.now();
    warm();
    request();
  }, flightSheet, request);
  const pages = [...(isCase ? [root] : root.querySelectorAll(".chapter"))].map(
    (el) => ({
      el,
      scene: el.dataset.scene,
      copy: el.querySelector(".copy"),
    }),
  );
  // Resolve pins by destination so the second shortcut can skip chapters.
  for (const pin of root.querySelectorAll(".pin")) {
    const page = pages.find((a) => "#" + a.el.id === pin.hash);
    if (page) page.poster = pin.querySelector("img");
  }
  function prepare(page) {
    if (page.animate) return;
    if (page.scene === "weather") {
      const selectedRain = () =>
        Number(
          page.el.querySelector('[data-rain][aria-pressed="true"]')?.dataset
            .rain ?? 1.2,
        );
      let rain = selectedRain(),
        open = Number(rain > 0),
        phase = 0;
      let change;
      on(page.el, "weatherchange", () => {
        change = {
          at: performance.now(),
          rain,
          open,
          phase,
          target: selectedRain(),
        };
        request();
      });
      page.animate = (u, now, progress) => {
        if (change) {
          const t = ramp(now - change.at, 0, 720);
          rain = mix(change.rain, change.target, t);
          open = mix(change.open, Number(change.target > 0), t);
          phase = change.phase + t;
          if (t < 1) request();
          else change = null;
        }
        // Keep the rainy hero poster intact when scrolling back from a dry forecast.
        const blend = ramp(progress, 0.12, 0.55);
        return [
          mix(1.2, rain, blend) * u,
          u + phase * blend,
          mix(1, open, blend) * u,
        ];
      };
    } else if (page.scene === "computer" && !isCase) {
      const controls = page.el.querySelector("[data-dashboard]");
      const readTarget = () => Number(controls.hasAttribute("data-revealed"));
      let level = readTarget(),
        cueStart,
        change;
      on(page.el, "dashboardcue", () => {
        cueStart = performance.now();
        request();
      });
      on(controls, "servicechange", () => {
        change = { at: performance.now(), from: level, to: readTarget() };
        request();
      });
      page.animate = (u, now) => {
        if (change) {
          const { at, from, to } = change;
          const t = clamp((now - at) / (to ? 740 : 320));
          level = mix(from, to, ramp(t, 0, 1));
          if (t < 1) request();
          else change = null;
        }
        let pulse = 0;
        if (cueStart !== undefined) {
          const t = clamp((now - cueStart) / 820);
          if (t < 1 && page.el.hasAttribute("data-invite")) {
            pulse = sin(pi * t) ** 2;
            request();
          } else cueStart = undefined;
        }
        return [u, level, pulse];
      };
    } else if (page.scene === "semester" && !isCase) {
      const controls = page.el.querySelector("[data-semester]");
      const grades = Array.from(
        controls.querySelectorAll("[data-grade]"),
        (_, i) => Number(i < Number(controls.dataset.count)),
      );
      let change;
      on(controls, "gradechange", () => {
        change = {
          at: performance.now(),
          count: Number(controls.dataset.count),
          from: grades.slice(),
        };
        request();
      });
      page.animate = (u, now) => {
        let stroke = 0,
          writing = -1;
        if (change) {
          const { count, from, at } = change;
          stroke = clamp((now - at) / (count ? 820 : 360));
          writing = count - 1;
          for (let i = 0; i < grades.length; i++) {
            const t =
              i === writing
                ? ramp(stroke, 0.39, 0.75)
                : ramp(stroke, 0, count ? 0.35 : 1);
            grades[i] = mix(from[i], Number(i < count), t);
          }
          if (stroke < 1) request();
          else change = null;
        }
        return [u, grades, writing, stroke];
      };
    } else if (page.scene === "town" && !isCase) {
      const controls = page.el.querySelector("[data-routes]");
      const counter = controls.querySelector("[data-counter]");
      const distances = [...controls.querySelectorAll("[data-km]")].map(
        (button) => Number(button.dataset.km),
      );
      let plan = Number(controls.dataset.plan);
      let progress = 1,
        opacity = 1,
        distance = distances[plan],
        change;
      function finish() {
        plan = Number(controls.dataset.plan);
        distance = distances[plan];
        progress = opacity = 1;
        counter.textContent = "";
        change = null;
      }
      on(controls, "routechange", () => {
        if (reduced.matches) return finish();
        change = {
          at: performance.now(),
          target: Number(controls.dataset.plan),
          opacity,
          distance,
        };
        counter.textContent = Math.round(distance) + " km";
        request();
      });
      // Leave scrolling in control, including jumps that skip the whole chapter.
      on(window, "scroll", () => {
        if (change) finish();
      });
      events.signal.addEventListener("abort", finish, { once: true });
      page.animate = (u, now) => {
        if (change) {
          const elapsed = now - change.at;
          if (elapsed >= 1900) finish();
          else {
            if (elapsed < 230)
              opacity = change.opacity * (1 - ramp(elapsed, 0, 230));
            else {
              plan = change.target;
              opacity = ramp(elapsed, 230, 420);
              progress = ramp(elapsed, 230, 1900);
              distance = mix(change.distance, distances[plan], progress);
              const value = Math.round(distance) + " km";
              if (counter.textContent !== value) counter.textContent = value;
            }
            request();
          }
        }
        return [u, plan, progress, opacity];
      };
    } else if (page.scene === "mail" && !isCase) {
      let arrived;
      page.animate = (u, now) => {
        if (u >= 0.8) arrived ??= now;
        const elapsed = arrived === undefined ? 0 : now - arrived;
        if (arrived !== undefined && elapsed < 1600) request();
        return [u, elapsed];
      };
    } else page.animate = (u) => [u];
  }
  // Build only the visible models on the first frame. Prepare later chapters
  // one at a time during idle periods, with a synchronous path for anchor jumps.
  let idle;
  function warm() {
    if (destroyed || idle !== undefined || !window.requestIdleCallback ||
        document.hidden || isCase || (!localRenderer && revealedAt === undefined))
      return;
    const next = pages.find((page) => !page.animate);
    if (!next) return;
    idle = requestIdleCallback((deadline) => {
      idle = undefined;
      if (destroyed || document.hidden) return;
      // A pending draw takes priority. Only mark the chapter prepared once
      // the renderer accepts it, otherwise the next idle callback retries it.
      if (!raf && deadline.timeRemaining() > 6 && !next.animate &&
          stage.prepare(next.scene, !mobile.matches && !localRenderer) !== false)
        prepare(next);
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
      a.copy?.classList.remove("in-view", "has-entered");
    }
    if (!isCase) {
      hero.removeAttribute("style");
      hero.inert = false;
      person.removeAttribute("style");
      document.body.style.removeProperty("background-color");
      document.querySelector(".mast")?.classList.remove("moving");
    }
    stage.dispose();
  }
  function caseFrame(now) {
    const a = pages[0],
      u = ramp(now - start, 0, 1350);
    stage.draw({ w: W, h: H, d: ratio, poses: [{
      kind: a.scene, size: Math.min(W, H) / 5.7, x: W / 2, y: H / 2,
      angle: a.scene === "town" ? 0.74 : 0.34,
      yaw: (a.scene === "town" ? 0.52 : -0.4) + (1 - u) * 0.85,
      roll: 0.03, args: [u],
    }] });
    if (u < 1) request();
  }
  const mobile = matchMedia("(max-width:600px),(max-aspect-ratio:4/5)");
  const sky = $("#sky"),
    g = sky?.getContext("2d"),
    hero = $("#intro"),
    person = $("#portrait"),
    mast = document.querySelector(".mast");
  const colors = ["#fff2dc", "#e5f0ec", "#ffe8cf", "#fff5e3"];
  let heroHeight,
    heroHidden = false;
  let W,
    H,
    U,
    raf = 0,
    mx = 0,
    my = 0,
    dx = 0,
    dy = 0;
  function request() {
    if (W && !destroyed && !raf && !document.hidden)
      raf = requestAnimationFrame(render);
  }
  function disk(x, y, r, col) {
    g.beginPath();
    g.arc(x, y, r, 0, Tau);
    g.fillStyle = col;
    g.fill();
  }
  let skyClear = false, lastSky;
  function sun(q, closing) {
    const clear = q >= 0.78 && !closing;
    if (skyClear && clear) return;
    // Damping the model and animating a forecast can request frames while
    // the sunset is stationary. Keep the existing canvas in those frames.
    if (lastSky && lastSky.q === q && lastSky.closing === closing &&
        lastSky.mx === mx && lastSky.my === my) return;
    lastSky = { q, closing, mx, my };
    skyClear = clear;
    const mob = mobile.matches,
      travel = closing ? 0 : ramp(q, 0, 0.96);
    const x = W * (closing ? (mob ? 0.5 : 0.724) : 0.5 + 0.24 * travel),
      y = closing ? H * ((mob ? 0.3 : 0.52) + 0.08 * (1 - closing)) : mix(
        H - Math.min(W * (mob ? 0.31 : 0.205), H * 0.264),
        H * 0.51,
        travel,
      );
    const r = closing ? Math.min(W * (mob ? 0.34 : 0.186), H * (mob ? 0.16 : 0.27)) : mix(
      Math.min(W * (mob ? 0.273 : 0.177), H * 0.25),
      Math.max(W, H) * 0.76,
      ramp(q, 0.06, 0.72),
    );
    g.setTransform(sky.width / W, 0, 0, sky.height / H, 0, 0);
    g.clearRect(0, 0, W, H);
    const fade = closing || 1 - ramp(q, 0.42, 0.78);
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
      if (closing) g.globalAlpha *= 0.72;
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
      // Submit the parallel stripes together, keeping their exact spacing.
      g.beginPath();
      const thickness = Math.max(0.6, r / 290);
      for (let i = -50; i < 51; i++)
        g.rect(-r, (r * i) / 50, 2 * r, thickness);
      g.fill();
      g.restore();
    }
  }
  let lastFrame = 0,
    visualScroll,
    ratio;
  function render(now, scroll = scrollY) {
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
    // Smooth discrete wheel notches on the artwork only. Native scrolling,
    // focus and controls always track the real viewport without a delay.
    if (still || visualScroll === undefined || Math.abs(scroll - visualScroll) > H * 0.7)
      visualScroll = scroll;
    const dt = Math.min(40, elapsed);
    visualScroll += (scroll - visualScroll) * (1 - Math.exp(-dt / 48));
    if (Math.abs(scroll - visualScroll) < 0.5) visualScroll = scroll;
    else request();
    const q = scroll / heroHeight,
      p = still ? Math.round(q) : q;
    const closing = ramp(1 + (scroll - pages.at(-1).top) / H, 0.38, 1);
    sun(p, closing);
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
      if (hero.inert !== (p > 0.29)) hero.inert = p > 0.29;
      heroHidden = p >= 0.78;
    }
    mast.classList.toggle("moving", !still && q > 0.08);
    // Match the exact preview camera while the WebGL layer fades in.
    const reveal = localRenderer
      ? 1
      : revealedAt === undefined
        ? 0
        : ramp(now - revealedAt, 120, 540);
    if (revealedAt !== undefined && reveal < 1) request();
    const poses = [];
    let color = colors[0];
    for (let [i, a] of pages.entries()) {
      const y = (scroll - a.top) / H;
      // A handoff spans one viewport. Keep the two halves in sync even
      // when scrolling backwards, jumping to an anchor or skipping frames.
      const next = pages[i + 1];
      const exit = next ? (scroll - next.top + H) / H : 0;
      const active = scroll >= a.start && (!next || scroll < next.start);
      if (active) a.copy.classList.add("has-entered");
      a.copy.classList.toggle("in-view", still || active);
      const side = i % 2 ? -1 : 1;
      const offset = clamp(-y) - clamp(exit);
      const drift =
        Math.min(32, H * 0.04) * (ramp(-y, 0.08, 0.62) - ramp(exit, 0.1, 0.58));
      const clearance = mob
        ? 0
          : -side * W * 0.055 * ramp(Math.abs(offset), 0.16, 0.46);
      a.copy.style.transform = still
        ? "none"
        : "translate(" + clearance + "px," + (drift - H * offset) + "px)";

      const v = still ? Math.round(y) : (visualScroll - a.top) / H;
      const leaving = next ? (visualScroll - next.top + H) / H : 0;
      const travel = visualScroll / heroHeight;
      const lead = a.poster;
      const opening = i === 0 && lead ? weatherFlight(travel) : null;
      const intro = lead ? 1 - ramp(travel, 0.045, i === 0 ? 0.99 : 0.55) : 0;
      const enter = 1 + v;
      // Grow the next project before the copy switches at 48%. Keep the
      // opening flight and the letter's slower reveal on their own timing.
      const project = i > 0 && a.scene !== "mail";
      const arrive = opening
        ? opening.arrive
        : project
          ? ramp(enter, 0.075, mob ? 0.71 : 0.69)
          : ramp(enter, mob ? 0.24 : 0.21, 0.92);
      const depart = next?.scene === "mail"
        ? ramp(leaving, 0.08, mob ? 0.69 : 0.72)
        : ramp(leaving, mob ? 0.1 : 0.16, mob ? 0.73 : 0.74);
      // Only one interval blends at a time. Match Three's linear-light mix
      // without loading the rendering library on the UI thread.
      if (i > 0 && enter > 0.08) {
        const nextColor = colors[i % colors.length];
        const amount = ramp(enter, 0.08, 0.88);
        color = amount === 1 ? nextColor :
          "color-mix(in srgb-linear, " + color + ", " + nextColor + " " + amount * 100 + "%)";
      }
      const visible = (arrive > 0 && depart < 1) || intro > 0;
      if (!visible) continue;
      prepare(a);
      let x = (mob ? 0.5 : 0.5 + side * 0.224) * W;
      let yy = H * (mob ? 0.286 : 0.514);
      let size = Math.min(W * (mob ? 0.154 : 0.099), H * (mob ? 0.082 : 0.112));
      // Stage the model's own animation after it has room to be read.
      let u = ramp(enter, 0.48, 0.98);
      let angle = 0.32,
        yaw = -0.45,
        roll = 0;
      const away = 1 - arrive;
      if (opening) {
        const flight = sin(pi * arrive);
        const liftOff = sin(pi * ramp(travel, 0, 0.48));
        x = mix(a.pinX, x, mob ? 1 - (1 - arrive) ** 2 : arrive);
        yy = mix(a.pinY, yy, arrive) + flight * H * (mob ? 0.08 : 0.05)
          - liftOff * H * (mob ? 0.035 : 0.05);
        size =
          mix(a.pinSize, size * 0.84, arrive) *
          (1 + flight * (mob ? 0.12 : 0.38) + liftOff * 0.09);
        yaw = opening.yaw;
        angle = opening.angle;
        roll = 0.018 * intro;
        u = still ? 1 : opening.rain;
      } else if (lead && intro > 0) {
        x = a.pinX + W * 0.22 * (1 - intro);
        yy = a.pinY - H * 0.18 * (1 - intro);
        size = a.pinSize * intro;
        yaw = -0.39 + 0.48 * (1 - intro);
        roll = 0.018 * intro;
        u = 1;
      } else {
        size *= arrive;
        if (project) {
          // Grow in the gap between text columns before moving sideways.
          // On narrow screens enter from the opposite edge of the upper stage.
          if (mob) {
            x += side * W * 0.46 * (1 - ramp(enter, 0.14, 0.77));
            yy += H * 0.065 * away;
            if (a.scene === "town") {
              // Keep the broad, tilted map above the outgoing dashboard
              // label until its short-screen text has finished fading.
              const compact = H <= 610;
              const settle = ramp(enter, 0.54, 0.84);
              size *= mix(compact ? 0.74 : 0.86, 1, settle);
              yy -= H * (compact ? 0.075 : 0.045) * (1 - settle);
            }
          } else {
            const cross = ramp(enter, 0.38, 0.78);
            x -= side * W * 0.265 * (1 - cross);
            yy += H * 0.32 * away;
            // Limit the width only while crossing between the two columns.
            const gap = a.scene === "town" ? 0.029 : 0.034;
            size = Math.min(size, W * mix(gap, 0.099, ramp(enter, 0.46, 0.82)));
          }
        } else {
          x += side * W * (mob ? 0.44 : -0.224) * away;
          yy += H * (mob ? 0.14 : 0.36) * away;
        }
        switch (a.scene) {
          case "semester":
            // The books slide into their stack, then lift out together.
            u = ramp(enter, 0.11, 0.91);
            yaw += 0.55 * away;
            roll = -0.12 * sin(pi * arrive) + 0.16 * depart;
            break;
          case "computer":
            // Turn the monitor face-on before the bars rise.
            if (mob && H <= 610) {
              size *= 0.73;
              yy -= H * 0.035;
            }
            yaw = -0.39 - 0.74 * away;
            angle += 0.16 * away;
            u = ramp(enter, 0.15, 0.95);
            yy += H * (mob ? -0.018 : 0.04) * sin(pi * arrive);
            break;
          case "town":
            // Lower the map into perspective, then follow the route.
            angle = 1.04 + 0.24 * away + 0.19 * depart;
            yaw = 0.36 - 0.59 * ramp(v, -0.34, 0.38);
            u = ramp(enter, 0.18, 1);
            break;
          case "mail":
            // Glide in seal-first, with a shallow arc to finish.
            size *= 1.06;
            yy += H * 0.014;
            angle = 0.1 + 0.17 * away;
            yaw = -0.19 - 0.25 * away;
            roll = 0.22 * sin(pi * arrive);
            yy -= H * 0.06 * sin(pi * arrive);
            break;
        }
      }
      // Keep the silhouette readable through the first half of the arc.
      // On phones the outgoing model clears the stage horizontally.
      yy -= H * ((mob ? 0.22 : 0.74) * depart + 0.055 * sin(pi * depart));
      x += side * W * (mob ? 0.58 : 0.32) * depart;
      yaw += side * depart * (mob ? 1.1 : 1.6);
      angle += depart * (mob ? 0.36 : 0.48);
      roll -= side * (0.37 * depart + 0.14 * sin(pi * arrive));
      size *= 1 - ramp(depart, 0.32, 1);
      const args = a.animate(u, now, p);
      let frameIndex = 0;
      if (opening && reveal < 1 && stage.flightStart !== undefined) {
        // A late decode should catch up over several frames instead of
        // snapping directly from the resting camera to a side view.
        const catchUp = ramp(now - stage.flightStart, 0, 140);
        frameIndex = Math.round(clamp(travel) * catchUp * (frameCount - 1));
        if (catchUp < 1) request();
      }
      angle += my * 0.19;
      yaw += mx * 0.38;
      if (lead && reveal < 1) {
        const preview = opening && weatherFlight(frameIndex / (frameCount - 1));
        angle = mix(preview?.angle ?? 0.32, angle, reveal);
        yaw = mix(preview?.yaw ?? -0.39, yaw, reveal);
        if (preview) {
          args[0] = mix(1.2 * preview.rain, args[0], reveal);
          args[1] = mix(preview.rain, args[1], reveal);
          args[2] = mix(preview.rain, args[2], reveal);
        }
      }
      poses.push({
        kind: a.scene, size: Math.max(size, 0.01), x, y: yy,
        angle, yaw, roll, args, frameIndex,
      });
    }
    document.body.style.backgroundColor = color;
    stage.draw({ w: W, h: H, d: ratio, poses }, scroll);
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
        // Match the static poster framing before the first scroll frame.
        if (a.poster) {
          const rect = a.poster.getBoundingClientRect();
          const weather = a.scene === "weather";
          a.pinSize = rect.width / (weather ? 6.47 : 5.7);
          a.pinX = rect.left + rect.width / 2;
          a.pinY =
            rect.top +
            scrollY +
            rect.height / 2 +
            (weather ? a.pinSize * 0.11 : 0);
        }
        a.top = a.el.offsetTop;
        a.start = a === pages[0] ? heroHeight * 0.66 : a.top - H * 0.52;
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
      lastSky = undefined;
    }
    request();
  }

  // Let the browser lay out the animated chapters before measuring them.
  // Render the first poster frame before paint so there is no empty frame.
  const sizing = new ResizeObserver(() => {
    const first = !W;
    const initialScroll = first && !isCase ? scrollY : 0;
    resize();
    if (first && W && !isCase && !document.hidden) {
      cancelAnimationFrame(raf);
      render(performance.now(), initialScroll);
    }
  });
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
      if (W && e.pointerType === "mouse") {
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
      on(a.el, "focusin", (e) => {
        if (
          e.target.matches(":focus-visible") &&
          !a.copy.classList.contains("in-view")
        )
          window.scrollTo({ top: a.el.offsetTop, behavior: "instant" });
      });
    }
  }
  // The poster layout reserves each chapter's scroll position. The user
  // may already have scrolled away from the URL fragment during startup.
  root.classList.add("animated");
  if (isCase) resize();
  if (localRenderer) warm();
  return dispose;
}
