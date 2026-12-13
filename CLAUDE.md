# mfe-vue-react-poc

pnpm workspace: `apps/host` (Vue 3, :5173), `apps/remote-vue` (:5174), `apps/remote-react` (:5175). Playwright config and specs at the root (`e2e/`). See README for the event contract and decisions.

## Gotchas

- `apps/remote-react/src/mount.tsx` must keep `import '@vitejs/plugin-react/preamble'` as its first import. Without it, the Vue host fails in dev with "@vitejs/plugin-react can't detect preamble".
- `apps/remote-vue/vitest.config.ts` exists so the federation plugin stays out of unit tests; do not merge it into `vite.config.ts`.
- `pnpm dev` (`pnpm -r --parallel`) kills every app when one exits. Start apps with `--filter` to test an outage.
- `dts: false` on every federation config; remote types live in `apps/host/src/remotes.d.ts`. Update it when an exposed module's props or signature change.
- Do not set `manualChunks` or `codeSplitting` options: they break the federation bootstrap order.
- Playwright output goes to `evidence/` (git-ignored).
- `typescript` in host and remote-vue is an alias to `@typescript/typescript6`: `vue-tsc` cannot use TS 7 (no compiler JS API). remote-react uses TS 7. Do not "upgrade" the alias to `typescript@7`.
- pnpm 12 enforces a 24h `minimumReleaseAge`. A release younger than that fails install; pick the previous version instead of adding `minimumReleaseAgeExclude`.
- Biome formats Markdown too (tables get padded). Run `pnpm format` before committing docs; the pre-commit hook does it for staged files.
- Lefthook pre-commit runs Biome, typecheck and unit tests. E2E runs in CI only.
- Host remote URLs are build-time env vars (`REMOTE_VUE_URL`, `REMOTE_REACT_URL`, defaults in `docker-compose.yaml`). Rebuild the host after changing a remote's domain.
- `nginx.conf` must keep `Access-Control-Allow-Origin`: without it the host cannot load remote chunks cross-origin.
- The `Dockerfile` installs with `--ignore-scripts` because `.dockerignore` drops `.git` and `lefthook install` needs it.
- `E2E_EXTERNAL=1` makes Playwright skip `webServer` and test apps already running on 5173 to 5175 (the Docker image step in CI). Without it, `CI=1` starts dev servers and fails on the busy ports.
- The CI readiness `curl` for the images needs `--retry-all-errors`: docker-proxy resets connections until nginx is up, and `--retry-connrefused` does not retry a reset.
- The `deploy` job calls `POST /api/v1/deploy` for Coolify app `9r3xdrwlk2vf9rtp8ugn3bys` with the `COOLIFY_URL` and `COOLIFY_TOKEN` secrets (token needs deploy permission). A recreated Coolify app needs its new uuid in `ci.yml`.
