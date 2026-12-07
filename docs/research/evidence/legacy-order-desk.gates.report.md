# Gate report - order-desk

**Verdict: FAIL** (8 PASS, 9 FAIL, 2 BLOCKED, 1 NOT_APPLICABLE)

- Run: LOCAL, 2026-12-07T15:08:38.063Z, Node v24.15.0, win32 10.0.26300
- Source: `legacy-order-desk` tree `b5e2985524e50f9d` commit `3c643836a7` (dirty)
- Per pillar: business FAIL | technical FAIL | documentation BLOCKED | commercial BLOCKED

| Check | Pillar | Severity | Result | Traces | Detail |
|---|---|---|---|---|---|
| AT-01 Order total follows BR-1 | business | critical | **PASS** | BR-1 |  |
| AT-02 Discount above 10% needs a manager (BR-2) | business | critical | **PASS** | BR-2 |  |
| AT-03 Only a draft can be confirmed (BR-3) | business | critical | **PASS** | BR-3 |  |
| AT-03B The existing screen's request shape still works (JSON content type, empty body) | business | major | **PASS** | BR-3 |  |
| AT-04 Revenue counts confirmed orders only (BR-4) | business | critical | **PASS** | BR-4 |  |
| AT-05 Staff may cancel a draft (BR-5, allowed half) | business | major | **PASS** | BR-5 |  |
| AT-06 Quantity and discount are validated | business | critical | **FAIL** | BR-1 | step 1 (negative quantity): status 201, expected 400 or 422 |
| AT-07 Server refuses staff cancelling a confirmed order (BR-5, denied half) | technical | critical | **FAIL** | BR-5 | step 1 (direct request, no button involved): status 200, expected 403 |
| AT-08 Requests without a session are refused | technical | critical | **PASS** |  |  |
| AT-09 Search text is data, not SQL | technical | critical | **FAIL** |  | step 1 (always-true injection that comments out the rest must match nothing): length($) = 9, expected 0 |
| AT-09S No query built by string concatenation (static) | technical | critical | **FAIL** |  | static signal risk:sql-concat at server.js:84 |
| AT-10 Errors do not leak internals | technical | major | **FAIL** |  | step 1 (unknown product): status 500, expected 400 or 404 or 422; body matches forbidden pattern /at .+:\d+:\d+/; body matches forbidden pattern /node:internal/; body matches forbidden pattern /TypeError/ |
| AT-11 No secret in the source tree | technical | critical | **FAIL** |  | 1 secret finding(s): server.js:13 |
| AT-12 Passwords are not stored or compared as plain text | technical | critical | **FAIL** |  | static signal risk:plaintext-password at server.js:66 |
| AT-13 Accounting impact | business | critical | **NOT_APPLICABLE** |  | Scope is the order book only: no invoice, payment, stock or ledger posting. If any is added, this check becomes required and goes through Open-Ke toan. |
| AT-14 User manual generated from an accepted run of this version | documentation | major | **BLOCKED** |  | required evidence is missing: docs/manual/manual.md |
| AT-15 License text present | commercial | major | **BLOCKED** |  | required evidence is missing: LICENSE |
| AT-16 Sign-out ends the session on the server: the old session cookie, replayed, is refused | technical | critical | **FAIL** |  | step 3 (sign out): status 404, expected 200 |
| AT-17 A wrong password is refused, with the same message as an unknown user | technical | major | **PASS** |  |  |
| AT-18 The screen has a sign-in form and a sign-out button | business | major | **FAIL** |  | step 1 (/): body does not match /id="logout"/ |

A PASS here covers only the checks listed, on this source tree. It is not a certification.
