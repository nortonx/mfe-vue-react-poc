# mfe-vue-react-poc

pnpm workspace: `apps/host` (Vue 3, :5173), `apps/remote-vue` (:5174), `apps/remote-react` (:5175). Playwright config and specs at the root (`e2e/`). See README for the event contract and decisions.

## Gotchas

- `apps/remote-react/src/mount.tsx` must keep `import '@vitejs/plugin-react/preamble'` as its first import. Without it, the Vue host fails in dev with "@vitejs/plugin-react can't detect preamble".
- `apps/remote-vue/vitest.config.ts` exists so the federation plugin stays out of unit tests; do not merge it into `vite.config.ts`.
- `pnpm dev` (`pnpm -r --parallel`) kills every app when one exits. Start apps with `--filter` to test an outage.
- `dts: false` on every federation config; remote types live in `apps/host/src/remotes.d.ts`. Update it when an exposed module's props or signature change.
- Do not set `manualChunks` or `codeSplitting` options: they break the federation bootstrap order.
- Playwright output goes to `evidence/` (git-ignored).
