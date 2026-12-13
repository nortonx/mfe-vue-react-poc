import { defineConfig } from '@playwright/test'

const servers = [
  { app: 'host', url: 'http://localhost:5173' },
  { app: 'remote-vue', url: 'http://localhost:5174/remoteEntry.js' },
  { app: 'remote-react', url: 'http://localhost:5175/remoteEntry.js' },
]

export default defineConfig({
  testDir: './e2e',
  outputDir: 'evidence/playwright',
  use: { baseURL: 'http://localhost:5173', trace: 'retain-on-failure' },
  webServer: servers.map(({ app, url }) => ({
    command: `pnpm --filter ${app} dev`,
    url,
    reuseExistingServer: !process.env.CI,
  })),
})
