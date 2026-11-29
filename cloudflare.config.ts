import { defineConfig } from "cf/config";

export default defineConfig({
  accountId: "81b268eb7f849ecc99591b381ed6c9dc",
  worker: {
    name: "daisy-love",
    compatibilityDate: "2026-11-29",
    workersDev: true,
    assets: {
      htmlHandling: "auto-trailing-slash",
      notFoundHandling: "404-page",
    },
    observability: {
      enabled: true,
      logs: {
        enabled: true,
      },
      traces: {
        enabled: true,
      },
    },
  },
});
