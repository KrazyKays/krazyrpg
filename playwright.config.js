import { defineConfig, devices } from '@playwright/test';

// Sessions cloud : seul Chromium est préinstallé, à cet emplacement (AGENTS.md §7).
const executablePath = process.env.CLAUDE_CODE_REMOTE === 'true' ? '/opt/pw-browsers/chromium' : undefined;

export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  reporter: 'list',
  timeout: 90_000,
  use: {
    baseURL: 'http://localhost:4173/krazyrpg/',
    // Pas de carte graphique ici ni en CI : WebGL est calculé par le processeur.
    launchOptions: { executablePath, args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader'] },
  },
  projects: [
    { name: 'iphone', use: { ...devices['iPhone 15'], browserName: 'chromium' } },
    { name: 'pixel', use: { ...devices['Pixel 7'], browserName: 'chromium' } },
    { name: 'desktop', use: { ...devices['Desktop Chrome'], browserName: 'chromium' } },
  ],
  // On teste ce qui sera déployé : le contenu de dist/ servi sous /krazyrpg/.
  webServer: {
    command: 'npm run build && npm run preview',
    url: 'http://localhost:4173/krazyrpg/',
    reuseExistingServer: !process.env.CI,
  },
});
