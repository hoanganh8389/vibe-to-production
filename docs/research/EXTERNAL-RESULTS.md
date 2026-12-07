# External apps: audit and static gates

<!-- [2026-12-07 Johnny Chu - Chu Hoàng Anh] VTP bước 3 kế hoạch thu hẹp: app thật ngoài hệ sinh thái, chỉ audit và cổng -->

First run of VTP on code it was not written against. Two public apps, cloned read-only. **Their code was never run, installed or imported.** All results are LOCAL (Windows 11, Node v24.15.0) on 2026-12-07.

| App | Source | License | Why this one |
|---|---|---|---|
| RealWorld Express API | `gothinkster/node-express-realworld-example-app` at `30b68e1` | `MIT` in `package.json`, no LICENSE file | a small, ordinary API (TypeScript, Express, Prisma) |
| NodeGoat | `OWASP/NodeGoat` at `c5cb68a` | Apache-2.0 | its vulnerabilities are public and marked in the code, so detection can be scored against an answer key |

Re-run: clone both into `../vtp-ref/external/` next to this repository, then `node scripts/vtp.mjs audit <clone>` and `node scripts/vtp.mjs gate docs/research/external/<app>/gates.json`. Reports: `docs/research/evidence/external-*/gates.report.{md,json}`.

## 1. Bugs found in VTP, and fixed

The first audit was wrong in three ways. Each fix ships with a negative test (`routes: multi-line calls count, …` in `tests/vtp.test.mjs`).

| Bug | Where it showed | Before | After |
|---|---|---|---|
| A route call split after `(` was not read | RealWorld | 8 of 20 routes | 20 of 20 |
| Routes inside comments and inside HTML pages counted as live | NodeGoat: the commented "Fix for A7" block, tutorial pages | 27 routes, 7 of them not live | 20 live routes |
| An `isAdmin` middleware on the route line did not count as a guard | NodeGoat | the real A7 route (`app/routes/index.js:56`) not flagged; the commented fix (line 59) flagged | line 56 flagged, line 59 gone |

Risk rules now read code with comments blanked. Tables and `// rule` comments are still read from the original text.

## 2. NodeGoat: detection against the answer key

Each row was checked in the source: the vulnerable line is live, and its fix sits in a comment.

| OWASP item | Live code | VTP |
|---|---|---|
| A1 server-side JS injection | `app/routes/contributions.js:32` `eval(req.body.preTax)` | **missed**: no rule |
| A1 NoSQL injection | `app/data/allocations-dao.js:78` `$where` with `${threshold}` | **missed**: the SQL rule only covers SQL |
| A2 plaintext password | `app/data/user-dao.js:25` stores `password` as received | **missed**: the rule only catches a comparison |
| A3 XSS | `server.js:136` `autoescape: false` | **missed**: no rule |
| A4 insecure direct object reference | `app/routes/allocations.js:17` `userId` from `req.params` | **missed**: no rule |
| A6 hard-coded secrets, private key | `config/env/*.js`, `artifacts/cert/server.key:1` | **found** (6 findings, values redacted) |
| A7 missing function-level access control | `app/routes/index.js:56` | **found**, only after the fix in §1 |
| A8 CSRF | `csurf` commented out in `server.js` | **missed**: no rule |
| A10 open redirect | `app/routes/index.js:72` `res.redirect(req.query.url)` | **missed**: no rule |
| A9 vulnerable components | `package.json` | out of scope: no dependency scanner (see TOOL-DECISIONS) |

**Static detection: 2 of 9 in scope.** VTP's risk rules were written against one fixture. They cannot be presented as a security scan.

## 3. Precision of the authorization heuristic

`risk:no-role-check` flags a write route when no role or admin guard is visible in its own block.

