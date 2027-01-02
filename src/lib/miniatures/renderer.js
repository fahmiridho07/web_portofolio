import { WebGLRenderer } from "three";
import { studio } from "./studio.js";
import { buildWeather } from "./weather.js";

// The worker and the compatibility path draw the same models and poses.
export function createRenderer(canvas, isCase, lengths) {
  const context = canvas.getContext("webgl2", {
    alpha: true,
    antialias: isCase,
    powerPreference: "low-power",
  });
  if (!context) throw new Error("WebGL2 unavailable");
  const renderer = new WebGLRenderer({
    canvas,
    context,
    alpha: true,
    antialias: isCase,
  });
  const { scene, cam, create, release, parts } = studio(lengths);
  const models = new Map();
  let width, height, ratio;

  function prepare(kind) {
    if (!models.has(kind)) {
      let model;
      if (kind === "weather") {
        const mount = parts.group();
        model = { mount, animate: buildWeather(parts, mount) };
      } else {
        model = create(
          kind,
          !isCase && (kind === "town" || kind === "computer"),
        );
      }
      // Hidden groups still incur matrix updates when attached to the scene.
      scene.remove(model.mount);
      models.set(kind, model);
    }
    return models.get(kind);
  }

  const active = new Set();
  function warm(kind, upload = false) {
    if (models.has(kind)) return;
    const { mount } = prepare(kind);
    if (!upload) return;
    // Use the display shader variants. Three uses different color conversion
    // for render targets. A one-pixel scissor bounds the temporary draw.
    for (const group of active) group.visible = false;
    scene.add(mount);
    renderer.setScissor(0, 0, 1, 1);
    renderer.setScissorTest(true);
    renderer.render(scene, cam);
    renderer.setScissorTest(false);
    scene.remove(mount);
    for (const group of active) group.visible = true;
    // Restore the current pose in the same task, before the worker presents.
    renderer.render(scene, cam);
  }

  function draw({ w, h, d, poses }) {
    if (w !== width || h !== height || d !== ratio) {
      width = w;
      height = h;
      ratio = d;
      renderer.setDrawingBufferSize(w, h, d);
      cam.left = -w / 2;
      cam.right = w / 2;
      cam.top = h / 2;
      cam.bottom = -h / 2;
      cam.near = 0.1;
      cam.far = 12 * w;
      cam.position.z = w * 5;
      cam.updateProjectionMatrix();
    }
    for (const group of active) {
      if (!poses.some(({ kind }) => models.get(kind)?.mount === group)) {
        scene.remove(group);
        active.delete(group);
      }
    }
    for (const { kind, size, x, y, angle, yaw, roll, args } of poses) {
      const { mount, animate } = prepare(kind);
      if (!active.has(mount)) {
        scene.add(mount);
        active.add(mount);
      }
      mount.scale.setScalar(size);
      mount.position.set(x - w / 2, h / 2 - y, 0);
      mount.rotation.set(angle, yaw, roll);
      animate(...args);
    }
    renderer.render(scene, cam);
  }
  return {
    draw,
    prepare: isCase ? prepare : warm,
    dispose() {
      for (const { mount } of models.values()) {
        if (!mount.parent) scene.add(mount);
      }
      release();
      renderer.dispose();
    },
  };
}
