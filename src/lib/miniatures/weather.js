import * as T from "three";
import { studio } from "./studio.js";

// A single orthographic shot. The bus, platform and clock stay put between issues.
export function createWeather(canvas) {
  const context = canvas.getContext("webgl2", {
    alpha: true,
    antialias: true,
    powerPreference: "low-power",
    preserveDrawingBuffer: true,
  });
  if (!context) return;
  const renderer = new T.WebGLRenderer({
    canvas,
    context,
    antialias: true,
    alpha: true,
  });
  const { scene, cam, parts, release } = studio();
  cam.position.z = 1600;
  cam.far = 3200;
  const stage = parts.group();
  stage.rotation.set(0.31, -0.39, 0.018);
  const update = buildWeather(parts, stage);
  function draw(rain, phase = 0, open = rain > 0 ? 1 : 0) {
    const w = canvas.clientWidth || 640,
      h = canvas.clientHeight || 640;
    const scale = Math.min(w / 6.47, h / 5.84);
    cam.left = -w / 2;
    cam.right = w / 2;
    cam.top = h / 2;
    cam.bottom = -h / 2;
    cam.updateProjectionMatrix();
    const ratio = Math.min(window.devicePixelRatio, 1.65);
    if (
      canvas.width !== Math.floor(w * ratio) ||
      canvas.height !== Math.floor(h * ratio)
    ) {
      renderer.setPixelRatio(ratio);
      renderer.setSize(w, h, false);
    }
    stage.scale.setScalar(scale);
    stage.position.y = -scale * 0.11;
    update(rain, phase, open);
    renderer.render(scene, cam);
  }
  return {
    draw,
    dispose() {
      release();
      renderer.dispose();
    },
  };
}

