# Ecosystem audit (VTP-00 / P047-00)

Read on 2026-12-07 from clean shallow clones at the commits below. Method: static reading plus the repositories' own tests where they run without an install. Full reports with `path:line` citations are in `raw/`. Status words: `released` (in the latest release assets), `main-only`, `partial`, `planned` (documents only), `unknown`.

## Pins

| Repository | Commit | Latest release | License |
|---|---|---|---|
| open-silk | `9ac73ea35c` | `v0.8.0-beta.10` (pre-release; main is 14 commits ahead) | GPL-2.0-or-later |
| clone-everything | `e557ae3a9c` | none | MIT |
| bizcity-platform | `f2f5ff5627` | `v0.2.0` (older than LDT, FL, CLL, APP-LOCK) | GPL-2.0-or-later |
| open-ketoan | `e4758069b1` | `v0.2.0` (evidence files only, no packages) | GPL-2.0-or-later |
| bizcity-open-setup | `acea1014e7` | none | GPL-2.0-or-later |
| opensilk-benchmarks | `b3f1cc81d5` | none | MIT |
| opensilk-skills | `ebe8792ae1` | none | MIT |
| excel-to-anything | `6af9bba739` | `v0.2.0` | MIT |
| screenshot-to-anything | `8c015f9e48` | `v0.1.0` | MIT |
| open-cake | `b0d6296af1` | `v0.1.0` (pre-release) | GPL-2.0-or-later |
| open-kiot | `99c44541e7` | none | GPL-2.0-or-later |
| opensilk-growth | `d7ebc85009` | none | MIT |

`hoanganh8389/vibe-to-production` did not exist on GitHub at the time of the audit.

## Reuse matrix

| Capability VTP needs | Owner | Where | Status | VTP decision |
|---|---|---|---|---|
| BusinessSpec contract | clone-everything | `contracts/business-spec.schema.json` (`clone_everything_spec@2`) | on main, not on npm | **Reuse as is.** VTP writes a business document and calls `clone-everything check` and `spec`. Proven on the fixture |
| Repo provenance for a spec | nobody | spec traceability is `{id, section, line}` of the document only | absent | **Sidecar** `vtp_traceability@0`, the same pattern as `excel_traceability@1` and `s2a_traceability@1` |
| "Clone a repository" instruction | clone-everything | `skills/clone-everything/references/clone-repo.md` | instruction only; tells the agent to skip the UI and copy no file | **Do not compete.** VTP owns inventory, the keep-or-replace decision and the gates, then hands the recompose route to that skill |
| Excel and screenshot intake | excel-to-anything, screenshot-to-anything | their own gates and sidecars | released | **Reuse.** VTP adds no second intake. HTML intake exists nowhere |
| App runner | open-silk | `packages/server` `createServer`, `migrate`, `installModules` | released, marked experimental | **Reuse.** Proven from release tarballs |
| Module SDK | open-silk | `packages/module-sdk` `defineModule`, `defineAction` | released | **Reuse.** `defineEntity` is not exported by the SDK |
| Login, roles, permissions for a Runner app | open-silk | `packages/platform/src/core/{auth-actions,roles,auth}` | released, not in the public entry | reuse through a direct dependency; gap G-2 |
| Existing screen on the Runner | open-silk | `extend(app)` hook; no static mount, no CORS option | released | pattern outside the core; gaps G-5, G-6 |
| Out-of-process service connection | open-silk | HMAC webhooks from the outbox, sync inbound and pull; ports are in-process; no MCP server | released, app must mount | not tested in this round |
| Read-only registry | open-silk | `registry-index.ts`: 17 kinds, snapshot, digest, diff; `GET /api/v1/meta/registry` needs `devtools:read` | released | reuse later for structural drift; it does not prove behaviour |
| App lock | open-silk + bizcity-platform | `computeLock` / `verifyLock` in the Runner; APP-LOCK standard is `0.1.0-draft`, no `bizcity.lock.json` anywhere | partial | do not invent a second lock; not used yet |
| Conformance report | bizcity-platform | `schema/spine/conformance-report.schema.json`, tool enum of eight platform tools, check ids `SC-…` | closed to outside tools | VTP keeps a draft report (`vtp_gate_report@0`); converting it needs a platform pull request (G-11) |
| Delivery and acceptance format | bizcity-platform | `bizcity_delivery@1` (accepted): `NT-` slips, seven status words, `BAN-GIAO.md` with seven sections | standard, checker in the platform repo only | **Reuse** for handoffs. Only the using department signs "passed"; a tool never does |
| Testing rules | bizcity-platform | `bizcity_testing@1` (accepted): SKIP is not PASS, label LOCAL when Actions cannot run | standard | **Reuse** |
| Failure Ledger | bizcity-platform canon (adopted), ledger in `open-silk/docs/LOI-DA-GAP.md` | no machine schema | adopted | file defects there through the owning lane |
| Capability Learning | bizcity-platform | `BIZCITY-CAPABILITY-LEARNING-v1` 1.0.0; scope is repositories that pin the core | standard | VTP itself is out of scope; findings stay local until an owner files them |
| Lean Dual Trust canon | bizcity-platform | `docs/canon/LEAN-DUAL-TRUST-CANON.md` | `proposed-for-repository-adoption` | follow it as direction; do not cite it as adopted law |
| Adoption Scoreboard | bizcity-platform | `0.1.0-draft`, 59 metrics; a new metric needs an ADR | draft | map VTP measures to existing ids before proposing any |
| Accounting entry point | open-ketoan | HTTP `bizcity_ledger_intake@1`; `@ketoan/ledger-port` is in-process; packages private | main only | use only when a scope has accounting impact; none yet |
| Deployment, backup, restore | bizcity-open-setup | a relay to open-ketoan provisioning and a few scripts; no restore, no generic deploy | early | VTP builds no deploy engine and claims none |
| Benchmark publication | opensilk-benchmarks | task = `TASK.md` + `PROMPT.md` + `acceptance.mjs`; 5 passing runs per arm for a comparison; zero results recorded | ready, empty | VTP's PoC is one run per arm: it does not qualify and is kept in this repository |
| Repo listing and README blocks | opensilk-growth | `registry/repositories.json`, generated README blocks, claims policy | active | register before publishing; not done yet |

## What the audit changed in the plan

1. **No VTP spec.** The brief asked whether a repository can become a BusinessSpec. It can today, through a business document, with the existing CLI. What was missing is provenance and evidence status, and those fit a sidecar.
2. **No conformance report from VTP yet.** The schema is closed; pretending otherwise would produce invalid files.
3. **No CLL filing by VTP.** Scope excludes it and agents may not assign or approve cases.
4. **The in-ecosystem controls are not UAR consumers.** open-cake and open-kiot assemble their own server over the core tarballs. The only UAR-in-own-repo reference is `templates/tarball-app`, so the PoC started from it.
5. **License matters for the commercial pillar.** MIT tooling, GPL core: an adopted app inherits copyleft (G-10).

## Could not verify

Any CI result; tarball contents against the tag (inferred from the manifest and the compare); the sibling tools' full test suites (they need an install); whether anything is published on JSR; the open-ketoan diff between `v0.2.0` and main; tenant isolation and upgrade behaviour of the core.
