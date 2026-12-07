# open-silk — capability audit for the R&D program

- Snapshot: `D:\projects\vtp-ref\open-silk`, origin/main `9ac73ea35c` (shallow clone, read-only; nothing installed, built or executed in it).
- Release compared: `v0.8.0-beta.10` (GitHub prerelease, published 2026-12-07, source commit `f070a00176`, `release-manifest.json#source`). main is 14 commits ahead (`gh api …/compare/v0.8.0-beta.10...9ac73ea35c`).
- Status vocabulary: **released** (in the beta.10 tarballs) · **implemented-not-released** (main only) · **partial** · **planned** (docs only) · **unknown**.
- Method limits: static reading + `gh` read-only. No test, build, install or HTTP call was run. "VERIFIED" rows of `docs/uar/50-NGHIEM-THU.md` are the repo's own reports of local runs (core CI is noted as blocked in `docs/uar/00-AUDIT-GAP.md` §1.6); I did not reproduce them.
- Paths are relative to the snapshot root unless absolute.

## 0. Stale documents to distrust

| Doc | Why stale |
|---|---|
| `docs/uar/README.md` status line | still says no code exists; `createServer` is implemented and released |
| `docs/uar/00-AUDIT-GAP.md` | AS-IS of `8d1d198` / v0.8.0-beta.2 |
| `docs/uar/20-HOP-DONG.md` | a contract PROPOSAL; large parts are not in code (see §9) |
| `bizcity.app.json` (root) | `version: "0.7.4"` vs package `0.8.0-beta.10` |
| `templates/tarball-app/package.json`, `templates/extension-app/package.json` | pinned to beta.6 / beta.7 release URLs |
| `docs/scoreboard/SCOREBOARD.md` | measured 2026-12-02 at open-core 0.7.4, hand-maintained source |
| `docs/phases/CLAIMS.md` | many rows still "mở PR" though merged |

## 1. Consuming the release from an independent repo

**Distribution.** GitHub Release tarballs only. `npm view @bizcity/server` and `@bizcity/module-sdk` return E404; every `packages/*/package.json` except cli is `"private": true`. Assets of v0.8.0-beta.10: `bizcity-{contracts,platform,module-sdk,server,testing,catalog,web-shell,cli}-0.8.0-beta.10.tgz`, `release-manifest.json` (`bizcity_release_manifest@1`), `sbom.cdx.json`, `SHA256SUMS`. Verify a downloaded set with `node tools/kiem-ban-phat-hanh.mjs <folder>` (needs an open-silk checkout; `tools/kiem-ban-phat-hanh.mjs:3-6`). Inside each tarball, `@bizcity/*` deps point at URLs of the same release (`tools/dong-goi.mjs:4-5`).

**Install.** Dependencies are release URLs, e.g. `"@bizcity/server": "https://github.com/hoanganh8389/open-silk/releases/download/v0.8.0-beta.10/bizcity-server-0.8.0-beta.10.tgz"` (pattern in `templates/tarball-app/package.json`, which is still pinned to beta.6). pnpm needs `blockExoticSubdeps: false` in the consumer's `pnpm-workspace.yaml` (`templates/tarball-app/pnpm-workspace.yaml`; otherwise `ERR_PNPM_EXOTIC_SUBDEP`).

**Requirements.** Node `>=22.12` (`package.json#engines`), pnpm `9.15.9` (`package.json#packageManager`), PostgreSQL "15+" (`README.md:237`; CI uses `postgres:16`, `.github/workflows/ci.yml:15`). Env: `DATABASE_URL` (missing ⇒ `UAR_CONFIG_MISSING`, `packages/server/src/index.ts:126`), `JWT_SECRET` (≥16 chars per `templates/tarball-app/README.md`), `NODE_ENV`, optional `APP_RUNTIME_ROLE` (ADR-0013), `PORT` (default 4100) / `HOST` (default 127.0.0.1) (`index.ts:335`).