| App | Flags | Real problems | Why the rest are wrong |
|---|---|---|---|
| NodeGoat | 4 | 1 (`/benefits`, A7) | `/profile`, `/contributions` and `/memos` act on the signed-in user's own data |
| RealWorld | 11 | 0 | ownership is enforced in the service layer (`article.service.ts`: `author.id !== id` ⇒ 403), which is another file; follow, favorite and sign-up need no role |

1 real problem in 15 flags. The heuristic only points a reviewer at routes to check. A gate that fails on it fails for the wrong reason: EXT-RW-02 fails although RealWorld enforces ownership.

## 4. Gate results

| App | Technical | Business | Commercial | Documentation | Verdict |
|---|---|---|---|---|---|
| NodeGoat | FAIL: secrets (critical), authorization flag | UNKNOWN: no approver for "only an administrator changes benefits" | PASS: Apache-2.0 LICENSE | PASS | **FAIL** |
| RealWorld | FAIL: authorization flag (false positive, §3); after §6c also the fallback signing key (true) | UNKNOWN: no approver for "only the author updates an article" | BLOCKED: no LICENSE file | PASS | **BLOCKED**, then **FAIL** after §6c |

The fail-closed design held. No business rule passed without a named approver, and a missing license file is BLOCKED, not PASS. No HTTP check ran because the apps were not started.

## 5. What this run says about VTP

1. The **intake** carried over to unseen code for stack and license, and no secret value reached a report. Secret detection did **not** fully carry over. It caught NodeGoat's config secrets, but it missed RealWorld's fallback signing key (`process.env.JWT_SECRET || 'superSecret'`, `src/app/routes/auth/auth.ts:16`), which the HTTP run in §6b shows is exploitable. The first version of this page called secret detection "right"; that was wrong.
2. **Route extraction** carried over only after the fixes in §1, and only for Express-style code.
3. **Static risk rules** do not carry over (§2, §3). Do not grow them into a scanner. Wrap a pinned external scanner as a `command` check (TOOL-DECISIONS), and keep VTP's own rules as review pointers.
4. The **business pillar** cannot move without the app's owner. On an external app, that is the person who must approve expectations.

## 6. HTTP checks for NodeGoat (ready, not run)

`docs/research/external/nodegoat/gates-http.json` holds one control check and three OWASP items:

| Check | What it tests |
|---|---|
| H0 | control: the administrator opens the benefits page, so the setup works |
| H1 | A7: a non-administrator cannot change another employee's benefit date |
| H2 | A10: no redirect to a URL taken from the query string |
| H3 | A3: a memo is shown escaped |

The expected results come from NodeGoat's own published fixes, not from the running app. `sandbox.compose.yml` binds the app to `127.0.0.1:4410` only.

Three things were added to the gate runner for this, each with a test:

- form-encoded bodies;
- header expectations (`headers: { location: { not_match } }`);
- an expected result for the login itself. NodeGoat answers a failed login with 200, which the runner used to count as signed in.

Run with the app down: all four checks are BLOCKED (`ECONNREFUSED`), verdict BLOCKED. Starting the container was first refused by the session's permission check. The owner then approved the run ("cho chạy NodeGoat", 2026-12-07).

### Run in the sandbox (2026-12-07, LOCAL, Docker, `127.0.0.1:4410` only)

| Check | Result | Evidence |
|---|---|---|
| H0 control: the administrator signs in and opens benefits | PASS | the setup works, so the failures below are the app's |
| H1 A7 | **FAIL** | `user1` posted a new date for user 3 and got 200. Signed in as admin, the date `2030-01-01` then appears on the benefits page: the change was written |
| H2 A10 | **FAIL** | `Location: https://vtp-probe.invalid/`, taken from the query string |
| H3 memo shown escaped | PASS | memos go through `marked` with `sanitize: true`, which is live code |
| H4 A3 stored XSS on the profile | **FAIL** | the last name `"><i id="vtp-probe4">` comes back as markup |

Verdict **FAIL**. Report: `evidence/external-nodegoat-http/gates-http.report.{md,json}`.

