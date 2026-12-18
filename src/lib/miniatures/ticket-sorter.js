import { WebGLRenderer } from "three";
import { studio } from "./studio.js";

// One ticket travels from the feeder, through the reader, and into a tray.
// Each unit of the timeline is one complete trip along the belt.
export function createSorter(canvas) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setSize(1440, 768, false);
  const { scene, cam, parts, release } = studio();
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
  const machine = group();
  machine.rotation.set(0.42, -0.23, 0);
  Object.assign(cam, { left: -5.4, right: 5.4, top: 2.6, bottom: -3.16 });
  cam.updateProjectionMatrix();
  const floor = -1.55;
  const colors = [blue, teal, coral];
  const { PI, sin } = Math;
  shadow(machine, 0, floor, 0, 13, 5);

  // Ribbed rubber belt and brass rollers.
  for (const x of [-3.9, -1.1, 1.65]) {
    for (const z of [-0.68, 0.68]) {
      box(machine, 0.24, 1, 0.24, teal, x, -1, z);
      box(machine, 0.42, 0.16, 0.42, black, x, floor + 0.08, z);
    }
  }
  box(machine, 6.9, 0.54, 1.94, black, -1.1, -0.36, 0, 0.25);
  box(machine, 6.82, 0.42, 0.09, tan, -1.1, -0.36, 0.98, 0.04);
  const rollers = Array.from({ length: 12 }, (_, i) => {
    const wheel = group(machine, -4.2 + i * 0.56, -0.36, 1.05);
    drum(wheel, 0.19, 0.08, cream, 0, 0, 0).rotation.x = PI / 2;
    box(wheel, 0.2, 0.055, 0.02, black, 0, 0, 0.05);
    return wheel;
  });
  const treads = Array.from({ length: 15 }, () =>
    box(machine, 0.37, 0.055, 1.8, blue, 0, -0.07, 0),
  );

  function ticket(parent, color) {
    const slip = group(parent);
    box(slip, 1.26, 0.055, 0.91, white);
    box(slip, 0.27, 0.02, 0.91, color, -0.48, 0.03);
    for (let i = 0; i < 4; i++)
      box(
        slip,
        i === 3 ? 0.32 : 0.61,
        0.012,
        0.064,
        tan,
        0.1,
        0.031,
        i * 0.16 - 0.25,
      );
    for (let i = 0; i < 6; i++)
      box(slip, 0.08, 0.012, 0.065, black, 0.51, 0.031, i * 0.13 - 0.32);
    return slip;
  }

  // A ticket printer with a stack of fanfold paper.
  const feeder = group(machine, -3.72);
  shadow(feeder, 0, floor, 0, 3.8, 3);
  box(feeder, 1.85, 1.31, 1.93, teal, 0, 0.58, 0, 0.15);
  box(feeder, 1.96, 0.24, 2, mint, 0, 1.14, 0, 0.1);
  box(feeder, 1.55, 0.09, 1.33, black, 0, 1.27, 0);
  box(feeder, 0.14, 0.52, 1.51, black, 0.9, 0.2, 0);
  for (let i = 0; i < 4; i++) {
    const paper = ticket(feeder, colors[i % 3]);
    paper.position.y = 1.36 + 0.083 * i;
    paper.rotation.y = sin(i * 3.4) * 0.32;
  }
  for (let i = 0; i < 5; i++)
    box(feeder, 0.07, 0.37, 0.05, black, -0.6 + i * 0.14, 0.52, 0.97);
  for (const [x, c] of [
    [0.31, lemon],
    [0.59, white],
  ])
    ball(feeder, 0.097, c, x, 0.54, 0.97);

  // Arch, indicator lights and the portfolio's pixel glasses.
  const arch = group(machine, 0.02);
  for (const z of [-0.95, 0.95]) {
    box(arch, 1.15, 1.75, 0.28, red, 0, 0.67, z, 0.12);
    box(arch, 1.25, 0.28, 0.32, coral, 0, 0, z, 0.09);
  }
  box(arch, 1.56, 0.86, 2.36, coral, 0, 1.43, 0, 0.19);
  box(arch, 1.18, 0.54, 0.09, cream, 0, 1.45, 1.18);
  for (const x of [-0.226, 0.226]) {
    box(arch, 0.39, 0.35, 0.04, red, x, 1.45, 1.24);
    box(arch, 0.19, 0.15, 0.04, white, x, 1.45, 1.27);
  }
  box(arch, 0.19, 0.08, 0.04, red, 0, 1.5, 1.24);
  drum(arch, 0.32, 0.1, black, 0, 1.9, 0);
  const beacon = ball(arch, 0.25, lemon, 0, 1.98, 0);
  line(
    arch,
    [
      [-0.66, 1.4, -0.78],
      [-1.17, 1.47, -0.99],
      [-1.35, 0.14, -1],
      [-1.6, -0.26, -0.85],
    ],
    tan,
    0.075,
  );
  const scanner = box(arch, 0.07, 0.79, 1.48, lemon, 0, 0.6, 0);
  const trays = [false, true].map((review) => {
    const tray = group(machine, 3.6, floor, review ? 1.12 : -1.12);
    const color = review ? lemon : teal;
    shadow(tray, 0, 0, 0, 3.9, 2.9);
    box(tray, 2.26, 0.26, 1.92, color, 0, 0.16, 0, 0.12);
    for (const x of [-1.04, 1.04])
      box(tray, 0.19, 0.91, 1.94, color, x, 0.52, 0, 0.09);
    for (const z of [-0.89, 0.89])
      box(tray, 2.22, 0.91, 0.19, color, 0, 0.52, z, 0.09);
    const sign = group(tray, 0, review ? 0.52 : 1.6, review ? 1 : -0.9);
    if (!review) box(sign, 0.1, 0.8, 0.1, tan, 0, -0.38, -0.09);
    box(sign, 1.68, 0.52, 0.07, cream);
    label(sign, review ? "Review" : "Ready", 0, 0, 0.05, 1.62, 0.45);
    box(tray, 1.86, 0.39, 1.58, tan, 0, 0.48, 0);
    return tray;
  });
  const slips = colors.map((color) => ticket(machine, color));
  function draw(time, hold) {
    const progress = time % 1;
    for (const wheel of rollers) wheel.rotation.z = -time * PI * 4;
    treads.forEach(
      (t, i) => (t.position.x = -4.42 + ((i + time * 15) % 15) * 0.44),
    );
    scanner.visible = progress > 0.33 && progress < 0.62;
    scanner.position.x = sin((progress - 0.5) * PI * 5) * 0.45;
    beacon.scale.setScalar(scanner.visible ? 0.33 : 0.24);
    slips.forEach((slip, i) => {
      const t = Math.max(0, Math.min(1, time - i));
      const tray = trays[hold && i === 2 ? 1 : 0];
      const fly = Math.max(0, (t - 0.74) / 0.26);
      const x = t < 0.74 ? -3.5 + t * 7.5 : 2.05 + 1.55 * fly;
      const y = 0.045 + 0.28 * sin(PI * fly) - (0.84 - i * 0.077) * fly * fly;
      slip.visible = t > 0;
      slip.position.set(x, y, tray.position.z * fly);
      slip.rotation.set(0, (i - 1) * 0.16 * fly, -0.36 * sin(fly * PI));
    });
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
