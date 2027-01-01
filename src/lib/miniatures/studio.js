import { plans, stops } from "./routes.js";
import { courses as semesterCourses } from "./semester.js";
import { signature } from "./signature.js";
import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
const pi = Math.PI,
  { sin, cos } = Math,
  clamp = (t) => Math.max(0, Math.min(1, t)),
  mix = (x, y, t) => x + (y - x) * t,
  ease = (t) => clamp(t) ** 2 * (3 - 2 * clamp(t)),
  ramp = (t, a, b) => ease((t - a) / (b - a));
export function studio() {
  const scene = new T.Scene(),
    cam = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 200);
  cam.position.z = 80;
  const cream = 0xffeed2,
    white = 0xfff8e9,
    coral = 0xf15422,
    red = 0xc32e16,
    lemon = 0xffbd32,
    black = 0x302829,
    blue = 0x497d90,
    teal = 0x298579,
    mint = 0xa1c997,
    tan = 0xc28d57;
  scene.add(new T.HemisphereLight(0xfffcf3, 0xffddbc, 1.64));
  function light(x, y, z, intensity, hue) {
    let l = new T.DirectionalLight(hue, intensity);
    l.position.set(x, y, z);
    scene.add(l);
  }
  light(-4, 8, 5, 2.12, 0xfff8ea);
  light(4, 2, -5, 1.95, 0xffe6c6);
  let materials = new Map(),
    geos = new Map();
  function mat(c) {
    if (c.isMaterial) return c;
    if (!materials.has(c))
      materials.set(
        c,
        new T.MeshStandardMaterial({
          color: c,
          roughness: 0.52,
          metalness: 0.06,
        }),
      );
    return materials.get(c);
  }
  function group(p = scene, x = 0, y = 0, z = 0) {
    let a = new T.Group();
    a.position.set(x, y, z);
    p.add(a);
    return a;
  }
  function mesh(p, geo, c, x, y, z) {
    const a = new T.Mesh(geo, mat(c));
    a.position.set(x, y, z);
    p.add(a);
    return a;
  }
  // Tiny bevels need fewer faces than the large rounded silhouettes.
  function box(p, w, h, d, c, x = 0, y = 0, z = 0, r = 0.045) {
    let key = [w, h, d, r].join();
    if (!geos.has(key))
      geos.set(
        key,
        r
          ? new RoundedBoxGeometry(w, h, d, r <= 0.06 ? 1 : 2, r)
          : new T.BoxGeometry(w, h, d),
      );
    return mesh(p, geos.get(key), c, x, y, z);
  }
  const sphere = new T.SphereGeometry(1, 18, 12);
  function ball(p, r, c, x, y, z) {
    let a = mesh(p, sphere, c, x, y, z);
    a.scale.setScalar(r);
    return a;
  }
  function drum(p, r, h, c, x, y, z) {
    return mesh(p, new T.CylinderGeometry(r, r, h, r < 0.2 ? 18 : 32), c, x, y, z);
  }
  function line(p, points, c, r) {
    const path = new T.CatmullRomCurve3(points.map((a) => new T.Vector3(...a)));
    const segments = Math.min(84, points.length * 10);
    const a = mesh(p, new T.TubeGeometry(path, segments, r, 6, false), c, 0, 0, 0);
    a.path = path;
    return a;
  }
  const shade = document.createElement("canvas");
  shade.width = shade.height = 128;
  const ctx = shade.getContext("2d"),
    f = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  f.addColorStop(0, "#582608aa");
  f.addColorStop(0.48, "#58260850");
  f.addColorStop(1, "#58260800");
  ctx.fillStyle = f;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new T.CanvasTexture(shade);
  function shadow(p, x, y, z, w, h, opacity = 0.42) {
    let a = mesh(
      p,
      new T.PlaneGeometry(w, h),
      new T.MeshBasicMaterial({
        map: tex,
        transparent: true,
        opacity,
        depthWrite: false,
      }),
      x,
      y,
      z,
    );
    a.rotation.x = -pi / 2;
    return a;
  }
  function label(
    p,
    text,
    x,
    y,
    z,
    w,
    h,
    color = "#332824",
    bg = "transparent",
  ) {
    let can = document.createElement("canvas");
    can.width = 512;
    can.height = 128;
    let b = can.getContext("2d");
    b.fillStyle = bg;
    b.fillRect(0, 0, 512, 128);
    b.fillStyle = color;
    b.textAlign = "center";
    b.font = "bold 88px Arial";
    b.fillText(text, 256, 96, 496);
    let t = new T.CanvasTexture(can);
    t.colorSpace = T.SRGBColorSpace;
    return mesh(
      p,
      new T.PlaneGeometry(w, h),
      new T.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false }),
      x,
      y,
      z,
    );
  }
  function computer(p, compare = false) {
    const head = group(p, 0, 0.42, 0);
    box(head, 3.56, 2.62, 1.76, cream, 0, 0, 0, 0.27);
    box(head, 3.25, 2.04, 0.24, tan, 0, 0.12, 0.79, 0.16);
    box(head, 3.17, 1.99, 0.24, black, 0, 0.14, 0.85, 0.14);
    box(head, 2.92, 1.75, 0.18, 0x213f43, 0, 0.14, 0.925, 0.1);
    for (let i = 0; i < 6; i++)
      box(head, 0.048, 0.18, 0.05, black, -1.33 + i * 0.1, -1.04, 0.882);
    for (let j = 0; j < 3; j++)
      ball(head, 0.072, [teal, lemon, coral][j], 0.95 + j * 0.18, -1.04, 0.874);
    label(head, "RIDHO", 0, -1.04, 0.904, 0.48, 0.14);
    box(p, 3.12, 0.32, 1.51, tan, 0, -0.99, 0, 0.13);
    box(p, 3.27, 0.22, 1.72, cream, 0, -1.15, 0, 0.09);
    const kb = group(p, 0, -1.14, 1.46);
    box(kb, 3.09, 0.19, 1.03, cream, 0, 0, 0, 0.07);
    for (let j = 0; j < 4; j++)
      for (let i = 0; i < 12; i++) {
        if (j == 3 && i > 2 && i < 9) continue;
        box(
          kb,
          0.214,
          0.105,
          0.168,
          (j === 0 && i === 0) || (i === 11 && j === 2)
            ? coral
            : j === 0 || i === 0
              ? tan
              : white,
          (i - 5.5) * 0.242,
          0.13,
          (j - 1.5) * 0.22,
          0.03,
        );
      }
    box(kb, 1.41, 0.1, 0.16, white, 0, 0.13, 0.33);
    const metrics = compare ? group(head, -1.28, 0, 1.03) : null;
    if (metrics) {
      box(metrics, 2.56, 0.24, 0.04, 0x77d6c0, 1.28, 0.36);
      box(metrics, 2.56 * 0.82, 0.24, 0.04, lemon, 1.28 * 0.82, -0.23);
      box(metrics, 0.045, 0.48, 0.04, white, 2.56 * 0.95, -0.23);
    }
    const bars = [],
      dots = [];
    for (let i = 0; i < 10; i++) {
      let a = box(
        head,
        0.176,
        1,
        0.032,
        [coral, lemon, 0x77d6c0][i % 3],
        -1.18 + 0.26 * i,
        0,
        1.024,
        0.014,
      );
      bars.push(a);
    }
    for (let i = 0; i < 3; i++)
      dots.push(
        ball(
          head,
          0.04,
          [coral, lemon, mint][i],
          -1.26 + i * 0.13,
          0.83,
          1.027,
        ),
      );
    box(head, 2.58, 0.015, 0.02, 0xceead8, 0, 0.682, 1.022, 0);
    line(
      p,
      [
        [1.35, -1.14, 0],
        [2.28, -1.14, -0.5],
        [2.42, -1.15, 0.33],
        [2, -1.14, 0.98],
      ],
      black,
      0.043,
    );
    const mouse = group(p, 2, -1.12, 1.36);
    box(mouse, 0.58, 0.37, 0.8, coral, 0, 0.05, 0, 0.17);
    box(mouse, 0.045, 0.1, 0.22, black, 0, 0.21, -0.13);
    shadow(p, 0, -1.31, 0.55, 6, 4);
    return (u, reveal = 0, pulse = 0) => {
      if (metrics) {
        dots[1].scale.setScalar(0.04 + 0.048 * pulse);
        metrics.scale.x = ramp(reveal, 0.2, 1) * ramp(u, 0.35, 0.95);
        metrics.visible = metrics.scale.x > 0;
      }
      head.position.y = 0.42 + (1 - ramp(u, 0, 0.56)) * 1.48;
      head.rotation.y = (1 - ramp(u, 0, 0.58)) * 0.9;
      kb.position.z = 1.46 + 1.35 * (1 - ramp(u, 0.08, 0.74));
      kb.rotation.x = 0.12 + 0.42 * (1 - u);
      bars.forEach((a, i) => {
        const v = ramp(u, 0.22 + i * 0.042, 0.6 + i * 0.042),
          h =
            0.04 +
            v * [0.25, 0.44, 0.64, 0.48, 0.68, 0.82, 0.67, 0.95, 0.87, 1.13][i];
        a.scale.y = h * (1 - ramp(reveal, 0, 0.2));
        a.visible = a.scale.y > 0;
        a.position.y = -0.54 + a.scale.y / 2;
      });
    };
  }
  function town(p, compare = false) {
    box(p, 4.35, 0.37, 3.9, 0xc88042, 0, -0.58, 0, 0.16);
    box(p, 4.4, 0.24, 3.94, 0xc0d89e, 0, -0.38, 0, 0.12);
    shadow(p, 0, -0.83, 0, 6.7, 5.9);
    const houses = [],
      trees = [];
    const buildings = compare
      ? stops.map(([x, z], i) => [
          x,
          z * 2.1,
          z > 0 ? 0.32 : 0.64,
          [blue, coral, lemon, teal, coral, red][i],
        ])
      : [
          [-1.35, -1.2, 0.68, coral],
          [-0.25, -1.18, 1.4, blue],
          [0.89, -1.18, 0.86, lemon],
          [1.43, 0.16, 1.12, red],
          [-1.36, 0.39, 0.57, teal],
          [0.06, 0.5, 0.83, coral],
          [0.93, 1.27, 0.54, blue],
        ];
    for (const [x, z, h, c] of buildings) {
      let a = group(p, x, -0.25, z);
      houses.push(a);
      shadow(p, x + 0.12, -0.249, z + 0.03, 1.35, 1);
      box(a, 0.64, h, 0.57, white, 0, h / 2, 0, 0.022);
      let roof = mesh(a, new T.ConeGeometry(0.544, 0.42, 4), c, 0, h + 0.19, 0);
      roof.rotation.y = pi / 4;
      roof.scale.z = 0.91;
      box(a, 0.15, 0.29, 0.03, c, 0, 0.145, 0.29);
      for (let row = 0.38; row < h - 0.02; row += 0.27)
        for (let i of [-0.17, 0.17]) {
          box(a, 0.11, 0.14, 0.035, blue, i, row, 0.289, 0.01);
          box(a, 0.035, 0.14, 0.11, blue, 0.32, row, i, 0.01);
        }
    }
    for (let [x, z] of compare
      ? [
          [-1.85, -0.05],
          [1.85, 0.21],
          [-0.68, -1.54],
          [0.68, 1.49],
          [-0.68, 1.56],
          [0.68, -1.56],
        ]
      : [
          [-1.8, 1.3],
          [-1.58, 1.55],
          [1.7, -1.38],
          [1.81, 1.18],
          [-0.8, -1.56],
          [0.64, 0.22],
          [-0.65, 1.48],
          [-1.9, -0.95],
        ]) {
      let a = group(p, x, -0.25, z);
      trees.push(a);
      drum(a, 0.048, 0.4, tan, 0, 0.2, 0);
      ball(
        a,
        0.197,
        trees.length % 2 ? 0x399474 : 0x6fa548,
        0,
        0.49,
        0,
      ).scale.y = 0.32;
    }
    const pts = [
      [-1.92, -0.19, 1.06],
      [-0.92, -0.19, 1.06],
      [-0.72, -0.19, 0.7],
      [-0.72, -0.19, -0.36],
      [-0.26, -0.19, -0.53],
      [0.73, -0.19, -0.54],
      [0.81, -0.19, 0.4],
      [1.16, -0.19, 0.74],
      [1.96, -0.19, 0.69],
    ];
    const routes = compare
      ? plans.map(({ order, color }) => {
          // Add short tangents at each stop so the road bends without overshooting.
          const points = order.map(
            (i) => new T.Vector3(stops[i][0], -0.19, stops[i][1]),
          );
          const path = [];
          points.forEach((point, i) => {
            if (i)
              path.push(
                point
                  .clone()
                  .lerp(points[i - 1], 0.085)
                  .toArray(),
              );
            path.push(point.toArray());
            if (i + 1 < points.length)
              path.push(
                point
                  .clone()
                  .lerp(points[i + 1], 0.085)
                  .toArray(),
              );
          });
          return road(path, color);
        })
      : [road(pts, coral)];
    function road(path, color) {
      const base = line(p, path, white, 0.115);
      const trace = line(
        p,
        path.map(([x, y, z]) => [x, y + 0.095, z]),
        color,
        compare ? 0.063 : 0.044,
      );
      // Shared studio materials must stay opaque on the buildings.
      if (compare)
        for (const part of [base, trace]) {
          part.material = part.material.clone();
          part.material.transparent = true;
        }
      return { base, trace };
    }
    if (compare)
      for (const [x, z] of stops) {
        drum(p, 0.15, 0.04, white, x, -0.045, z);
        drum(p, 0.095, 0.05, black, x, -0.03, z);
      }
    let car = group(p);
    box(car, 0.34, 0.18, 0.22, red, 0, 0.1, 0);
    box(car, 0.19, 0.12, 0.2, white, 0, 0.23, 0);
    for (let x of [-0.095, 0.095])
      for (let z of [-0.11, 0.11]) ball(car, 0.06, black, x, 0.06, z);
    const marker = group(p, compare ? 1.36 : 1.93, 0, compare ? -0.7 : 0.69);
    ball(marker, 0.24, coral, 0, 0.54, 0);
    mesh(
      marker,
      new T.ConeGeometry(0.18, 0.36, 18),
      coral,
      0,
      0.33,
      0,
    ).rotation.z = pi;
    ball(marker, 0.09, white, 0.04, 0.55, 0.207);
    return (u, plan = 0, progress = 1, opacity = 1) => {
      houses.forEach(
        (a, i) =>
          (a.scale.y = 0.02 + 0.98 * ramp(u, i * 0.036, 0.38 + i * 0.036)),
      );
      trees.forEach((a, i) =>
        a.scale.setScalar(
          0.01 + 0.99 * ramp(u, i * 0.04 + 0.12, i * 0.04 + 0.52),
        ),
      );
      const k = ramp(u, 0.12, 1) * progress;
      routes.forEach(({ base, trace }, i) => {
        trace.visible = base.visible = i === plan;
        if (compare) trace.material.opacity = base.material.opacity = opacity;
      });
      const route = routes[plan].trace;
      const segments = route.geometry.parameters.tubularSegments;
      const ring = route.geometry.index.count / segments;
      route.geometry.setDrawRange(0, Math.floor(k * segments) * ring);
      car.scale.setScalar(opacity);
      car.position.copy(route.path.getPointAt(k));
      let d = route.path.getTangentAt(k);
      car.rotation.y = -Math.atan2(d.z, d.x);
      marker.scale.setScalar(opacity * (0.01 + 0.99 * ramp(k, 0.8, 1)));
    };
  }
  function machine(p) {
    box(p, 3.85, 0.36, 2.72, 0xd5a276, 0, -1.14, 0, 0.18);
    box(p, 3.8, 1.72, 2.3, cream, 0, -0.24, -0.2, 0.29);
    box(p, 3.49, 0.51, 2.1, coral, 0, 0.54, -0.23, 0.18);
    box(p, 3.15, 0.21, 1.92, red, 0, 0.84, -0.21, 0.095);
    let top = group(p, 0, 0.8, -0.56);
    top.rotation.x = -0.28;
    box(top, 2.5, 1.32, 0.09, tan, 0, 0.6, -0.13);
    const sheet = group(top);
    box(sheet, 2.27, 1.61, 0.03, white, 0, 0.85, 0);
    for (let i = 0; i < 5; i++)
      box(
        sheet,
        i === 0 ? 0.71 : 1.73,
        0.058,
        0.022,
        i === 0 ? coral : tan,
        i === 0 ? -0.5 : 0,
        1.36 - i * 0.19,
        0.024,
        0,
      );
    box(p, 3.23, 0.44, 0.2, black, 0, -0.34, 0.916, 0.09);
    box(p, 3.28, 0.18, 1.4, tan, 0, -0.68, 1.24, 0.055);
    for (let j = 0; j < 3; j++)
      ball(p, 0.086, [teal, lemon, coral][j], 0.88 + 0.2 * j, 0.08, 0.94);
    label(p, "OK", -1.13, 0.076, 0.966, 0.48, 0.16);
    const page = group(p, 0, -0.38, 1);
    page.rotation.x = 0.14;
    box(page, 2.68, 0.04, 1.9, white, 0, 0, 0.9, 0.02);
    for (let j = 0; j < 4; j++)
      box(page, 1.15, 0.026, 0.065, tan, -0.47, 0.03, 0.45 + 0.23 * j, 0);
    const seal = group(page, 0.72, 0.035, 1.08);
    drum(seal, 0.34, 0.04, teal, 0, 0, 0);
    line(
      seal,
      [
        [-0.16, 0.03, 0],
        [-0.05, 0.03, 0.1],
        [0.15, 0.03, -0.115],
      ],
      white,
      0.033,
    );
    shadow(p, 0, -1.36, 0.4, 6, 5);
    return (u) => {
      sheet.scale.y = 1 - 0.85 * ramp(u, 0.1, 0.66);
      page.scale.z = 0.02 + 0.98 * ramp(u, 0.28, 0.86);
      let t = ramp(u, 0.75, 0.96);
      seal.scale.setScalar(0.001 + t + 0.18 * sin(t * pi));
      p.position.y = 0.04 * sin(u * 7);
    };
  }
  function workspace(p) {
    const desk = group(p);
    // The top of the desk is the local origin for everything placed on it.
    box(desk, 4.38, 0.22, 2.48, tan, 0, -0.11, 0, 0.11);
    box(desk, 4.32, 0.075, 2.42, cream, 0, -0.035, 0, 0.037);
    for (const side of [-1, 1]) {
      for (const depth of [-1, 1]) {
        const x = side * 1.78,
          z = depth * 0.93;
        box(desk, 0.2, 1.32, 0.2, tan, x, -0.84, z, 0.06);
        box(desk, 0.21, 0.17, 0.21, teal, x, -1.44, z, 0.05);
      }
      box(desk, 1.64, 0.34, 1.98, teal, side * 0.84, -0.39, 0, 0.06);
      box(desk, 0.47, 0.075, 0.11, lemon, side * 0.84, -0.39, 1.01);
    }
    const laptop = group(desk, 0, 0, -0.08);
    box(laptop, 2.05, 0.12, 1.42, blue, 0, 0.06, 0, 0.06);
    box(laptop, 0.62, 0.014, 0.33, mint, 0, 0.127, 0.45);
    for (let row = 0; row < 3; row++)
      for (let col = 0; col < 9; col++)
        box(
          laptop,
          0.165,
          0.038,
          0.14,
          black,
          (col - 4) * 0.194,
          0.14,
          row * 0.19 - 0.4,
          0.017,
        );
    const lid = group(laptop, 0, 0.18, -0.64);
    box(lid, 2.05, 1.36, 0.12, blue, 0, 0.68, 0, 0.06);
    box(lid, 1.9, 1.19, 0.06, black, 0, 0.7, 0.067, 0.03);
    box(lid, 1.78, 1.06, 0.03, 0x213f43, 0, 0.7, 0.1, 0.015);
    for (let i = 0; i < 3; i++) {
      ball(lid, 0.038, [coral, lemon, mint][i], -0.76 + i * 0.13, 1.1, 0.13);
      drum(
        lid,
        0.22,
        0.15,
        i === 2 ? mint : teal,
        -0.55,
        0.36 + i * 0.19,
        0.15,
      );
    }
    const bars = [0.28, 0.48, 0.35, 0.65, 0.54].map((h, i) => {
      const bar = group(lid, -0.1 + i * 0.21, 0.28, 0.15);
      box(bar, 0.14, h, 0.06, i === 3 ? lemon : coral, 0, h / 2, 0, 0.03);
      return bar;
    });
    const books = group(desk, -1.54, 0, 0.26);
    books.rotation.y = -0.18;
    for (const [i, color] of [coral, teal].entries()) {
      const book = group(books, 0, i * 0.19, 0);
      book.rotation.y = i * 0.18;
      box(book, 0.92, 0.19, 1.18, color, 0, 0.095, 0);
      box(book, 0.84, 0.105, 1.16, white, 0.025, 0.095, 0.02);
    }
    const glasses = group(books, 0, 0.57, 0.24);
    pixelFrames(glasses);
    for (const side of [-1, 1])
      box(glasses, 0.055, 0.05, 0.53, red, side * 0.33, 0.11, -0.25);
    glasses.scale.setScalar(1.28);
    glasses.rotation.x = -0.3;
    const mug = group(desk, 1.54, 0, 0.33);
    drum(mug, 0.31, 0.64, coral, 0, 0.33, 0);
    drum(mug, 0.29, 0.025, cream, 0, 0.65, 0);
    drum(mug, 0.256, 0.02, black, 0, 0.66, 0);
    line(
      mug,
      [
        [0.24, 0.53, 0],
        [0.52, 0.49, 0],
        [0.52, 0.24, 0],
        [0.24, 0.17, 0],
      ],
      coral,
      0.058,
    );
    shadow(p, 0, -1.65, 0, 6.6, 4.7);
    return (u) => {
      desk.position.y = -0.12 - 0.42 * (1 - ramp(u, 0, 0.34));
      books.position.y = 1.4 * (1 - ramp(u, 0.05, 0.41));
      mug.position.y = 1.25 * (1 - ramp(u, 0.18, 0.51));
      glasses.position.y = 0.57 + 1.37 * (1 - ramp(u, 0.35, 0.72));
      lid.rotation.x = mix(pi / 2, -0.22, ramp(u, 0.21, 0.66));
      bars.forEach((bar, i) => {
        bar.scale.y = ramp(u, 0.56 + i * 0.04, 0.73 + i * 0.04);
      });
    };
  }
  function mail(p) {
    const a = group(p);
    function paper(parent, points, color, z) {
      const shape = new T.Shape(points.map(([x, y]) => new T.Vector2(x, y)));
      const sheet = new T.ExtrudeGeometry(shape, {
        depth: 0.04, bevelThickness: 0.018, bevelSize: 0.025, bevelSegments: 3,
      });
      return mesh(parent, sheet, color, 0, 0, z);
    }
    box(a, 4, 2.26, 0.15, 0xeab17a, 0, 0, -0.13, 0.07);
    const hinge = group(a, 0, 1.1, 0.18);
    paper(hinge, [[-1.94, 0], [0, -1.03], [1.94, 0]], cream, 0);
    const note = group(a);
    box(note, 3.62, 1.94, 0.08, 0xfffdf5, 0, 0, 0, 0.04);
    // Draw into a small texture so the ink stays smooth even when the full
    // viewport renderer runs without multisampling.
    const canvas = document.createElement("canvas");
    canvas.width = 480;
    canvas.height = 176;
    const pen = canvas.getContext("2d");
    pen.scale(2, 2);
    pen.lineWidth = 4;
    pen.lineCap = pen.lineJoin = "round";
    pen.strokeStyle = "#ba341a";
    const ink = new T.CanvasTexture(canvas);
    ink.colorSpace = T.SRGBColorSpace;
    ink.generateMipmaps = false;
    ink.minFilter = T.LinearFilter;
    mesh(note, new T.PlaneGeometry(2.88, 1.056),
      new T.MeshBasicMaterial({ map: ink, transparent: true, depthWrite: false }),
      0, 0.382, 0.05);
    let length = 0;
    const strokes = signature.map((d) => {
      const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
      path.setAttribute("d", d);
      const distance = path.getTotalLength();
      length += distance;
      return { path: new Path2D(d), start: length - distance, distance };
    });
    let previous = 0;
    paper(a, [[-1.97, 1.08], [0, 0.04], [1.97, 1.08], [1.97,-1.08], [-1.97,-1.08]], 0xffe3b8, 0.09);
    for (const dir of [-1, 1]) {
      line(a, [[1.94 * dir, -1.06, 0.15], [0.52 * dir, 0.3, 0.15]], tan, 0.014);
    }
    const stamp = drum(a, 0.49, 0.14, cream, 0, -0.36, 0.24);
    stamp.rotation.x = pi / 2;
    // Raised pixel frames and pupils share the proportions of the header mark.
    const specs = group(a, 0, -0.36, 0.34);
    pixelFrames(specs);
    const shade = shadow(p, 0, -1.6, 0, 5, 3);
    return (u, elapsed = 0) => {
      const open = ramp(elapsed, 280, 730);
      const lift = ramp(elapsed, 640, 1190);
      a.rotation.z = mix(-0.4, 0.085, u);
      a.position.y = 0.24 * sin(u * pi) - 0.53 * open;
      shade.position.y = a.position.y - 1.38;
      hinge.rotation.x = -open * (pi + 0.22);
      hinge.position.z = mix(0.18, -0.13, ramp(open, 0.32, 0.75));
      note.position.y = 1.08 * lift;
      const written = length * ramp(elapsed, 1000, 1600);
      if (written === previous) return;
      previous = written;
      pen.clearRect(0, 0, 240, 88);
      for (const { path, start, distance } of strokes) {
        if (written <= start) break;
        pen.setLineDash(written >= start + distance ? [] : [written - start, distance]);
        pen.stroke(path);
      }
      ink.needsUpdate = true;
    };
  }
  function pixelFrames(specs) {
    const ink = 0xc63e21;
    for (const x of [-0.205, 0.205]) {
      box(specs, 0.29, 0.07, 0.04, ink, x, 0.12, 0, 0);
      box(specs, 0.18, 0.085, 0.04, ink, x, -0.11, 0, 0);
      for (const side of [-1, 1])
        box(specs, 0.07, 0.18, 0.04, ink, x + side * 0.11, 0, 0, 0);
      box(specs, 0.06, 0.07, 0.04, ink, x + 0.025, 0.01, 0, 0);
    }
    box(specs, 0.13, 0.06, 0.04, ink, 0, 0.06, 0, 0);
  }
  function semester(p) {
    // Three course books stay on the desk as the matching results arrive.
    const board = group(p, -0.12, 0.75, -0.2);
    board.rotation.x = -0.22;
    box(board, 2.42, 2.42, 0.18, tan, 0, 0, 0, 0.09);
    box(board, 2.23, 2.22, 0.06, white, 0, 0, 0.11);
    box(board, 0.92, 0.28, 0.13, teal, 0, 1.12, 0.18);
    box(board, 0.62, 0.06, 0.06, mint, 0, 1.14, 0.25);
    label(board, "SEMESTER", 0, 0.69, 0.15, 1.41, 0.31);
    const courses = [teal, coral, blue].map((color, i) => {
      const book = group(p, 0, -1.43 + i * 0.4, 0);
      const w = 3.72 - i * 0.2;
      box(book, w - 0.13, 0.24, 2.13, cream, 0, 0, 0);
      for (const y of [-0.16, 0.16]) box(book, w, 0.08, 2.23, color, 0, y, 0);
      box(book, 0.24, 0.4, 2.23, color, 0.12 - w / 2, 0, 0, 0.1);
      box(
        book,
        0.26,
        0.05,
        0.38,
        i === 1 ? teal : lemon,
        0.7 - i * 0.36,
        0,
        1.13,
      );
      const y = 0.26 - i * 0.48;
      box(board, 0.23, 0.23, 0.05, color, -0.85, y, 0.16);
      box(board, 1.01, 0.08, 0.05, tan, -0.08, y, 0.16);
      box(board, 0.39, 0.39, 0.04, cream, 0.78, y, 0.15);
      const grade = group(board, 0.78, y, 0.21);
      box(grade, 0.39, 0.39, 0.09, color);
      label(grade, semesterCourses[i].grade, 0, 0, 0.05, 1.46, 0.39, "#fff8e9");
      return { book, grade };
    });

    const pencil = group(p, 1.28, 0.71, 0.38);
    drum(pencil, 0.105, 1.87, lemon, 0, 0, 0);
    drum(pencil, 0.11, 0.17, blue, 0, 0.96, 0);
    drum(pencil, 0.102, 0.15, coral, 0, 1.12, 0);
    mesh(
      pencil,
      new T.ConeGeometry(0.105, 0.31, 16),
      tan,
      0,
      -1.09,
      0,
    ).rotation.z = pi;
    mesh(
      pencil,
      new T.ConeGeometry(0.035, 0.1, 16),
      black,
      0,
      -1.2,
      0,
    ).rotation.z = pi;
    shadow(p, 0, -1.65, 0, 6, 5);
    return (u, results, writing = -1, stroke = 0) => {
      const setup = ramp(u, 0, 0.4);
      board.scale.setScalar(setup);
      board.position.y = -0.43 + setup * 1.18;
      // Position the graphite tip at the active row on the tilted clipboard.
      const reach = setup * (ramp(stroke, 0, 0.32) - ramp(stroke, 0.61, 1));
      const mark = ramp(stroke, 0.32, 0.61);
      const row = 0.26 - writing * 0.48;
      const tilt = mix(-0.28 - 0.3 * (1 - setup), -0.62, reach);
      pencil.rotation.z = tilt;
      pencil.position.set(
        mix(1.28, 0.56 + mark * 0.2 - 1.25 * sin(tilt), reach),
        mix(0.71, 0.8 + row * cos(0.22) + 1.25 * cos(tilt) + 0.055 * sin(mark * 3 * pi), reach),
        mix(0.38, 0.12 - row * sin(0.22), reach),
      );
      pencil.scale.setScalar(setup);
      courses.forEach(({ book, grade }, i) => {
        const slide = 1 - ramp(u, i * 0.07, 0.28 + i * 0.07);
        const nudge = i === writing ? reach * 0.21 : 0;
        book.position.x = (i === 1 ? 1 : -1) * (0.08 + slide * 1.6 + nudge);
        book.rotation.y = [0.04, -0.12, 0.1][i] + slide * 0.35;
        const reveal = ramp(u, 0.39 + i * 0.16, 0.57 + i * 0.16);
        const t = reveal * (results ? results[i] : 1);
        grade.position.z = 0.21 + (1 - t) * (results ? 0.08 : 0.52);
        grade.scale.setScalar(t + 0.28 * sin(pi * t));
      });
    };
  }
  function software(p) {
    const layers = [];
    for (let i = 0; i < 3; i++) {
      let a = group(p);
      layers.push(a);
      box(a, 3.65, 0.25, 2.65, [blue, coral, cream][i], 0, 0, 0, 0.12);
      if (i === 2) {
        box(a, 3.18, 0.06, 2.2, black, 0, 0.14, 0);
        for (let j = 0; j < 3; j++) {
          ball(a, 0.07, [coral, lemon, mint][j], -1.32 + j * 0.23, 0.2, -0.86);
          box(
            a,
            0.65,
            0.12,
            0.85,
            [teal, lemon, coral][j],
            -0.99 + j,
            0.19,
            0.18,
          );
          box(a, 0.64, 0.08, 0.09, white, -0.99 + j, 0.18, 0.83);
        }
      } else
        for (let j = 0; j < 7; j++)
          drum(a, 0.1, 0.45, tan, -1.45 + j * 0.48, 0.24, 0.99);
    }
    shadow(p, 0, -1.32, 0, 6, 5);
    return (u) =>
      layers.forEach((a, i) => {
        let t = ramp(u, i * 0.16, 0.64 + i * 0.16);
        a.position.y = (i - 1) * 0.93 + (1 - t) * 1.25;
        a.rotation.y = (1 - t) * 1.8;
      });
  }
  function classifier(p) {
    box(p, 4, 0.26, 2.68, cream, 0, -1.06, 0, 0.1);
    let balls = [];
    for (let j = 0; j < 3; j++) {
      const x = (j - 1) * 1.22;
      box(p, 1.1, 0.52, 2, [teal, coral, lemon][j], x, -0.68, 0, 0.15);
      for (let i = 0; i < 6; i++) {
        let b = ball(p, 0.241, [mint, red, lemon][j], x, 0, 0);
        balls.push({ b, x, j, i });
      }
    }
    shadow(p, 0, -1.24, 0, 6, 5);
    return (u) => {
      for (const { b, x, j, i } of balls) {
        let t = ramp(u, 0.05 * (i + j), 0.63 + 0.05 * (i + j));
        b.position.set(
          mix(sin(i + j * 6) * 1.62, x + ((i % 2) - 0.5) * 0.51, t),
          mix(1.2 + 0.64 * cos(i * 3 + j), -0.22, t) + 0.7 * sin(pi * t),
          mix(cos(i + j * 6), 0.53 * (Math.floor(i / 2) - 1), t),
        );
      }
    };
  }
  function pipeline(p) {
    const paths = [];
    for (let j = 0; j < 3; j++) {
      let x = (j - 1) * 1.5;
      for (let i = 0; i < 3; i++)
        drum(p, 0.57, 0.43, [blue, teal, coral][j], x, i * 0.46 - 0.72, 0);
      drum(p, 0.52, 0.05, cream, x, 0.44, 0);
      if (j < 2) {
        let pipe = line(
          p,
          [
            [x, 0.47, 0],
            [x, 1.1, 0],
            [x + 0.75, 1.43, 0],
            [x + 1.5, 1.1, 0],
            [x + 1.5, 0.47, 0],
          ],
          tan,
          0.067,
        );
        paths.push({ pipe, packet: ball(p, 0.19, lemon, x, 0.5, 0) });
      }
    }
    shadow(p, 0, -1, 0, 6, 3);
    return (u) =>
      paths.forEach(({ pipe, packet }, i) =>
        packet.position.copy(
          pipe.path.getPointAt(ramp(u, i * 0.42, 0.58 + i * 0.42)),
        ),
      );
  }
  const catalog = {
    computer,
    town,
    machine,
    semester,
    software,
    classifier,
    pipeline,
    workspace,
    mail,
  };
  function create(kind, compare = false) {
    const mount = group(),
      body = group(mount);
    return { mount, animate: catalog[kind](body, compare) };
  }
  function release() {
    const resources = new Set([
      ...materials.values(),
      ...geos.values(),
      sphere,
      tex,
    ]);
    scene.traverse((obj) => {
      if (obj.isMesh) {
        resources.add(obj.geometry);
        resources.add(obj.material);
        if (obj.material.map) resources.add(obj.material.map);
      }
    });
    for (const resource of resources) resource.dispose();
    scene.clear();
  }
  return {
    scene, cam, create, release,
    parts: { group, box, drum, ball, line, shadow, label, cream, white, coral, red, lemon, black, blue, teal, mint, tan },
  };
}