// Both the scrolling homepage and the forecast controls drive this model.
export function buildWeather(parts, stage) {
  const {
    group,
    box,
    drum,
    ball,
    line,
    shadow,
    label,
    cream,
    white,
    coral,
    red,
    lemon,
    black,
    blue,
    teal,
    mint,
    tan,
  } = parts;
  const pi = Math.PI;
  const oval = (p, x, y, z, w, h, d, c) => {
    const a = ball(p, 1, c, x, y, z);
    a.scale.set(w, h, d);
    return a;
  };
  const wheel = (p, x, y, z, r, c, h = 0.04) => {
    const a = drum(p, r, h, c, x, y, z);
    a.rotation.x = pi / 2;
    return a;
  };
  shadow(stage, 0, -1.73, 0, 7.1, 5.3, 0.5);
  box(stage, 5.2, 0.42, 3.35, tan, 0, -1.46, 0, 0.19);
  box(stage, 5.24, 0.22, 3.4, cream, 0, -1.29, 0, 0.11);
  box(stage, 5.18, 0.09, 1.45, black, 0, -1.188, 0.945, 0.042);
  for (let i = -3; i <= 3; i++)
    box(stage, 0.41, 0.018, 0.055, cream, i * 0.72, -1.14, 1.48, 0.008);
  box(stage, 5.15, 0.22, 1.98, white, 0, -1.1, -0.7, 0.075);
  for (let i = -6; i <= 6; i++)
    box(
      stage,
      0.377,
      0.14,
      0.09,
      i % 2 ? cream : lemon,
      i * 0.39,
      -1.07,
      0.29,
      0.022,
    );
  for (let i = -3; i <= 3; i++)
    box(stage, 0.012, 0.006, 1.83, tan, i * 0.68, -0.988, -0.7, 0);
  // Tree and low planting along the back edge.
  function shrub(x, z, r, c) {
    oval(stage, x, -0.96 + r * 0.43, z, r, r * 0.89, r * 0.86, c);
  }
  for (let i = 0; i < 16; i++)
    shrub(
      -2.21 + 0.292 * i,
      -1.28,
      0.27 + 0.08 * Math.cos(i * 4),
      [mint, teal, mint][i % 3],
    );
  const tree = group(stage, -1.87, -0.98, -0.67);
  shadow(tree, 0, 0.01, 0, 1.4, 1.3);
  drum(tree, 0.102, 1.45, tan, 0, 0.74, 0);
  for (const side of [-1, 1])
    line(
      tree,
      [
        [0, 0.78, 0],
        [side * 0.32, 1.14, 0],
        [side * 0.4, 1.53, 0],
      ],
      tan,
      0.065,
    );
  for (const [x, y, z, r, c] of [
    [-0.29, 1.63, 0.03, 0.52, teal],
    [0.3, 1.69, -0.03, 0.55, mint],
    [0.03, 2.16, -0.11, 0.58, mint],
    [0.09, 1.64, 0.28, 0.48, teal],
    [-0.23, 2.01, 0.26, 0.4, mint],
  ]) {
    oval(tree, x, y, z, r, r * 1.14, r, c);
  }
  for (let i = 0; i < 5; i++)
    ball(
      tree,
      0.07,
      lemon,
      Math.cos(i * 2.2) * 0.4,
      1.88 + 0.31 * Math.sin(i * 2.2),
      0.54,
    );
  shrub(-2.21, -0.15, 0.29, mint);
  shrub(-1.79, -0.22, 0.22, teal);
  // Halte shelter, wooden slats, timetable and a fixed 5 o'clock dial.
  const stop = group(stage, 0.18, -0.99, -0.69);
  shadow(stop, 0, 0.01, 0, 3.5, 1.5);
  box(stop, 2.46, 1.39, 0.105, mint, 0, 0.98, -0.48);
  for (const x of [-1.2, 1.2])
    for (const z of [-0.47, 0.43]) {
      box(stop, 0.093, 1.82, 0.093, teal, x, 0.91, z);
      box(stop, 0.17, 0.16, 0.17, blue, x, 0.08, z);
    }
  for (let i = 0; i < 4; i++)
    box(stop, 1.72, 0.115, 0.08, tan, 0, 0.59 + i * 0.14, -0.22, 0.025);
  box(stop, 1.89, 0.1, 0.5, tan, 0, 0.49, 0.01);
  for (const x of [-0.72, 0.72])
    box(stop, 0.11, 0.48, 0.32, teal, x, 0.24, 0.02);
  box(stop, 2.95, 0.19, 1.45, teal, 0, 1.81, 0, 0.08);
  for (let i = -8; i <= 8; i++)
    box(stop, 0.168, 0.09, 1.4, teal, i * 0.168, 1.919, 0, 0.038);
  box(stop, 2.15, 0.37, 0.12, cream, 0, 1.73, 0.748, 0.054);
  label(stop, "SURABAYA", 0, 1.74, 0.813, 1.69, 0.32);
  box(stop, 0.5, 0.58, 0.075, cream, 0.78, 1.12, -0.378);
  for (let i = 0; i < 4; i++)
    box(
      stop,
      0.36,
      0.027,
      0.021,
      i === 0 ? red : blue,
      0.78,
      1.29 - 0.1 * i,
      -0.332,
    );
  const clock = group(stop, -1.19, 1.62, 0.83);
  wheel(clock, 0, 0, 0, 0.385, black, 0.092);
  wheel(clock, 0, 0, 0.056, 0.332, white);
  for (let i = 0; i < 12; i++) {
    const t = (i * pi) / 6;
    box(
      clock,
      0.018,
      0.043,
      0.014,
      black,
      0.281 * Math.sin(t),
      0.281 * Math.cos(t),
      0.087,
      0.006,
    ).rotation.z = -t;
  }
  box(clock, 0.038, 0.23, 0.021, black, 0, 0.11, 0.105, 0.01);
  box(clock, 0.049, 0.18, 0.02, red, 0.043, -0.076, 0.115, 0.01).rotation.z =
    pi / 6;
  wheel(clock, 0, 0, 0.13, 0.041, coral);
  const gauge = group(stop, 0.91, 1.96, -0.14);
  drum(gauge, 0.168, 0.068, cream, 0, 0.04, 0);
  drum(gauge, 0.113, 0.51, white, 0, 0.31, 0);
  drum(gauge, 0.165, 0.069, blue, 0, 0.603, 0);
  for (let i = 0; i < 4; i++)
    box(gauge, 0.08, 0.017, 0.014, blue, 0.042, 0.17 + 0.095 * i, 0.109, 0.003);
  const water = drum(gauge, 0.119, 0.45, blue, 0, 0.27, 0);
  // Stop sign with a fixed, legible target, independent of issue time.
  const sign = group(stage, 2.095, -0.98, -0.78);
  drum(sign, 0.058, 2.31, teal, 0, 1.15, 0);
  drum(sign, 0.16, 0.2, blue, 0, 0.1, 0);
  box(sign, 0.83, 0.46, 0.12, red, 0, 2.17, 0, 0.095);
  label(sign, "17:00", 0, 2.18, 0.065, 0.71, 0.305, "#fff8e9");
  box(sign, 0.54, 0.42, 0.09, cream, 0, 1.72, 0);
  box(sign, 0.32, 0.16, 0.04, teal, 0, 1.73, 0.06);
  box(sign, 0.23, 0.06, 0.02, cream, 0, 1.757, 0.09);
  for (const x of [-0.1, 0.1]) wheel(sign, x, 1.64, 0.09, 0.035, black);
  // Two-tone city minibus, face turned towards the viewer.
  const bus = group(stage, -0.9, -1.125, 0.97);
  bus.rotation.y = -0.045;
  shadow(bus, 0, 0.012, 0, 3.2, 1.31, 0.78);
  box(bus, 2.53, 0.91, 0.99, coral, 0, 0.689, 0, 0.19);
  box(bus, 2.52, 0.735, 0.978, cream, 0.004, 1.02, 0, 0.17);
  box(bus, 2.49, 0.095, 0.975, lemon, 0, 0.722, 0, 0.047);
  box(bus, 2.23, 0.085, 0.76, white, -0.03, 1.375, 0, 0.042);
  for (let i = 0; i < 4; i++) {
    const x = -0.85 + i * 0.464;
    box(bus, 0.405, 0.389, 0.052, blue, x, 1.065, 0.481, 0.06);
    box(bus, 0.312, 0.025, 0.035, mint, x, 1.2, 0.5, 0.01);
  }
  box(bus, 0.41, 0.396, 0.05, blue, 0.994, 1.066, 0.46, 0.056);
  box(bus, 0.053, 0.39, 0.791, blue, 1.239, 1.043, 0, 0.053);
  box(bus, 0.044, 0.4, 0.042, cream, 1.265, 1.052, 0);
  box(bus, 0.08, 0.173, 0.45, black, 1.264, 0.542, 0);
  for (let i = -1; i <= 1; i++)
    box(bus, 0.022, 0.014, 0.37, cream, 1.31, 0.54 + i * 0.045, 0, 0.005);
  for (const z of [-0.337, 0.337])
    drum(bus, 0.095, 0.065, lemon, 1.26, 0.565, z).rotation.z = pi / 2;
  box(bus, 0.128, 0.112, 1.04, cream, 1.24, 0.337, 0);
  for (const x of [-0.78, 0.79])
    for (const side of [-1, 1]) {
      wheel(bus, x, 0.249, side * 0.473, 0.265, black, 0.157);
      wheel(bus, x, 0.249, side * 0.558, 0.146, cream, 0.04);
      wheel(bus, x, 0.249, side * 0.584, 0.071, tan, 0.023);
    }
  label(bus, "S  05", 0, 0.51, 0.505, 0.63, 0.256, "#fff8e9");
  // The umbrella rests on a curved hook beside the shelter.
  const rack = group(stage, 1.38, -0.99, 0.04);
  line(
    rack,
    [
      [-0.25, 1.18, 0],
      [-0.07, 1.18, 0.09],
      [0, 1.23, 0.14],
    ],
    black,
    0.034,
  );
  const umbrella = group(rack, 0.04, 0.01, 0.2);
  umbrella.rotation.z = -0.124;
  drum(umbrella, 0.027, 1.82, black, 0, 1.01, 0);
  line(
    umbrella,
    [
      [0, 0.21, 0],
      [0, 0.071, 0],
      [-0.116, 0.026, 0],
      [-0.193, 0.097, 0],
      [-0.192, 0.17, 0],
    ],
    tan,
    0.044,
  );
  const shade = group(umbrella, 0, 1.39, 0);
  for (let j = 0; j < 10; j++) {
    const panel = group(shade);
    panel.rotation.y = (j * pi) / 5;
    // Ribs curve outwards to a scalloped hem.
    const vertices = [],
      idx = [];
    for (let y = 0; y <= 10; y++)
      for (let x = 0; x <= 8; x++) {
        const t = x / 8,
          u = y / 10,
          theta = ((t - 0.5) * pi) / 5,
          rad = 0.874 * Math.sin(u * 1.42);
        vertices.push(
          rad * Math.sin(theta),
          0.5 * Math.cos(u * 1.42) + 0.109 * Math.sin(pi * t) * u ** 5,
          rad * Math.cos(theta),
        );
        if (y && x) {
          const n = 9 * y + x;
          idx.push(n - 10, n - 1, n, n - 10, n, n - 9);
        }
      }
    const geo = new T.BufferGeometry();
    geo.setAttribute("position", new T.Float32BufferAttribute(vertices, 3));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    panel.add(
      new T.Mesh(
        geo,
        new T.MeshStandardMaterial({
          side: T.DoubleSide,
          color: j % 2 ? red : coral,
          roughness: 0.6,
        }),
      ),
    );
  }
  ball(shade, 0.057, black, 0, 0.525, 0);
  const puddles = [
    [1.1, 0.86, 0.56, 0.32],
    [1.94, 1.14, 0.37, 0.17],
    [0.47, 1.32, 0.21, 0.088],
  ].map(([x, z, w, d]) => {
    const p = group(stage, x, -1.129, z);
    oval(p, 0, 0, 0, w, 0.016, d, blue);
    oval(p, 0.07, 0.015, 0.04, w * 0.6, 0.008, d * 0.2, mint);
    return p;
  });
  const sun = group(stage, -1.45, 1.85, -0.36);
  ball(sun, 0.395, lemon, 0, 0, 0);
  for (let i = 0; i < 10; i++) {
    const t = (i * pi) / 5;
    box(
      sun,
      0.058,
      0.153,
      0.06,
      lemon,
      0.56 * Math.sin(t),
      0.56 * Math.cos(t),
      0,
    ).rotation.z = -t;
  }
  const cloud = group(stage, 0.21, 1.98, -0.08);
  const fluff = new T.MeshStandardMaterial({ color: white });
  for (const [x, y, z, r] of [
    [-0.83, -0.1, 0.02, 0.342],
    [-0.45, 0.012, 0, 0.465],
    [0.05, 0.102, -0.02, 0.62],
    [0.58, 0.02, 0.02, 0.43],
    [0.94, -0.13, 0, 0.32],
    [0.15, -0.13, 0.2, 0.455],
    [-0.47, -0.151, 0.22, 0.32],
  ]) {
    oval(cloud, x, y, z, r, r * 0.83, r, fluff);
  }
  const drops = Array.from({ length: 44 }, (_, i) => {
    const a = box(
      stage,
      0.039,
      0.17 + 0.07 * (i % 3),
      0.04,
      blue,
      0,
      0,
      0,
      0.016,
    );
    a.rotation.z = -0.19;
    return a;
  });
  return (rain, phase, open) => {
    sun.visible = rain !== null;
    umbrella.visible = rain !== null;
    water.visible = rain !== null;
    const intensity = Math.min(1, Math.max(0, (rain ?? 0) / 1.2)),
      wet = rain > 0;
    cloud.scale.setScalar(0.49 + intensity * 0.57);
    cloud.position.x = 0.63 - intensity * 0.68;
    fluff.color.set(white).lerp(new T.Color(blue), intensity * 0.47);
    sun.scale.setScalar(1 - 0.46 * intensity);
    sun.position.x = -1.34 + 0.9 * intensity;
    shade.scale.set(0.14 + 0.86 * open, 1.8 - 0.8 * open, 0.14 + 0.86 * open);
    shade.position.y = 0.92 + 0.47 * open;
    umbrella.rotation.z = -0.095 - 0.14 * open;
    water.scale.y = 0.035 + intensity;
    water.position.y = 0.09 + 0.21 * intensity;
    puddles.forEach((a) =>
      a.scale.setScalar(wet ? 0.44 + 0.56 * intensity : 0.001),
    );
    drops.forEach((a, i) => {
      a.visible = wet && i < Math.round(12 + intensity * 32);
      const f = (i * 0.618 + phase * 2) % 1;
      a.position.set(
        -1.67 + (((i * 23) % 43) / 43) * 4.12 - f * 0.42,
        2.04 - f * 2.9,
        (i % 4) * 0.47 - 0.055,
      );
      if (a.position.y < 0.62 && a.position.x < 0.7) a.visible = false;
      if (a.position.y < 1.08 && a.position.x > 0.72 && a.position.x < 2.48)
        a.visible = false;
    });
  };
}

