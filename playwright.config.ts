import { defineConfig, devices } from "@playwright/test";

const DOCENTE_PORT = 4173;
const ESTUDIANTE_PORT = 4174;

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  retries: process.env.CI ? 1 : 0,
  reporter: [["list"], ["html", { open: "never" }]],
  use: { trace: "retain-on-failure" },
  projects: [
    {
      name: "docente",
      testMatch: /docente\.spec\.ts/,
      use: { ...devices["Desktop Chrome"], baseURL: `http://localhost:${DOCENTE_PORT}` }
    },
    {
      name: "estudiante",
      testMatch: /estudiante\.spec\.ts/,
      use: { ...devices["Pixel 7"], baseURL: `http://localhost:${ESTUDIANTE_PORT}` }
    }
  ],
  webServer: [
    {
      command: "npm run mock",
      url: "http://localhost:3001/api/health",
      reuseExistingServer: !process.env.CI
    },
    {
      command: `npm run build --workspace @learning-kids/docente-web && npm run preview --workspace @learning-kids/docente-web -- --port ${DOCENTE_PORT} --strictPort`,
      url: `http://localhost:${DOCENTE_PORT}`,
      reuseExistingServer: !process.env.CI
    },
    {
      command: `npm run build --workspace @learning-kids/estudiante-pwa && npm run preview --workspace @learning-kids/estudiante-pwa -- --port ${ESTUDIANTE_PORT} --strictPort`,
      url: `http://localhost:${ESTUDIANTE_PORT}/alumno/`,
      reuseExistingServer: !process.env.CI
    }
  ]
});
