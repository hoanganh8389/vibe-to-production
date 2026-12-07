# PoC results: harden in place versus recompose on OpenSilk

Date 2026-12-07. Every result here is a **LOCAL** run on one machine (Windows 11, Node v24.15.0, pnpm 11.17.0, PostgreSQL 16 in Docker). Nothing ran in CI. The source app is a **synthetic fixture** written for this test; it is not evidence that community apps can be adopted.

## 1. What was compared

| | Source | Branch A: preserve | Branch B: recompose |
|---|---|---|---|
| Folder | `examples/legacy-order-desk` | `examples/order-desk-preserve` | `examples/order-desk-opensilk` |
| Stack | Node `http` + SQLite, no dependency | same | OpenSilk core `v0.8.0-beta.10` release tarballs (Runner + module SDK), PostgreSQL |
| Screen (`public/`) | original | unchanged until 2026-12-07, then the default sign-in / sign-out screen | same file as preserve |

Both branches start from the same source, the same approved rule table (BR-1…BR-5), the same gate file (17 checks; 20 since AT-16…18 were added on 2026-12-07) and the same UI walkthrough. The gate file and the walkthrough are identical in the two branches except for the service start command and port.

The source has six planted defects (answer key: `examples/legacy-order-desk/FIXTURE-DEFECTS.md`, excluded from the audit by `.vtpignore`).

## 2. Gate results

Command: `node scripts/vtp.mjs gate examples/<app>/vtp/gates.json --allow-run yes`

| Check group | Source | A: preserve | B: recompose |
|---|---|---|---|
| Correct business rules (AT-01…05, 03B, 08) | 7 PASS | 7 PASS | 7 PASS |
| Planted defects (AT-06, 07, 09, 09S, 10, 11, 12) | 7 FAIL | 7 PASS | 7 PASS |
| Accounting (AT-13) | NOT_APPLICABLE, reason recorded | same | same |
| Manual from an accepted run (AT-14) | BLOCKED | PASS | PASS |
| License text (AT-15) | BLOCKED | PASS | PASS |
| Sign-in / sign-out (AT-16…18, added 2026-12-07) | not run | 3 PASS | 3 PASS |
| **Verdict** | **FAIL** | **PASS** (19 PASS, 1 N/A) | **PASS** (19 PASS, 1 N/A) |

The walkthrough (`vtp docs`) produced the same two flows and five real screenshots on both branches.

## 3. What each branch cost and kept