**Minimal consumer.** `templates/tarball-app/` (UAR-AT-01, test `templates/tarball-app/test/tarball.test.mjs`). Steps: `pnpm install` → export env → `node ops.mjs migrate` → `node ops.mjs install` → `node main.mjs` → `GET /api/v1/hello/ping` ⇒ `{ ok: true, module: "hello" }`.

Signatures (released):

```ts
// packages/server/src/index.ts
export async function createServer(opts: CreateServerOptions = {}): Promise<ServerHandle>            // :133
interface ServerModule { manifest:{key,version,label?}; requires?; actions?; lifecycle?; migrations?; dir? }  // :34
interface CreateServerOptions {                                                                         // :43-87
  modules?: readonly ServerModule[]; actions?; migrations?: readonly {name,dir}[];
  extend?: (app: FastifyInstance) => void | Promise<void>;
  profile?: 'production'|'dev'; root?; logger?; service?; version?;
  observability?; tracing?; events?; loops?; lock?: AppLock;
  distribution?: {id,version,dir?} | null; readinessChecks?; moduleActions?;
  repairActions?; inspectorActions?            // these two: main only
}
interface ServerHandle { app; start({port?,host?}); status(); readiness(); close() }                   // :110
export function migrate({ migrations?, log?, runtimeRole? })                                            // :403
export function installModules(modules, opts)                                                           // :438
export function uninstallModules(modules, keys, { by, log? })                                           // :444
```

```ts
// packages/module-sdk/src/index.ts:114
export function defineModule(def: { manifest: ModuleManifestLike; actions?; subscribers?; hooks? } & ModuleExtension): ModuleDef
// packages/platform/src/core/actions.ts:369  (re-exported by module-sdk)
export function defineAction<I,O>(def: ActionDef<I,O>): ActionDef<I,O>
```

Module manifest `bizcity.module.json` (as in `templates/tarball-app/modules/hello/`): `contract: "bizcity_module@1"`, `id`, `key`, `kind: "module"`, `version`, `label`, `description`, `owners`, `standard`, `requires: { capabilities: [] }`, `actions: ["hello.ping.get"]`. `defineModule` enforces contract/kind, action id prefix `<key>.`, and that every hand-written action is listed in `manifest.actions` (`module-sdk/src/index.ts:114-123`).

Action fields (`actions.ts:193`): `id`, `title`, `input` (zod object), `output`, `permission: Permission | 'public'`, `effect: 'read'|'write'`, `idempotency: 'required'|'natural'|'none'`, `sideEffects?`, `expose: { http?: {method, path, status?, query?, bodyLimit?}, mcp?, ai? }`, `handler(ctx, input)`.

Runner config: there is **no** config file. `createServer` takes an options object; it never reads `bizcity.app.json` (only `core/about.ts:41` and `core/app-root.ts:29` touch that file). Root `bizcity.app.json` fields: `schema: bizcity_app@1`, id, name, repo, public, runtime, license, paid, version, axes{owns,uses}, contracts, docs, notes — no `runner` block. The `runner` block in `docs/uar/20-HOP-DONG.md` §1 is **planned**.

**One entity + one action, smallest path.**
1. Copy `templates/tarball-app`, bump the URLs to beta.10.
2. Add an app migration (numbered from 0100) creating the table with `id, tenant_id bigint NOT NULL, created_by, updated_at, archived_at`, `ENABLE` + `FORCE ROW LEVEL SECURITY`, policy `USING (public.bizcity_tenant_visible(tenant_id))` (core creates no tables for entities — `examples/README.md`).
3. `defineEntity({ key:'<module>.<entity>', label, class:'record', storage:{table}, fields:{…field.*}, permissions:{read, write} })` — `packages/platform/src/entity/entity.ts:229` (input type `:92`). It generates list/get/create/update/archive/export… actions under `/api/v1/<module>/<entity>`.
4. Pass `entities` + actions to `defineModule`, list hand-written actions in the manifest.
5. `migrate` → `installModules(modules, { by, policy:'production' })` → `createServer({ modules, migrations, root, service })` → `start`.

