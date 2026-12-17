type PageCleanup = () => void;

// Native navigation keeps listeners alive on back/forward cache restores.
export const initOnPageLoad = (init: () => PageCleanup | void): void => {
  const cleanup = init();
  if (cleanup)
    window.addEventListener("pagehide", (event) => {
      if (!event.persisted) cleanup();
    });
};