**A mistake made and corrected in this run.** The first A3 check (H3) targeted memos. It passed, which contradicted the answer key. Reading the code showed that memos are sanitized and that OWASP places A3 on the profile form. H3 is kept, and labelled as not being the A3 site. H4 tests the right place. Without the answer key, H3's PASS would have been reported as "no XSS".

### Second sandbox run: A1, A4, A8 (2026-12-07, fresh database, two identical runs)

| Check | Result | Evidence |
|---|---|---|
| H5 A4, direct object reference | **FAIL** | its control step passes (user1 sees "Asset Allocations for John"). `/allocations/3` then shows "Asset Allocations for Will" to user1 |
| H6 A1, NoSQL injection | **FAIL** | probe `threshold=1';return 1 == '1` on user1's own id returns Will's and Node Goat's allocations as well. Because the probe uses the user's own id, A4 cannot explain the leak |
| H7 A1, server-side JS injection | **FAIL** | `preTax=1+1` is stored and shown as `2 %`. The seed has no contribution data (the page defaults to 0), so `2` can only come from evaluation. The probe is arithmetic only |
| H8 A8, CSRF | **FAIL** | a profile post without a token is answered 200, and the new last name is saved (checked by reading the profile back) |

**A second mistake, found and fixed.** In the first run of H5, its control step failed. The cause was H4, which renamed user1 before H5 ran: the checks shared state. H4 now keeps the first name. The run was repeated on a fresh database (`down -v`, then up), twice, with identical results. A control step that fails stops a check before its real step, which is why this showed up as "setup wrong" and not as a false "A4 present".

**NodeGoat answer key, all passes combined:**

| | Static (VTP rules) | HTTP (sandbox) |
|---|---|---|
| A1 eval | missed | found (H7) |
| A1 NoSQL `$where` | missed | found (H6) |
| A2 plaintext password | missed | not testable over HTTP: storage is not visible to a client |
| A3 stored XSS | missed | found (H4), after the misplaced H3 |
| A4 direct object reference | missed | found (H5) |
| A6 committed secrets | found | — |
| A7 function-level access | found after the route fixes | found (H1), data change confirmed |
| A8 CSRF | missed | found (H8), data change confirmed |
| A10 open redirect | missed | found (H2) |

Static: 2 of 9. HTTP: 7 of 8 testable. Together: 8 of 9. The missing one is A2; A9 (dependencies) is out of scope. Every HTTP check was written with the answer key at hand. Without it, H3 would have reported "no XSS".

Lesson for the business pillar: a check proves only the path it exercises. Choosing the path needs the app's owner or a published answer key, not a guess.

Clean-up: `docker compose … down -v` removed the containers, network and volumes. The built image (`vtp-nodegoat-web`) and `mongo:4.4` remain in the local Docker image store.

## 6b. HTTP checks for RealWorld (run 2026-12-07, LOCAL, Docker, `127.0.0.1:4420` only)

`docs/research/external/realworld/sandbox.compose.yml` builds the app from the clone with a throwaway PostgreSQL 16. `JWT_SECRET` is left unset, as the README leaves it (it lists only `DATABASE_URL` and `NODE_ENV`).

Expected results come from the public RealWorld spec (`gothinkster/realworld` at `4248dbe`). H1 copies the steps of the spec's own suite, `specs/api/hurl/errors_authorization.hurl`.

| Check | Result | Evidence |
|---|---|---|
| H3 control: no token ⇒ 401 | PASS | the auth middleware is active |
| H1 spec suite: another user deletes or edits A's article, or deletes A's comment | **FAIL** | the app answers 403, but with `{"message": "You are not authorized to delete this article"}` where the spec requires `{"errors": {"article": ["forbidden"]}}`. This is a contract mismatch, not a hole |
| H1b same rule, status only: refused and article unchanged | PASS | ownership is enforced |
| H2 a token signed with the code's fallback key `superSecret` is refused | **FAIL** | an HS256 token for user id 1, made outside the app, returned 200. The user returned is the first registered user, and the response includes a fresh valid token. Anyone who reads the source can sign in as any user of a deployment that follows the README |

