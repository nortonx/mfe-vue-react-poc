# Microfrontend PoC: Vue 3 host with Vue and React remotes (Module Federation 2.0)

[![CI](https://github.com/nortonx/mfe-vue-react-poc/actions/workflows/ci.yml/badge.svg)](https://github.com/nortonx/mfe-vue-react-poc/actions/workflows/ci.yml)

Live demo: https://mfe.nortonalmeida.dev

A Vue 3 host owns routing and layout and loads a Vue 3 remote and a React remote at runtime through [`@module-federation/vite`](https://github.com/module-federation/vite). Module Federation lets a host fetch code from separately built and served apps in the browser, with no host rebuild.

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

| Concern                     | How                                                                                                                                        |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| Runtime composition         | The federation runtime fetches each remote's `remoteEntry.js` (the file listing its exposed modules) from its own server.                  |
| Shared singleton            | `vue` is shared with `singleton: true`; the browser loads it once, from the host.                                                          |
| Framework-agnostic contract | The React remote exposes `mount(el, props) => unmount`; the host never imports React.                                                      |
| Failure isolation           | `defineAsyncComponent` with `errorComponent` and a 5 s timeout; `try/catch` around the React import. A down remote degrades one area only. |
| Communication               | `window` `CustomEvent`s, no shared library.                                                                                                |

### Event contract

| Event          | Emitted by                 | Payload                        | Listened by                      |
| -------------- | -------------------------- | ------------------------------ | -------------------------------- |
| `cart:add`     | remote-vue (`ProductCard`) | `{ id: string, name: string }` | host (cart badge)                |
| `user:changed` | host (user select)         | `{ userId: string }`           | remote-react (`Recommendations`) |

Both sides remove their listeners on unmount.

## Decisions

| Topic             | Decision                                            | Why                                                                                                         |
| ----------------- | --------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| Federation plugin | `@module-federation/vite`                           | Official Vite integration; `@originjs/vite-plugin-federation` is largely unmaintained.                      |
| Host              | Vue 3 + Vite                                        | Target stack is Vue. `nextjs-mf` is being deprecated and lacks App Router support.                          |
| Remotes           | One Vue 3, one React 19                             | Same-framework sharing and cross-framework mounting.                                                        |
| Communication     | `window` CustomEvents                               | No dependency, works across frameworks.                                                                     |
| Remote types      | `dts: false` plus `apps/host/src/remotes.d.ts`      | Type fetching cannot fail or slow the host when a remote is down.                                           |
| Deploy            | Coolify (self-hosted PaaS), one nginx image per app | One Compose deploy ships all three apps; nginx sends `Access-Control-Allow-Origin` for cross-origin chunks. |

Tooling: pnpm workspaces, Vitest (Vite's test runner) + Vue Test Utils, Playwright, Biome (lint and format), Lefthook (pre-commit hooks), GitHub Actions (audit, lint, typecheck, tests, build, E2E on the dev servers and on the Docker images, then a Coolify deploy on push to `main`). TypeScript 7 in remote-react; TS 6 in the Vue apps until `vue-tsc` supports TS 7.

## Run

Requires Node 24 and pnpm 12.

```sh
pnpm install
pnpm dev          # host :5173, remote-vue :5174, remote-react :5175
pnpm test         # component tests
pnpm e2e          # Playwright (first run: pnpm exec playwright install chromium)
```

Production images (`pnpm e2e` runs against them once up):

```sh
REMOTE_VUE_URL=http://localhost:5174 REMOTE_REACT_URL=http://localhost:5175 docker compose build
docker run --rm -p 5173:80 mfe-mf-host
docker run --rm -p 5174:80 mfe-mf-remote-vue
docker run --rm -p 5175:80 mfe-mf-remote-react
```

Remote outage demo: `pnpm --filter host --filter remote-react --parallel dev` leaves remote-vue down; the products page shows a fallback and the rest keeps working.

## Known limits

- Remote URLs are baked into the host at build time; moving a remote means rebuilding the host.
- CI tests images built with localhost remote URLs; Coolify rebuilds the commit with the live URLs, so deployed images differ from tested ones.
- React is not shared with the host (the host has no React).
- `pnpm audit` ignores 4 moderate test-only advisories (see `pnpm-workspace.yaml`).
- Out of scope: SSR/Nuxt, auth, real APIs, versioned remotes, CDN.