export function enhanceWeather(root, signal) {
  const world = root.querySelector(".world"),
    canvas = world.querySelector("canvas");
  const artwork = createWeather(canvas);
  if (!artwork) return;
  let frame = 0,
    current = Number(root.dataset.rain),
    open = current > 0 ? 1 : 0;
  const paint = () => {
    artwork.draw(current, 0, open);
    world.classList.add("ready");
  };
  function change() {
    cancelAnimationFrame(frame);
    const initial = current || 0,
      from = open,
      to = Number(root.dataset.rain),
      start = performance.now();
    const tick = (now) => {
      const u = Math.max(0, Math.min(1, (now - start) / 820)),
        k = u * u * (3 - 2 * u);
      current = initial + ((to || 0) - initial) * k;
      open = from + ((to > 0 ? 1 : 0) - from) * k;
      artwork.draw(current, u, open);
      if (u < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
  }
  paint();
  const observer = new ResizeObserver(paint);
  observer.observe(world);
  root.addEventListener("weatherchange", change, { signal });
  canvas.addEventListener(
    "webglcontextlost",
    () => {
      world.classList.remove("ready");
      cancelAnimationFrame(frame);
      observer.disconnect();
    },
    { signal },
  );
  signal.addEventListener(
    "abort",
    () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      world.classList.remove("ready");
      artwork.dispose();
    },
    { once: true },
  );
}