Verdict **FAIL**. Two identical runs. Report: `evidence/external-realworld-http/gates-http.report.{md,json}`.

What this changes in the earlier sections:

- §3 stands. The 11 authorization flags were false positives: H1b shows ownership is enforced.
- The serious problem was not in any static rule's sights. The intake passed it (EXT-RW-01 PASS), and the authorization heuristic pointed elsewhere. It was found by reading the auth code while writing the HTTP checks.
- The H2 probe is safe only against a deployment that never set `JWT_SECRET`. The token is in `gates-http.json` on purpose: it is worthless anywhere the key was set.

Gate runner additions for this run, each with a test (`npm test` 17/17): templates in headers (`Authorization: Token {{token_a}}`) and a fresh `{{run_id}}` per check.

Clean-up: `down -v` removed the containers, network and database volume. The built image remains in the local Docker image store.

## 6c. New intake rule: `fallback-secret`

The rule catches a secret-named setting read from the environment with a literal fallback: `process.env.X_SECRET || 'v'`, `?? 'v'`, `?: 'v'`, `or 'v'`, and `environ.get('X_KEY', 'v')` / `getenv('X_TOKEN', 'v')`. Its test has three positive cases and four negative ones (`PORT`, `API_URL`, an empty fallback, a list of variable names). It also checks that the fingerprint hashes the value and that the value never leaves the intake.

Measured on six repositories, read-only, LOCAL:

| Repository | Hits | Classification |
|---|---|---|
| RealWorld `30b68e1` | 3 | true: the exploited key (§6b) at `auth.ts:16`, `auth.ts:21`, `token.utils.ts:4` |
| open-ketoan | 1 | true, intended: its own "bad repo" conformance fixture for a default secret |
| open-cake | 1 | true by the rule, inside a test file (test credentials for S3 storage) |
| NodeGoat, open-silk, bizcity-open-setup | 0 | — |

The first version of the rule had one false positive (open-silk `packages/cli/test/at23-repair.test.mjs:32`, a list of variable names). It is fixed and covered by a test. The first version also hashed the operator instead of the value; that is fixed and tested as well.

With the rule, RealWorld's static gate goes from BLOCKED to FAIL: EXT-RW-01 now reports the three fallback keys. Six repositories are a small sample. These numbers say the rule is usable, not that it is complete.

## 6d. Isolating checks (after the H4/H5 mistake)

Three additions to the gate runner, each with a test (`npm test` 20/20):

- `reset` runs a command before every `http` or `command` check. For NodeGoat it is the app's own seed script inside the sandbox: `docker exec vtp-nodegoat-web-1 node artifacts/db-reset.js`. A failed reset makes the check BLOCKED.
- `--order reverse` runs the checks backwards. Reports stay in declared order, so two runs compare line by line.
- `control: true` on a step: when it fails, the check is BLOCKED, not FAIL.

The third addition came from measuring the first two. The earlier mistake was reproduced in a scratch copy (H4 renaming user1). Without `control`, H5 was FAIL in both orders and only the failing step differed, so comparing statuses did **not** show the dependence:

| H4 bug reproduced | Forward | Reverse |
|---|---|---|
| no reset, before `control` | FAIL at step 1 | FAIL at step 2 |
| no reset, with `control` | **BLOCKED** | FAIL at step 2 |
| with reset | FAIL at step 2 | FAIL at step 2 |

On the real gate, with reset, forward and reverse match on all 9 checks: same status, same step. The reset also had one bug of its own. The first version used a synchronous child process, which froze the test server running in the same process. It is now asynchronous.

## 6e. `vtp compare`

`vtp compare a.report.json b.report.json` compares two gate reports check by check, on status and deciding step (`failed_step`, now written by the gate). It exits 1 when any check differs. Test: `compare: two reports differ …`.

