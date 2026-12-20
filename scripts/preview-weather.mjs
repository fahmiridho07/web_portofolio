// Preview the built case study against the private Week 3 HTTPS service.
import { readFileSync } from "node:fs";
import { Agent } from "node:https";
import { preview } from "vite";

const ca = readFileSync(
  process.env.WEATHER_CA || "../little-weather-station/data/staging-ca.crt",
);
const server = await preview({
  configFile: false,
  preview: {
    host: "127.0.0.1",
    port: 4341,
    strictPort: true,
    cors: false,
    headers: {
      "Content-Security-Policy":
        "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; frame-ancestors 'none'",
    },
    proxy: {
      "^/v1/(forecast|history)/surabaya([?]|$)": {
        target: "https://localhost:8443",
        changeOrigin: true,
        agent: new Agent({ ca, family: 4 }),
      },
    },
  },
});
server.printUrls();
