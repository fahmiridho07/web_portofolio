module.exports = {
  ci: {
    collect: {
      staticDistDir: "./dist",
      url: [
        "http://localhost/",
        "http://localhost/projects/",
        "http://localhost/projects/kpc-power-automate-po-automation/",
        "http://localhost/404.html",
      ],
      settings: {
        formFactor: "mobile",
        screenEmulation: {
          mobile: true,
          width: 412,
          height: 823,
          deviceScaleFactor: 1.75,
          disabled: false,
        },
        throttlingMethod: "simulate",
      },
      numberOfRuns: 3,
    },
    assert: {
      assertions: {
        // The separate performance check enforces every run on each route.
        "categories:performance": ["warn", { minScore: 0.90 }],
        "categories:accessibility": ["warn", { minScore: 0.98 }],
        "categories:best-practices": ["warn", { minScore: 0.95 }],
        "categories:seo": ["warn", { minScore: 0.95 }],
      },
    },
    upload: {
      target: "filesystem",
      outputDir: ".lighthouseci/reports",
    },
  },
};
