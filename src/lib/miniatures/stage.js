import { signature } from "./signature.js";
import { columns, rows } from "./flight.js";

// Only the renderer draws the closing signature. Keep SVG measurement
// out of the initial poster layout and off the active scroll path.
function signatureLengths() {
  const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
  return signature.map((d) => {
    path.setAttribute("d", d);
    return path.getTotalLength();
  });
}

export function createStage(
  art,
  isCase,
  dispose,
  localRenderer,
  onReady,
  flightSheet,
  request,
) {
  if (localRenderer)
    return localRenderer(art, isCase, isCase ? [] : signatureLengths());

  let worker;
  const intent = new AbortController();
  const replacement = art.cloneNode(false);
  // Preparing the worker script is safe during a gesture. Context creation
  // and shader compilation can still stall the browser's shared GPU process.
  const waiting = new AbortController();
  let startup,
    checkFrame,
    lastInput = -Infinity;
  let transferred = false,
    initialized = false;
  // Reserve automatic GPU preparation for desktop. On phones the poster
  // follows the first swipe while the worker loads on interaction.
  const mobile = matchMedia("(max-width:600px),(max-aspect-ratio:4/5)");
  // A cold browser can deliver wheel events several frames apart. Keep
  // the first GPU allocation clear of the initial paint and first swipe.
  const earliestGPU =
    !mobile.matches && flightSheet ? performance.now() + 800 : 0;
  let prewarm;
  function afterLoad() {
    prewarm = setTimeout(() => {
      if (!document.hidden) activate();
    }, 1100);
  }
  if (!mobile.matches) {
    if (document.readyState === "complete") afterLoad();
    else
      window.addEventListener("load", afterLoad, {
        once: true,
        signal: intent.signal,
      });
  }
  function startGPU() {
    if (transferred) {
      if (initialized) beginDrawing();
      return;
    }
    transferred = true;
    try {
      // Keep worker startup and module compilation off the first wheel frame.
      worker = new Worker(new URL("./render.worker.js", import.meta.url), {
        type: "module",
      });
      worker.onerror = dispose;
      worker.onmessage = receive;
      const canvas = art.transferControlToOffscreen();
      worker.postMessage({ canvas, lengths: signatureLengths() }, [canvas]);
    } catch (error) {
      console.warn("Using static project artwork", error);
      dispose();
    }
  }
  function schedule(event) {
    lastInput = performance.now();
    clearTimeout(startup);
    cancelAnimationFrame(checkFrame);
    // A busy compositor can delay scroll events beyond the timer. Let
    // queued input and two paint opportunities pass before committing.
    const delay =
      !mobile.matches && (event?.type === "wheel" || event?.type === "scroll")
        ? 220
        : 160;
    startup = setTimeout(
      () => {
        checkFrame = requestAnimationFrame((first) => {
          checkFrame = requestAnimationFrame((second) => {
            // A missed frame can look like the end of a wheel gesture.
            if (second - first > 50) schedule();
            else startGPU();
          });
        });
      },
      Math.max(delay, earliestGPU - lastInput),
    );
  }
  function activate(event) {
    if (event?.type === "pointermove" && !event.movementX && !event.movementY)
      return;
    clearTimeout(prewarm);
    intent.abort();
    for (const type of ["wheel", "touchmove", "scroll"]) {
      window.addEventListener(type, schedule, {
        passive: true,
        signal: waiting.signal,
      });
    }
    schedule(event);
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
  // Decode once, outside the scroll handler. The original hero remains
  // visible on slow connections and in browsers without AVIF support.
  let strip, viewport, decodedAt, progress = 0;
  flightSheet?.then((sheet) => {
    if (!sheet || ready || !layer.isConnected) return;
    // Reuse the last measured frame. Reading scrollY after inserting the
    // decoded sheet can force layout while the hero is still loading.
    if (progress >= 0.75) return;
    strip = sheet;
    strip.alt = "";
    viewport = document.createElement("div");
    viewport.className = "weather-flight";
    strip.style.width = columns * 224 + "px";
    strip.style.height = rows * 224 + "px";
    viewport.hidden = true;
    viewport.append(strip);
    layer.append(viewport);
    decodedAt = progress > 0.12 ? performance.now() : -Infinity;
    if (progress > 0) request();
  });
  function preview(poses) {
    if (viewport) viewport.hidden = !poses.some((pose) => pose.frameIndex > 0);
    for (const [kind, image] of images)
      image.hidden = !poses.some(
        (pose) => pose.kind === kind && !pose.frameIndex,
      );
    for (const { kind, size, x, y, roll, frameIndex } of poses) {
      if (!images.has(kind)) {
        const image = new Image();
        image.alt = "";
        image.src = "/miniatures/" + kind + ".webp";
        layer.append(image);
        images.set(kind, image);
      }
      const flying = frameIndex > 0;
      let image = images.get(kind);
      if (flying) {
        image.hidden = true;
        image = viewport;
        const col = frameIndex % columns;
        const row = Math.floor(frameIndex / columns);
        strip.style.transform =
          "translate3d(" + -224 * col + "px," + -224 * row + "px,0)";
      }
      const scale =
        (size * (kind === "weather" ? 6.47 : 5.7)) / (flying ? 224 : 256);
      image.style.transform =
        "translate3d(" +
        x +
        "px," +
        y +
        "px,0) rotate(" +
        ((kind === "weather" && !flying ? 0.018 : 0) - roll) +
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
        strip = viewport = undefined;
      }, 160);
    }
    if (pending) {
      send(pending);
      pending = undefined;
    }
  }
  return {
    get flightStart() {
      return decodedAt;
    },
    draw(frame, scroll) {
      progress = scroll / frame.h;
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