Gap: `defineEntity`, `extendEntity`, `defineScreen`, `definePort` are **not** exported by `@bizcity/module-sdk`; they live at deep paths `@bizcity/platform/entity/entity`, `/entity/screen`, `/core/ports` (allowed by platform `exports: "./*"`, `packages/platform/package.json:8-14`). No tarball template shows an entity/screen consumed from an independent repo (the `examples/` use relative `dist` imports; PR #168 open). Whether the deep import resolves in a strict-pnpm consumer that only depends on `@bizcity/server` + `@bizcity/module-sdk` is **not verified**; expect to add `@bizcity/platform` as a direct dependency.

CLI (`@bizcity/cli`, released, experimental): status, module list/enable/disable/install/uninstall/new/check, migrate plan/apply, doctor, dev link-core, template list/check/digest/create (`packages/cli/src/cli.mjs`). `repair list/plan/apply` is main-only. `validate|plan|build|start` do not exist (`docs/uar/20-HOP-DONG.md` §9).

## 2. Authn / authz for HTTP actions

- Two credentials (`packages/platform/src/core/auth.ts:15-16`): `Authorization: Bearer <jwt>` (session) or `X-Api-Key`. `authPlugin` (`auth.ts:415`) requires auth on every `/api/v1/*` and `/mcp` route unless the route is `config.public`; other paths are public (`auth.ts:440-441`).
- `permission: 'public'` on an action ⇒ route mounted with `config: { public: true }` (`actions.ts:721`). Public + write is refused unless `publicWrite: {reason}` (`actions.ts:376`).
- Role/permission check: `runAction` requires `auth.permissions.has(def.permission)` else `Errors.forbidden()` (`actions.ts:455-459`). Modules declare their permission strings (`<key>:<verb>`) in `ModuleExtension.permissions` / `registerModulePermissions` (`auth.ts:79`).
- Tenant: not declared per action. It comes from the token/key (`AuthContext.tenantId`, `auth.ts:237`) and is enforced by PostgreSQL RLS; plus `assertModuleEnabled(def.id, tenantId)` (`actions.ts:468`).
- Writes with `idempotency:'required'` need an `Idempotency-Key` header, 8–128 chars (`actions.ts:504-519`).
- Login is **not** mounted by the Runner: the app must add `AUTH_ACTIONS` (`packages/platform/src/core/auth-actions.ts:307`, `core.auth.login POST /api/v1/auth/login`) via `actions:`. Tests mint tokens with `signSession({sub, tid, role:'owner', name})` from `@bizcity/platform/core/security/tokens` (`packages/server/test/at26-inspector.test.mjs:24-25`).
- No dev-mode auth bypass found in `auth.ts`.

## 3. Existing-UI adoption

| Extension point | State | Evidence |
|---|---|---|
| `defineScreen` custom renderer | **absent** — entity-bound, declarative (`views: list/form/detail`, columns, filters, actions…) | `packages/platform/src/entity/screen.ts:91` |
| Web shell slots | released, closed list | `packages/web-shell/slots.lock.json` |
| `defineWebModule({key,label,menu,routes,slots})`, routes under `/app/<key>/` | released; several `WEB_SLOTS` are declared but not drawn | `@bizcity/module-sdk/web` |
| Static front-end mount | **absent** in server/platform; `runner.web.dist` is doc-only | grep for fastify-static / sendFile empty; `docs/uar/20-HOP-DONG.md` |
| CORS | **absent** in the Runner. `CORS_ORIGINS` (`packages/platform/src/config/env.ts:53`) is only used as mail link base | `auth-token-actions.ts:93` |
| External SPA via `extend` + `@fastify/cors` | **partial / known bug**: preflight `OPTIONS` gets 401 because core auth runs first; fix claimed as UAR-05B V4, status "đang làm", not on main | `docs/phases/CLAIMS.md:26` |
| Iframe app with ticket exchange | released (out-of-process apps) | `packages/platform/src/core/apps.ts` |
| Fastify escape hatch | released: `extend(app)` runs after auth/context/error plugins | `packages/server/src/index.ts:306` |

Practical consequence for an external SPA today: same-origin reverse proxy, or register an `onRequest` OPTIONS handler yourself; neither is demonstrated in the repo.

## 4. External-service connection (PHP / Python, out of process)

All released; none are mounted by `createServer` — the app mounts them in `extend` / `actions`.

| Surface | What | Path |
|---|---|---|
| HTTP actions + API key | any language calls `/api/v1/...` with `X-Api-Key`; app keys may write only via closed `APP_WRITE_ROUTES` | `core/auth.ts:358`, `:391` |
| External apps (ADR-0011 level 2) | manifest `kind:"app"`, scopes, `events.subscribes[]`, HMAC webhook `Bizcity-Signature: t=…,v1=HMAC-SHA256(secret,"<t>.<body>")`, `Idempotency-Key` = event id, iframe ticket | `core/apps.ts` |
| Outbox → peers | `registerOutboundChannel`, `registerPeer`, `dispatchPeersOnce` over `event_deliveries` | `core/peer-delivery.ts` |
| Sync inbound | `mountSyncInbound(app)` ⇒ `POST /api/v1/sync/inbound`, signature auth | `core/sync-inbound.ts` |
| Sync pull | `mountSyncPull(app)` ⇒ `GET /api/v1/sync/:axis[/digest]`; contract `bizcity_sync@1` | `core/sync/pull.ts`, `core/sync-wire.ts` |
| Ports | `definePort` / `providePort` — **in-process only** | `core/ports.ts:59`, `:71` |
| Notification channels | `registerNotificationChannel` | `core/notify-rules.ts` |
| Egress control | `OPENSILK_EGRESS=neutral`, allow-list, `egressFetch` | `core/egress.ts` |
| MCP | **absent**: only the `expose.mcp` flag and auth treating `/mcp` as protected; no MCP server/route in `packages/*/src` | `core/auth.ts:441` |

## 5. Legacy-data adoption

- Real code path: pass the app's historical migration directory as `migrations: [{ name, dir }]` (public schema), as measured for open-cake by `tools/do-open-cake-runner.mjs` (main-only tool). New modules use per-module schema `mod_<key>` with RLS + FORCE.
- `runner.migrations[].legacy = true` (`docs/uar/30` §4) is **planned**, not code.
- Guards in code: checksum mismatch ⇒ `MIGRATION_CHECKSUM_MISMATCH`; advisory lock; `createServer` never migrates (`UAR_SCHEMA_PENDING` at readiness); rehearsal tools `tools/dien-tap/*`.
- Forbidden (docs/uar/30 §4 + `tools/kiem-repo-khach.mjs:8-13`): editing applied migrations; migrate at start; removing old endpoints or changing identifiers; ALTER/DROP/TRUNCATE/INSERT/UPDATE/DELETE, index/trigger/policy/grant on core tables; replacing core functions; migration names sorting before core's; core module keys; `defineEntity` for an entity not owned by the repo (use `extendEntity`, `entity.ts:700`); copying core files (hash check); SelfFix on balances / ledger tables.
- No import/ETL tool for foreign (non-open-silk) databases was found. Note `templates/extension-app` does not actually call `extendEntity`.

## 6. Registry facade (released)

`packages/platform/src/core/registry-index.ts`
- Kinds (`:29`, 17): module, action, entity, screen, permission, role, document, hook, subscriber, job, settings, port, axis, cache, diagnostic, item-type, item-event.
- Descriptor (`:32`): `kind, key, ownerModule, version, visibility, dependencies, requiredPermissions, lifecycleScope`.
- API: `describeRegistry({kinds?})` `:52`; `registrySnapshot({kinds?})` ⇒ `{schema:'bizcity_registry_snapshot@1', digest:'sha256:…', counts, items}` `:109`; `diffRegistry(a,b)` ⇒ `{added, removed, changed}` `:117`; `checkRegistry()` ⇒ `UAR_REGISTRY_FOREIGN | UNMOUNTED | COLLISION` `:132`.
- HTTP: `core.meta.registry`, `GET /api/v1/meta/registry?kinds=a,b`, permission `devtools:read`, `mcp:false`, `ai:'deny'` (`:158-167`). Mounted by the Runner (`server/src/index.ts:230-233`); collisions fail production start (`:323-329`).
- Does **not** prove: field/schema shapes, handler behaviour, data, DB state (in-memory only, no table); it skips unloaded modules; `dependencies` only filled for modules; no freeze (`freezeRegistry` not found); version is module or core version, not per item.

## 7. Phases, work-item naming, lanes, claims

- Phases: `docs/phases/README.md` lists `PHASE-001 … PHASE-006` only, three-digit `PHASE-NNN-TÊN`. Decimal numbering ("PHASE 0.47") is **not used** in this repo; nothing matching "0.47", "PHASE-047", "Lean Application" was found. S007-* items appear in LANES but no PHASE-007 folder exists here.
- UAR: `docs/uar/40` states UAR is a bridging workstream, **not a new phase**. Gates UAR-00…07 map to S004-W3-1…4, S005-ML-1…4, S005-UC-1/2; sub-codes UAR-01a/02a/02b/03a, UAR-05A (open-cake), 05B (open-ketoan), 05C (customer repo + Item Master); acceptance IDs UAR-AT-01…35 (`docs/uar/50-NGHIEM-THU.md`): AT-26 PARTIAL, AT-27 and AT-32 NOT_STARTED, AT-29 UNKNOWN, the rest reported VERIFIED locally.
- Lanes (`docs/phases/LANES.md`): R (boundary, server/module-sdk/cli/testing, sole releaser), T (entity registry, view framework server side), I (inspector, `packages/web-shell/**`, DX, Trust); V and A not opened (`LANES.md:150`).
- Claims (`docs/phases/CLAIMS.md`): one row per work item before coding; overlap with an open row ⇒ stop and file a request in LANES §6. Reserved-number table covers core migrations (next free 0024), ADRs, R-CORE (next free 11). There is no phase-number reservation table. Open rows: UAR-05B V4 CORS preflight (R), UAR-AT-26 (R).
- Overlap of the proposed "PHASE 0.47 — Lean Application Adoption & Composition": UAR-05A/05B/05C, AT-26/27/30, S005 `extendEntity` / View Framework (lanes T/I), R-CORE-10 "core first". Recommendation: file it as UAR sub-items / CLAIMS rows, not as a new phase number.
- Open PRs (5, all by the owner): #336 users step-up, #333 users drift, #205 S004 docs, #168 examples into workspace, #167 `def.evidence.input` (touches core action evidence). None touches UAR, SDK, registry, view or entity code directly.

## 8. Lean metrics already tracked

| Metric | Tool / how to run | Output | Notes |
|---|---|---|---|
| Trust Foundation scoreboard (9 pillars, machine-run) | `pnpm run trust` (`tools/trust-scoreboard.mjs`; flags `--run/--ratchet/--gate` per CLAIMS, not read) | `docs/trust/TRUST-SCOREBOARD.md`, `trust-evidence.json`, `trust-rubric.json` | committed copy: core 97.0/100, 1 blocker `T01.public-api` FAIL (signature change `platform/db/client`), provisional; rubric "0.6-draft" |
| Public surface (what apps import) | `node tools/be-mat.mjs --check` (after `pnpm -r build`) | `docs/trust/be-mat-cong-khai.json` | lane T approves the list |
| API surface break check (release gate, UAR-AT-10) | `node tools/api-surface.mjs --check` | `docs/scoreboard/api-surface.json` | consumers open-ketoan / open-cake |
| DB Lean v0 (duplicate / prefix indexes, FK without index, no PK, nullable tenant) | `node tools/kiem-lean.mjs --check` (needs `TEST_DATABASE_URL`) | debt list `tools/kiem-lean.no.json` (may only shrink) | `packages/platform/src/db/lean-check.ts` |
| Core boundary (no accounting logic in core) | `node tools/kiem-ranh-gioi.mjs --check | --strict` | `docs/scoreboard/ranh-gioi.json` | in `pnpm test` |
| ERP-12 × app scoreboard | `pnpm run scoreboard` / `--check` | `docs/scoreboard/SCOREBOARD.md` | hand-maintained JSON; core 73 %, cake 51 %, ketoan 65 % at 0.7.4 |
| DX scoreboard (hand-written debt, golden module lines) | `node tools/scoreboard-dx.mjs --check [--app name=path]` | `docs/scoreboard/DX.md`, `dx.json` | |
| Performance budget (UAR-AT-34) | `node tools/do-hieu-nang.mjs --app <dir> [--so-voi <prev>]` | `docs/scoreboard/perf-budget.json` | bootstrap ms, p50/p95, RSS, RSS growth |
| Release integrity | `node tools/kiem-ban-phat-hanh.mjs <folder>` | — | manifest, sums, SBOM |
| Customer-repo check (UAR-AT-30) | `node tools/kiem-repo-khach.mjs <repo> --loi <release folder>` | — | whole-file hash only; edits to a copied file are not caught by check ① |

Not found: a tracked package-count or install-footprint (node_modules / tarball size) metric as a ratcheted number. The release manifest lists per-package sha256; `bizcity-platform` tarball is about 1.45 MB.

## 9. Capability matrix

| Capability | Owner package | Path / symbol | Status | Contract / doc | Tests | Risk / gap |
|---|---|---|---|---|---|---|
| Runner `createServer` | server | `packages/server/src/index.ts:133` | released | ADR-0012 (status "Đề xuất"), docs/uar/20 | `packages/server/test/*`, AT-01… | README: experimental, API may change before 0.9.0; one app per process |
| `migrate`, `installModules`, `uninstallModules` | server / platform | `index.ts:403,438,444`; `core/module-lifecycle.ts:84,162` | released | ADR-0013 | AT matrix | uninstall is soft |
| Lockfile `bizcity_app_lock@1` | server | `lock.ts:74,97` | released (partial vs doc) | docs/uar/20 §2 | AT lock tests | no package integrity, no `configSchema`; no CLI writes the lock |
| Health / readiness | server | `index.ts:299-300` | released | docs/uar/20 | — | no `drain()` / `ready()` |
| SelfFix `core.repair.*`, `bizcity repair` | platform / cli | `inspect/repair-actions.ts`, `cli.mjs:147` | implemented-not-released | ADR-0015, AT-23 | `packages/cli/test/at23-repair.test.mjs` | main only |
| Inspector read actions mounted by Runner | server | `index.ts` `inspectorActions` | implemented-not-released | AT-26 | `packages/server/test/at26-inspector.test.mjs` | AT-26 PARTIAL |
| `defineModule` + manifest | module-sdk | `module-sdk/src/index.ts:114` | released | `bizcity_module@1` | sdk tests | — |
| `defineAction` / `runAction` / `mountActions` | platform | `core/actions.ts:369,455,692` | released | STD-ACT | platform tests | PR #167 open on evidence |
| Auth (JWT, API key), permissions | platform | `core/auth.ts:415` | released | ADR-0011 | T03 checks | login not auto-mounted |
| Tenant isolation (RLS) | platform | `public.bizcity_tenant_visible` | released | — | T03 | app tables must add RLS themselves |
| `defineEntity` | platform | `entity/entity.ts:229` | released | PHASE-005 | golden tests | deep import only; no tarball example |
| `extendEntity` | platform | `entity/entity.ts:700` | released | PHASE-005 | — | not used by the extension template |
| `defineScreen` | platform | `entity/screen.ts:91` | released | PHASE-005 | — | no custom renderer |
| Web shell + slots, `defineWebModule` | web-shell / module-sdk | `web-shell/slots.lock.json`, `module-sdk/web` | partial | ADR-0005 | `T01.slots` | several slots not drawn; no bundler |
| Static front-end mount | — | not found | planned | docs/uar/20 `runner.web.dist` | — | absent |
| CORS | — | not found | planned (claimed) | CLAIMS.md:26 | planned test | preflight 401 bug |
| Registry facade | platform | `core/registry-index.ts:52-167` | released | docs/uar/20 §6 | — | in-memory, no freeze |
| `runner` block in `bizcity.app.json` | — | not found | planned | docs/uar/20 §1 | — | depends on bizcity-platform #69 (not checked) |
| `distribution.onRegister` hook | — | not found | planned | ADR-0012 D7 | — | only `distribution:{id,version,dir}` exists |
| Ports | platform | `core/ports.ts:59,71` | released | R-CORE | — | in-process only |
| External apps + HMAC webhooks | platform | `core/apps.ts` | released | ADR-0011 | — | app must mount; write routes closed list |
| Outbox / peer delivery / sync | platform | `core/peer-delivery.ts`, `core/sync-inbound.ts`, `core/sync/pull.ts` | released | ADR-0003, `bizcity_sync@1` | T06 checks | app must mount |
| Egress neutralisation | platform | `core/egress.ts` | released | — | — | — |
| MCP server | — | not found | planned | docs/uar/00 | — | only `expose.mcp` flag |
| CLI | cli | `packages/cli/src/cli.mjs` | released (repair: not released) | ADR-0014 | cli tests | `validate/plan/build/start` absent; `doctor --tim`, `template` need a checkout |
| Tarball consumer template | templates | `templates/tarball-app/` | released in repo, not in assets | AT-01 | `templates/tarball-app/test/tarball.test.mjs` | pinned to beta.6 |
| Customer extension check | tools | `tools/kiem-repo-khach.mjs` | released in repo, not in assets | AT-30 | — | needs checkout |
| Legacy migration flag | — | not found | planned | docs/uar/30 §4 | — | use `migrations:[{name,dir}]` |
| Trust scoreboard | tools | `tools/trust-scoreboard.mjs` | released in repo | Trust Engine §11 | self | 1 blocker, provisional |
| DB Lean v0 | platform / tools | `db/lean-check.ts`, `tools/kiem-lean.mjs` | released | TE-1 | `T02.lean-v0` | static schema only |
| API surface gate | tools | `tools/api-surface.mjs` | released in repo | docs/uar/30 §1 | AT-10 | — |
| Testing helpers | testing | `packages/testing/src/index.ts` | released | — | — | needs `TEST_DATABASE_URL` |

## 10. Not verified

1. Nothing was executed: no install, build, test, server start or HTTP call.
2. Tarball contents were not unpacked or diffed against the tree; "released" = file unchanged between tag and main per the GitHub compare, plus the manifest package list.
3. Deep import `@bizcity/platform/entity/entity` from a tarball consumer under strict pnpm.
4. pnpm 10/11 behaviour beyond what the template README states.
5. PostgreSQL minimum: README says 15+, CI runs 16; no code-level check found.
6. CORS preflight fix: claimed in CLAIMS, branch not inspected.
7. open-cake, open-ketoan, bizcity-platform (#69) and opensilk-growth repos were not read.
8. All UAR-AT statuses are the repo's self-report of local runs.
9. Trust / scoreboard numbers are the committed copies (trust evidence at commit `c845840002`), not re-measured.
10. `trust-scoreboard.mjs` flags, `scoreboard-dx` values, `perf-budget.json` limits were not read in detail.
11. Whether a private PHASE-007 / internal repo reserves other phase numbers.
