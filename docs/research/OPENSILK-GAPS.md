# OpenSilk gaps found by the adoption PoC

Source: building `examples/order-desk-opensilk` on release `v0.8.0-beta.10` (see `POC-RESULTS.md`). Every row was met in a real run; the "seen at" column says where.

**No row needed a change to the core for the fixture to pass.** The proposals below are inputs for the owners. Nothing here is an approved change, and no Capability Learning case id is assigned: observation ids come from the source repository and case ids from bizcity-platform (CLL standard, R-STD-CLL-3).

The order of preference is the canon's: documentation or skill (CAP-6), pattern (CAP-7), test (CAP-8), minimal extension (CAP-3), and the kernel last (CAP-2).

| # | Gap | Seen at | Handled outside the core by | Minimal change, if any | Suggested class |
|---|---|---|---|---|---|
| G-1 | `pnpm install --ignore-workspace` ignores `blockExoticSubdeps: false`, so release tarballs fail to install (pnpm 11.17) | first install of the example | not using the flag | one sentence in the Runner README and the template README | CAP-6 |
| G-2 | An app on the Runner cannot offer login, define roles or register permissions through `@bizcity/server` or `@bizcity/module-sdk`. The template states apps import only those two packages | `main.mjs`, `access.mjs` import `@bizcity/platform/core/auth-actions`, `core/roles`, `core/auth` | direct dependency on `@bizcity/platform`, the way open-cake pins it | either document the direct dependency as the supported pattern, or re-export `AUTH_ACTIONS`, `registerRoles` and `registerModulePermissions` from one public entry | CAP-6 first; CAP-3 only with a second consumer |
| G-3 | No operation creates the first tenant and its users. The compatibility document forbids writing core tables | `tools/import-legacy.mjs` inserts into `tenants` and `users` | nothing clean: the fixture breaks the rule knowingly | a deploy-time operation next to `migrate` and `installModules` (for example `provisionTenant`), or a documented action for it | CAP-3 candidate, needs Core Admission |
| G-4 | The core writes `data/nhat-ky/kiem-khai-bao/<tenant>/<month>.jsonl` under the working directory at run time | the source digest changed between two runs | `.vtpignore` and `.gitignore` entries | document the path and the variable that moves it; default outside the app root in production | CAP-6, possibly a Failure Ledger entry |
| G-5 | Existing clients that send `content-type: application/json` with an empty body get 400 from the Runner | walkthrough step "confirm", then check AT-03B | a JSON parser registered in an encapsulated scope for the legacy paths only | none | CAP-7 pattern |
| G-6 | No static mount for an existing front end | `legacy-adapter.mjs` | four `GET` routes inside `extend(app)`, same origin, so no CORS | none | CAP-7 pattern |
| G-7 | Write actions require `Idempotency-Key`; an existing screen sends none | `legacy-adapter.mjs` | the adapter makes one key per request. This satisfies the contract and gives the old screen no retry safety | none; the limit belongs in the pattern text | CAP-7 pattern |
| G-8 | Documentation shipped in the tarballs is behind the code: `API.md` describes the open-ketoan era, the tarball template pins beta.6, and the `sideEffects` rule for write actions appears only as a start-up error | reading `node_modules/@bizcity/module-sdk/API.md`; module install error | reading the type declarations | refresh `API.md`, bump the template pin in the release step | CAP-6 |
| G-9 | Two ways to store module data are described (`mod_<key>` schema through `ctx.data.module`, or public tables with a tenant policy through `ctx.data.tx`) without saying which one an independent app should use | writing the migration | following the tarball template (public tables + policy) | one paragraph in the SDK guide | CAP-6 |
| G-10 | The core is GPL-2.0-or-later. An adopted app that links it is distributed under compatible terms | `examples/order-desk-opensilk/LICENSE` | stating it in the example and in the commercial reference | an owner decision on how commercial distribution of adopted apps is meant to work | owner decision, not a code gap |
| G-11 | `bizcity_conformance_report@1` accepts only eight platform tool names and `SC-` check ids; CLL accepts observations only from repositories that pin the core | audit of bizcity-platform | VTP keeps its own draft report schema (`vtp_gate_report@0`) and files nothing | a platform pull request if VTP reports should become conformance reports; observations filed from a consumer repository | platform owner decision |

## Not gaps (checked, works as released)

- Independent repository installs the core from release tarballs and runs through the Runner without copying core files.
- `extend(app)` is enough to keep an existing screen and its HTTP contract.
- Roles and permissions declared as data are enforced before handlers run.
- Module code hash is recorded at install; a silent change is refused under the production policy.
- Every write produced an audit row with no app code.
- A legacy migration source and a one-off import keep ids and codes.

## Not tested

Tenant isolation under a non-privileged role, upgrade from an earlier release, restore, the registry snapshot and diff as an input to VTP, lock generation and verification, out-of-process services (webhooks, sync), and the financial path.
