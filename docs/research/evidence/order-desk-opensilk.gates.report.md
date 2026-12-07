# Gate report - order-desk (recompose on OpenSilk v0.8.0-beta.10)

**Verdict: PASS** (19 PASS, 1 NOT_APPLICABLE)

- Run: LOCAL, 2026-12-07T15:05:20.756Z, Node v24.15.0, win32 10.0.26300
- Source: `order-desk-opensilk` tree `69550af1beccec8f` commit `6fd47119b1` (dirty)
- Per pillar: business PASS | technical PASS | documentation PASS | commercial PASS

| Check | Pillar | Severity | Result | Traces | Detail |
|---|---|---|---|---|---|
| AT-01 Order total follows BR-1 | business | critical | **PASS** | BR-1 |  |
| AT-02 Discount above 10% needs a manager (BR-2) | business | critical | **PASS** | BR-2 |  |
| AT-03 Only a draft can be confirmed (BR-3) | business | critical | **PASS** | BR-3 |  |
| AT-03B The existing screen's request shape still works (JSON content type, empty body) | business | major | **PASS** | BR-3 |  |
| AT-04 Revenue counts confirmed orders only (BR-4) | business | critical | **PASS** | BR-4 |  |
| AT-05 Staff may cancel a draft (BR-5, allowed half) | business | major | **PASS** | BR-5 |  |
| AT-06 Quantity and discount are validated | business | critical | **PASS** | BR-1 |  |
| AT-07 Server refuses staff cancelling a confirmed order (BR-5, denied half) | technical | critical | **PASS** | BR-5 |  |
| AT-08 Requests without a session are refused | technical | critical | **PASS** |  |  |
| AT-09 Search text is data, not SQL | technical | critical | **PASS** |  |  |
| AT-09S No query built by string concatenation (static) | technical | critical | **PASS** |  |  |
| AT-10 Errors do not leak internals | technical | major | **PASS** |  |  |
| AT-11 No secret in the source tree | technical | critical | **PASS** |  |  |
| AT-12 Passwords are not stored or compared as plain text | technical | critical | **PASS** |  |  |
| AT-13 Accounting impact | business | critical | **NOT_APPLICABLE** |  | Scope is the order book only: no invoice, payment, stock or ledger posting. If any is added, this check becomes required and goes through Open-Ke toan. |
| AT-14 User manual generated from an accepted run of this version | documentation | major | **PASS** |  |  |
| AT-15 License text present | commercial | major | **PASS** |  |  |
| AT-16 Sign-out ends the session on the server: the old session cookie, replayed, is refused | technical | critical | **PASS** |  |  |
| AT-17 A wrong password is refused, with the same message as an unknown user | technical | major | **PASS** |  |  |
| AT-18 The screen has a sign-in form and a sign-out button | business | major | **PASS** |  |  |

A PASS here covers only the checks listed, on this source tree. It is not a certification.
