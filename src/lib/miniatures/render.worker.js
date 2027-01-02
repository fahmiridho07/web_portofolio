import { createRenderer } from "./renderer.js";

let renderer;
self.onmessage = ({ data }) => {
  if (data.canvas) {
    data.canvas.addEventListener("webglcontextlost", () =>
      self.postMessage("lost"),
    );
    renderer = createRenderer(data.canvas, false, data.lengths);
    self.postMessage("initialized");
  } else if (data.prepare) {
    renderer.prepare(data.prepare, data.upload);
    self.postMessage("prepared");
  } else {
    renderer.draw(data);
    self.postMessage("drawn");
  }
};
