# Gate report - realworld express (external, static only)

**Verdict: FAIL** (2 PASS, 2 FAIL, 1 BLOCKED, 1 UNKNOWN)

- Run: LOCAL, 2026-12-07T13:57:00.320Z, Node v24.15.0, win32 10.0.26300
- Source: `node-express-realworld-example-app` tree `727c4210f8d585d6` commit `30b68e1e88` (dirty)
- Per pillar: business BLOCKED | technical FAIL | documentation PASS | commercial BLOCKED

| Check | Pillar | Severity | Result | Traces | Detail |
|---|---|---|---|---|---|
| EXT-RW-01 No secret or private key committed in the source tree | technical | critical | **FAIL** |  | 3 secret finding(s): src/app/routes/auth/auth.ts:16, src/app/routes/auth/auth.ts:21, src/app/routes/auth/token.utils.ts:4 |
| EXT-RW-02 Every state-changing route shows an authorization check (heuristic: a role or admin guard visible in the route block) | technical | major | **FAIL** |  | static signal risk:no-role-check at src/app/routes/article/article.controller.ts:71, src/app/routes/article/article.controller.ts:110, src/app/routes/article/article.controller.ts:129, src/app/routes/article/article.controller.ts:170, src/app/routes/article/article.controller.ts:190, src/app/routes/article/article.controller.ts:210, src/app/routes/article/article.controller.ts:230, src/app/routes/auth/auth.controller.ts:14, src/app/routes/auth/auth.controller.ts:61, src/app/routes/profile/profile.controller.ts:34, src/app/routes/profile/profile.controller.ts:54 |
| EXT-RW-03 No SQL built by concatenation | technical | critical | **PASS** |  |  |
| EXT-RW-04 Only the author may update an article | business | critical | **UNKNOWN** |  | expected result has no approver: an expectation copied from the implementation proves nothing |
| EXT-RW-05 A license file names the license (package.json alone does not grant terms to a reader of the source) | commercial | major | **BLOCKED** |  | required evidence is missing: LICENSE |
| EXT-RW-06 The README tells a newcomer how to install and start the app | documentation | minor | **PASS** |  |  |

A PASS here covers only the checks listed, on this source tree. It is not a certification.
