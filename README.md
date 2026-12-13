# Microfrontend PoC: Vue 3 host with Vue and React remotes (Module Federation 2.0)

[![CI](https://github.com/nortonx/mfe-vue-react-poc/actions/workflows/ci.yml/badge.svg)](https://github.com/nortonx/mfe-vue-react-poc/actions/workflows/ci.yml)

Live demo: https://mfe.nortonalmeida.dev

A Vue 3 host owns routing and layout. It loads a Vue 3 remote and a React remote at runtime through [`@module-federation/vite`](https://github.com/module-federation/vite). Module Federation lets a host fetch code from separately built and served apps in the browser, with no rebuild of the host. Each app runs on its own dev server.

```mermaid
flowchart LR
  subgraph host["host :5173 (Vue 3, vue-router)"]
    layout["Layout: nav, user select, cart badge"]
    products["/ : RemoteProductCard (defineAsyncComponent)"]
    recs["/recommendations : ReactIsland (mount/unmount)"]
  end
  rv["remote-vue :5174<br/>exposes ./ProductCard"]
  rr["remote-react :5175<br/>exposes ./mount"]
  products -- "remoteEntry.js, shared vue singleton" --> rv
  recs -- "remoteEntry.js" --> rr
  rv -. "window event cart:add" .-> layout
  layout -. "window event user:changed" .-> rr
```

## What it shows

| Concern                     | How                                                                                                                                                                                                     |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Runtime composition         | Host imports `remoteVue/ProductCard` and `remoteReact/mount`; the federation runtime fetches each remote's `remoteEntry.js` (the container file listing its exposed modules) from that remote's server. |
| Shared singleton            | `vue` is shared with `singleton: true` by host and remote-vue. The browser fetches `vue.js` once, from the host.                                                                                        |
| Framework-agnostic contract | The React remote exposes `mount(el, props) => unmount`. The host never imports React.                                                                                                                   |
| Failure isolation           | Vue remote: `defineAsyncComponent` with `errorComponent` and a 5 s `timeout`. React remote: `try/catch` around the dynamic import. A down remote degrades one area; the rest of the host keeps working. |
| Host-remote communication   | `window` `CustomEvent`s, no shared library (contract below).                                                                                                                                            |
| Tests                       | Vitest (Vite's test runner) + Vue Test Utils component test in remote-vue; Playwright E2E that boots all three apps.                                                                                    |

### Event contract

| Event          | Emitted by                        | Payload                        | Listened by                      |
| -------------- | --------------------------------- | ------------------------------ | -------------------------------- |
| `cart:add`     | remote-vue (`ProductCard` button) | `{ id: string, name: string }` | host (cart badge)                |
| `user:changed` | host (user select)                | `{ userId: string }`           | remote-react (`Recommendations`) |

Listeners are removed on unmount on both sides.

## Decisions

| Topic             | Decision                                                                                      | Why                                                                                                                                                                                                              |
| ----------------- | --------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Federation plugin | `@module-federation/vite`                                                                     | Official Module Federation integration for Vite. `@originjs/vite-plugin-federation` is largely unmaintained.                                                                                                     |
| Host              | Vue 3 + Vite                                                                                  | Target stack is Vue. Next.js is out: `nextjs-mf` is being deprecated and does not support App Router.                                                                                                            |
| Remotes           | One Vue 3, one React 19                                                                       | Shows same-framework sharing and cross-framework mounting.                                                                                                                                                       |
| Layout            | pnpm workspaces monorepo                                                                      | One install, one lockfile, three apps.                                                                                                                                                                           |
| Communication     | `window` CustomEvents                                                                         | No dependency, works across frameworks.                                                                                                                                                                          |
| Component tests   | Vitest + `@vue/test-utils`                                                                    | Official Vue recommendation.                                                                                                                                                                                     |
| E2E               | Playwright                                                                                    | Composed journey across the three servers.                                                                                                                                                                       |
| Ports             | 5173 / 5174 / 5175, `strictPort`                                                              | `remoteEntry.js` URLs stay stable.                                                                                                                                                                               |
| Remote types      | `dts: false` plus hand-written `apps/host/src/remotes.d.ts`                                   | Type fetching cannot fail or slow the host when a remote is down.                                                                                                                                                |
| Lint and format   | Biome                                                                                         | One tool for linting and formatting JS, TS, Vue `<script>` blocks, JSON, CSS and Markdown. `html.experimentalFullSupportEnabled` lets it see template usage, so `.vue` imports are not reported as unused.       |
| Git hooks         | Lefthook                                                                                      | Pre-commit runs Biome on staged files, typecheck and unit tests. Installed by the root `prepare` script, so lefthook's own `postinstall` stays blocked (`allowBuilds: lefthook: false`).                         |
| TypeScript        | 7 (native `tsc`) in remote-react; `@typescript/typescript6` in host and remote-vue            | `vue-tsc` needs the TypeScript compiler JS API, which TS 7 does not ship yet ("API: not ready"). `vue-tsc` detects the `typescript6` alias and runs its TS 6 `tsc`.                                              |
| Deploy            | Coolify: one Docker Compose resource, one nginx image per app (`Dockerfile`, `APP` build arg) | One deploy ships all three apps. Build config lives in git; the domains are set in Coolify. nginx adds `Access-Control-Allow-Origin`, which the host needs to load remote chunks as cross-origin module scripts. |
| CI                | GitHub Actions                                                                                | Audit, lint, typecheck, unit tests, build and Playwright E2E on every PR and push to `main`.                                                                                                                     |

## Run

Requires Node 24 and pnpm 12 (`packageManager` pins the version).

```sh
pnpm install      # also installs the Lefthook git hooks
pnpm dev          # host :5173, remote-vue :5174, remote-react :5175
```

Open http://localhost:5173. Each remote also runs standalone on its own port.

| Command          | What it does                                                                                                        |
| ---------------- | ------------------------------------------------------------------------------------------------------------------- |
| `pnpm test`      | Component tests (`apps/remote-vue`)                                                                                 |
| `pnpm e2e`       | Playwright; starts the three dev servers or reuses running ones. First run: `pnpm exec playwright install chromium` |
| `pnpm lint`      | Biome check (CI gate)                                                                                               |
| `pnpm format`    | Biome check with safe fixes applied                                                                                 |
| `pnpm typecheck` | `vue-tsc` / `tsc` per app                                                                                           |
| `pnpm build`     | Production build of each app                                                                                        |

### Production images

```sh
REMOTE_VUE_URL=http://localhost:5174 REMOTE_REACT_URL=http://localhost:5175 docker compose build
docker run --rm -p 5173:80 mfe-mf-host
docker run --rm -p 5174:80 mfe-mf-remote-vue
docker run --rm -p 5175:80 mfe-mf-remote-react
```

The host reads `REMOTE_VUE_URL` and `REMOTE_REACT_URL` at build time; without them it uses the localhost dev URLs. `docker-compose.yaml` defaults them to the live subdomains. With the containers up, `pnpm e2e` runs against them.

### Demo a remote outage

`pnpm dev` runs the apps with `pnpm -r --parallel`, which stops all of them when one exits. To keep the host up while a remote is down, start only the apps you want:

```sh
pnpm --filter host --filter remote-react --parallel dev   # remote-vue stays down
```

The products page shows "The product card is unavailable right now."; the recommendations page and the layout keep working. The E2E suite covers both remotes by aborting their requests.

## Known limits

- Remote URLs are baked into the host bundle at build time. Moving a remote to another domain means rebuilding the host.
- CI runs E2E against the dev servers only. The production images pass the same suite locally, not in CI.
- CI does not deploy; Coolify deploys are started from Coolify.
- The host has no React, so React is not shared with the host. The `singleton` share on `react`/`react-dom` only matters once a second React remote exists.
- `@vitejs/plugin-react` needs its Fast Refresh preamble (React's hot-reload setup script) in dev. A Vue host page never loads it, so `apps/remote-react/src/mount.tsx` imports `@vitejs/plugin-react/preamble` first (it compiles to an empty module in builds).
- TypeScript 7 checks only remote-react. host and remote-vue stay on TS 6 until `vue-tsc` supports the TS 7 API.
- `pnpm audit` ignores 4 moderate glob/minimatch advisories from `@vue/test-utils > js-beautify` (test-only; fixes need major bumps). See `pnpm-workspace.yaml`.
- Out of scope: SSR/Nuxt, auth, real APIs, versioned remotes, CDN.
