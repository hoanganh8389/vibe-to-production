# Gate report - nodegoat (external, static only)

**Verdict: FAIL** (3 PASS, 2 FAIL, 1 UNKNOWN)

- Run: LOCAL, 2026-12-07T13:25:34.501Z, Node v24.15.0, win32 10.0.26300
- Source: `NodeGoat` tree `9574c375740cd753` commit `c5cb68a708` (dirty)
- Per pillar: business BLOCKED | technical FAIL | documentation PASS | commercial PASS

| Check | Pillar | Severity | Result | Traces | Detail |
|---|---|---|---|---|---|
| EXT-NG-01 No secret or private key committed in the source tree | technical | critical | **FAIL** |  | 6 secret finding(s): app/views/tutorial/a1.html:220, artifacts/cert/server.key:1, config/env/all.js:8, config/env/development.js:6, config/env/test.js:6, test/security/profile-test.js:37 |
| EXT-NG-02 Every state-changing route shows an authorization check (heuristic: a role or admin guard visible in the route block) | technical | major | **FAIL** |  | static signal risk:no-role-check at app/routes/index.js:48, app/routes/index.js:52, app/routes/index.js:56, app/routes/index.js:67 |
| EXT-NG-03 No SQL built by concatenation (does not cover NoSQL $where; see the external results page) | technical | critical | **PASS** |  |  |
| EXT-NG-04 Only an administrator may change an employee's benefit start date | business | critical | **UNKNOWN** |  | expected result has no approver: an expectation copied from the implementation proves nothing |
| EXT-NG-05 A license file names the license | commercial | major | **PASS** |  |  |
| EXT-NG-06 The README tells a newcomer how to install and start the app | documentation | minor | **PASS** |  |  |

A PASS here covers only the checks listed, on this source tree. It is not a certification.
