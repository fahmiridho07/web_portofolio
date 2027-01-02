import { signature } from "./signature.js";

export function createStage(art, isCase, dispose, localRenderer, onReady) {
  // SVG path measurement is a DOM API. The worker only needs the lengths.
  const lengths = isCase
    ? []
    : signature.map((d) => {
        const path = document.createElementNS(
          "http://www.w3.org/2000/svg",
          "path",
        );
        path.setAttribute("d", d);
        return path.getTotalLength();
      });
  if (localRenderer) return localRenderer(art, isCase, lengths);

  let worker;
  const intent = new AbortController();
  const replacement = art.cloneNode(false);
  // Preparing the worker script is safe during a gesture. Context creation
  // and shader compilation can still stall the browser's shared GPU process.
  const waiting = new AbortController();
  let startup, checkFrame, lastInput = -Infinity;
  let transferred = false, initialized = false;
  // Reserve automatic GPU preparation for desktop. On phones the poster
  // follows the first swipe while the worker loads on interaction.
  const prewarm = matchMedia("(max-width:600px),(max-aspect-ratio:4/5)").matches
    ? undefined
    : setTimeout(() => {
        if (!document.hidden) activate();
      }, 450);
  function startGPU() {
    if (transferred) {
      if (initialized) beginDrawing();
      return;
    }
    transferred = true;
    try {
      const canvas = art.transferControlToOffscreen();
      worker.postMessage({ canvas, lengths }, [canvas]);
    } catch (error) {
      console.warn("Using static project artwork", error);
      dispose();
    }
  }
  function schedule() {
    lastInput = performance.now();
    clearTimeout(startup);
    cancelAnimationFrame(checkFrame);
    // A busy compositor can delay scroll events beyond the timer. Let
    // queued input and two paint opportunities pass before committing.
    startup = setTimeout(() => {
      checkFrame = requestAnimationFrame(() => {
        checkFrame = requestAnimationFrame(startGPU);
      });
    }, 160);
  }
  function activate(event) {
    if (event?.type === "pointermove" && !event.movementX && !event.movementY)
      return;
    clearTimeout(prewarm);
    intent.abort();
    try {
      worker = new Worker(new URL("./render.worker.js", import.meta.url), {
        type: "module",
      });
    } catch (error) {
      console.warn("Using static project artwork", error);
      queueMicrotask(dispose);
      return;
    }
    worker.onerror = dispose;
    worker.onmessage = receive;
    for (const type of ["wheel", "touchmove", "scroll"]) {
      window.addEventListener(type, schedule, {
        passive: true,
        signal: waiting.signal,
      });
    }
    schedule();
  }
  if (location.hash) activate();
  else
    for (const type of [
      "pointermove",
      "pointerdown",
      "touchstart",
      "keydown",
      "wheel",
      "scroll",
    ]) {
      window.addEventListener(type, activate, {
        passive: true,
        signal: intent.signal,
      });
    }

  // Match the 3D positions while the GPU compiles its first shaders.
  const layer = document.createElement("div");
  layer.className = "model-preview";
  art.before(layer);
  art.style.opacity = "0";
  const images = new Map();
  function preview(poses) {
    for (const [kind, image] of images)
      image.hidden = !poses.some((pose) => pose.kind === kind);
    for (const { kind, size, x, y, roll } of poses) {
      if (!images.has(kind)) {
        const image = new Image();
        image.alt = "";
        image.src = "/miniatures/" + kind + ".webp";
        layer.append(image);
        images.set(kind, image);
      }
      const image = images.get(kind);

      const scale = (size * (kind === "weather" ? 6.47 : 5.7)) / 256;
      image.style.transform =
        "translate3d(" +
        x +
        "px," +
        y +
        "px,0) rotate(" +
        ((kind === "weather" ? 0.018 : 0) - roll) +
        "rad) scale(" +
        scale +
        ")";
    }
  }

  // Bound the queue to one pending pose. Never replay stale wheel events.
  let busy = true,
    pending,
    ready = false,
    timer;
  function send(frame) {
    busy = true;
    worker.postMessage(frame);
  }
  function beginDrawing() {
    waiting.abort();
    busy = false;
    if (pending) {
      send(pending);
      pending = undefined;
    }
  }
  function receive({ data }) {
    if (data === "lost") return dispose();
    if (data === "initialized") {
      // Context creation can finish well after the initial idle check.
      // Keep the expensive first shader draw out of a newly started swipe.
      initialized = true;
      if (performance.now() - lastInput >= 160) {
        clearTimeout(startup);
        cancelAnimationFrame(checkFrame);
        beginDrawing();
      }
      return;
    }
    busy = false;
    if (!ready && data === "drawn" && !pending) {
      ready = true;
      onReady();
      art.style.opacity = "1";
      layer.style.opacity = "0";
      timer = setTimeout(() => {
        layer.remove();
        images.clear();
      }, 160);
    }
    if (pending) {
      send(pending);
      pending = undefined;
    }
  }
  return {
    draw(frame, scroll) {
      if (scroll > 0 && !intent.signal.aborted) activate();
      if (!ready) preview(frame.poses);
      if (busy) pending = frame;
      else send(frame);
    },
    prepare(kind, upload) {
      if (!ready || busy) return false;
      busy = true;
      worker.postMessage({ prepare: kind, upload });
      return true;
    },
    dispose() {
      clearTimeout(prewarm);
      waiting.abort();
      cancelAnimationFrame(checkFrame);
      clearTimeout(startup);
      intent.abort();
      if (worker) {
        worker.onmessage = worker.onerror = null;
        worker.terminate();
      }
      clearTimeout(timer);
      layer.remove();
      // A transferred canvas cannot be transferred again after a mode change.
      art.replaceWith(replacement);
    },
  };
}