On the fixture (LOCAL, fresh reports):

- Legacy against hardened: 9 checks differ. Seven are the planted defects (AT-06, 07, 09, 09S, 10, 11, 12). AT-14 and AT-15 are BLOCKED on the legacy app because it has no manual and no LICENSE.
- Hardened against OpenSilk recompose: same on all 17 checks.

**A mistake on the way.** The first comparison read stale reports from an earlier run: `examples/<app>/.vtp/`, while the gate command wrote to `examples/<app>/vtp/.vtp/`. That comparison said "same" while the fresh OpenSilk run was BLOCKED. It was BLOCKED only because the database harness variable `ORDER_DESK_PG_ADMIN_URL` was not set in this shell.

The cause was a real inconsistency: the README, the skill and the passport all read `<app>/.vtp/`. The gate's default output now follows them (`<target>/.vtp`), with a test. External gates in this page use `--out` and are not affected.

### Stale reports are refused

Before comparing, `compare` recomputes each report's source tree digest. The gate now records which paths it excluded (`source.exclude`), so the recomputed digest matches.

- If the source changed since the run, or cannot be located, `compare` exits 2.
- `--allow-stale yes` overrides this, and the comparison must then say so wherever it is used.
- The report holds only the folder name, never an absolute path. The source is found through the `<source>/.vtp/` convention (the name must match), or given with `--source-a` / `--source-b`.

Measured:

- Fixture reports next to their source: fresh, compared.
- The NodeGoat reports in `docs/research/evidence/`: source unknown, refused. With `--source-a/-b` pointing at the clone: fresh, and forward and reverse are the same.

The test for this was written together with the code. It was not first seen failing on the old code; the old `compare` never returned 2, so it could not have passed.

## 6f. Fixing the RealWorld JWT key (owner request, 2026-12-07)

The fix is `docs/research/external/realworld/fix-jwt-secret.patch`: one new file reads `JWT_SECRET`, refuses a missing key or one under 32 characters, and the two places that had `|| 'superSecret'` use it. The clone is not changed: `sandbox-fixed.compose.yml` applies the patch at build time, checks that `superSecret` is gone from `src`, and takes the key from the shell (`RW_JWT_SECRET`), never from a file.

Run on 2026-12-07, LOCAL, Docker, `127.0.0.1:4421` only. Gate file `gates-http-fixed.json` = the same checks as §6b plus two start-up checks. Reports in `docs/research/evidence/external-realworld-http-fixed/`.

| Check | Before (§6b) | After the patch |
|---|---|---|
| H1 authorization, spec suite | FAIL (error body shape) | FAIL, same step: not related to the key |
| H1b authorization, status only | PASS | PASS |
| **H2 forged token for user 1** | **FAIL (accepted)** | **PASS (401)** |
| H3 control, no token | PASS | PASS |
| H4 no `JWT_SECRET`: refuses to start, says why | not checked | PASS |
| H5 `JWT_SECRET=superSecret` (short): refused the same way | not checked | PASS |

Limits:

- H2 discriminates only because user 1 exists: H1 runs first on a fresh database and creates it. On the unpatched app the same token was accepted.
- The static `fallback-secret` check was not rerun on the patched tree, because the patch is applied inside the image. The build step `! grep -rn "superSecret" src` is the evidence that the literal is gone.
- On Windows the clone was checked out with CRLF line ends; the patch is LF. The build normalizes both before patching. This is noted because a patch that silently fails to apply would leave the hole.
- Not sent upstream. That is the owner's decision.

## 7. Not done

- Nothing open from this round. Pending owner decisions are in `docs/handoff/BAN-GIAO.md`.
- Lowering the severity of secrets found in test files, or labelling them. Today a test credential is reported as critical, like any other.
- Reporting H2 to the RealWorld maintainers. It is a public example app, and this is the owner's decision.
- Provenance, adoption plan, manual and passport for these apps: they need an owner.
- PHP, Python and front-end-only apps.