| Measure | A: preserve | B: recompose |
|---|---|---|
| Screen files changed | 0 of 3 | 0 of 3 |
| Business rules kept | 5 of 5, in place | 5 of 5: formula copied as a pure function, the rest re-expressed as action code |
| Server code | 1 file edited: +47 / −14 lines (132 → 161 lines) | 132 lines retired; 196 new lines (module and rules 104, legacy adapter 48, roles 20, bootstrap 24) |
| Schema and data | same file, same ids; passwords converted in place at start | new migration (27 lines) + one-off import tool (50 lines); 10 of 10 reconciliation checks equal (counts, id and code set, totals, status counts) on a 6-order legacy file |
| Runtime dependencies | 0 | 96 packages, 59 MB installed |
| Database | 1 SQLite file, 5 tables | PostgreSQL server; 4 app tables + 47 core tables after 24 migrations |
| License of the result | MIT (author's choice) | GPL-2.0-or-later, because it links the core |
| Fresh start to ready, test harness | about 1 s | about 8 s (create database, migrate, install module, import, start) |

What branch B received from the core without app code, observed in this run:

- token sessions, password hashing and login throttling (`core.auth.login`);
- permission check before a handler runs (`permission` on the action);
- row level security policies on the app tables (declared in the migration; isolation between tenants was **not** tested here);
- an audit row for every write: 24 rows in `audit_logs` after one gate run (12 logins, 6 creates, 3 confirms, 3 cancels);
- input validation from the action schema (AT-06 passed with no hand-written validation);
- refusal to start a module whose code changed without a version bump (`MODULE_IMMUTABLE`, met once during the build);
- health and readiness endpoints, request ids in error answers.

Branch A wrote the first five of these by hand (61 changed lines) and has no audit trail.

## 4. Friction met on branch B

Each row is something that failed or surprised once before the branch passed. Details and proposed handling: `OPENSILK-GAPS.md`.

| # | What happened | Resolved by |
|---|---|---|
| 1 | `pnpm install --ignore-workspace` refused the release tarballs (`ERR_PNPM_EXOTIC_SUBDEP`) | installing without the flag |
| 2 | No login, role or permission registration through `@bizcity/server` or `@bizcity/module-sdk` | adding `@bizcity/platform` as a direct dependency and importing three deep paths |
| 3 | No operation to create the first tenant and users | the import tool writes `tenants` and `users` directly, which the UAR compatibility document forbids |
| 4 | A write action without `sideEffects` stops module install; the shipped API guide does not mention it | reading the error |
| 5 | The old screen posts `content-type: application/json` with an empty body; the Runner answers 400 | a tolerant JSON parser scoped to the legacy routes only |
| 6 | The core writes a journal under `data/` in the working directory, so the source tree changed between runs | excluding `data/` from the source identity |

Friction on branch A: none in the app. One false positive of this repository's own static check (a column named `password` was read as plain-text storage) was fixed in the tool.

## 5. Quality of the audit tooling on this fixture

| | Count |
|---|---|
| Planted defects | 6 |
| Found by the final gate | 6 |
| Missed by the first version of the gate | 1: the first SQL injection probe returned no rows and passed. The static signal for the same line was present. The probe was rewritten and a static check added (AT-09S). |
| False positives of static signals | 2: `risk:no-role-check` on the confirm route (any signed-in user may confirm; the gate decides, not the signal) and the `password` column case above |
| Parity defect found by the walkthrough but not by the API gate | 1 (friction row 5). It became check AT-03B in all three gate files. |

One fixture is far too small a sample for a detection rate. These are the raw counts.

## 6. Not measured, not done

- **Time, tokens and cost per branch.** Both branches were built by one agent in one session, A before B, with no per-branch metering. Any figure would be invented.
- **Upgrade rehearsal** from an earlier core release, **backup and restore**, **rollback**.
- **Tenant isolation** and behaviour under a non-privileged database role. The test database user is a superuser; readiness reports `role: warn`.
- **Concurrency**, load, accessibility.
- **A real application** from outside the ecosystem, a PHP or Python service (fixture C), and an in-ecosystem control (fixture D).
- **Financial gate**: no accounting impact in scope, so nothing went through Open-Kế toán.
- **CI**: none.

## 7. Reading

For this scope (one shop, two roles, no accounting) hardening in place is the cheaper correct answer, and the adoption plan in the fixture says so. Recomposing is viable, keeps the screen untouched and all rules intact, and passes the same gates. It pays off when the app needs what the core already has: a second tenant, an audit trail, API keys, documents with numbering and approval, accounting through Open-Kế toán. The cost is a database server, 96 packages, a copyleft license and six rough edges, none of which needed a change to the core.

## 8. Reproduce

```bash
npm install
npm test                                    # 14 self-tests, no database needed
node scripts/vtp.mjs audit examples/legacy-order-desk
node scripts/vtp.mjs gate  examples/legacy-order-desk/vtp/gates.json --allow-run yes     # FAIL, by design
node scripts/vtp.mjs gate  examples/order-desk-preserve/vtp/gates.json --allow-run yes   # PASS

# branch B needs PostgreSQL 15+ and a URL allowed to create throw-away databases
docker run -d --name vtp-pg -e POSTGRES_USER=vtp -e POSTGRES_PASSWORD=vtp -p 127.0.0.1:55610:5432 postgres:16-alpine
export ORDER_DESK_PG_ADMIN_URL=postgres://vtp:vtp@127.0.0.1:55610/postgres
(cd examples/order-desk-opensilk && pnpm install)
node scripts/vtp.mjs gate examples/order-desk-opensilk/vtp/gates.json --allow-run yes    # PASS
```
