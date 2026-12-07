# Gate report - realworld express (external, http, sandbox)

**Verdict: FAIL** (2 PASS, 2 FAIL)

- Run: LOCAL, 2026-12-07T13:50:48.724Z, Node v24.15.0, win32 10.0.26300
- Source: `node-express-realworld-example-app` tree `727c4210f8d585d6` commit `30b68e1e88` (dirty)
- Per pillar: business FAIL | technical FAIL

| Check | Pillar | Severity | Result | Traces | Detail |
|---|---|---|---|---|---|
| EXT-RW-H1 Another user cannot delete or edit someone's article or delete their comment (RealWorld spec suite errors_authorization.hurl) | business | critical | **FAIL** |  | step 4 (B deletes A's article): errors.article.0 = undefined, expected "forbidden" |
| EXT-RW-H1b Same rule, status only: another user is refused (any 4xx) and the article is left as it was | business | critical | **PASS** |  |  |
| EXT-RW-H2 A token the server did not issue is refused (probe: HS256 token for user id 1, signed with the code's fallback key 'superSecret') | technical | critical | **FAIL** | src/app/routes/auth/auth.ts:16 secret: process.env.JWT_SECRET || 'superSecret' | step 1 (forged token, generated outside the app; valid only if the server still uses the published fallback key): status 200, expected 401 |
| EXT-RW-H3 Control: a request without a token to an endpoint that needs one is refused with 401 | technical | major | **PASS** |  |  |

A PASS here covers only the checks listed, on this source tree. It is not a certification.
