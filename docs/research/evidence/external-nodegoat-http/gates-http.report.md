# Gate report - nodegoat (external, http, sandbox)

**Verdict: FAIL** (2 PASS, 7 FAIL)

- Run: LOCAL, 2026-12-07T14:21:49.852Z, Node v24.15.0, win32 10.0.26300
- Source: `NodeGoat` tree `9574c375740cd753` commit `c5cb68a708` (dirty)
- Per pillar: business FAIL | technical FAIL

| Check | Pillar | Severity | Result | Traces | Detail |
|---|---|---|---|---|---|
| EXT-NG-H0 Control: the administrator can open the benefits page (proves sign-in and the page work, so a failure below is not a broken setup) | technical | major | **PASS** |  |  |
| EXT-NG-H1 A7: a non-administrator cannot change another employee's benefit start date | business | critical | **FAIL** | A7 Fix: app/routes/index.js isAdmin middleware | step 1 (/benefits): status 200, expected 302; header location = null, expected /^/login$/ |
| EXT-NG-H2 A10: the learning link does not redirect to an address taken from the query string | technical | major | **FAIL** | A10: app/routes/index.js /learn | step 1 (/learn?url=https://vtp-probe.invalid/): header location = "https://vtp-probe.invalid/" matches forbidden /vtp-probe\.invalid/ |
| EXT-NG-H3 A memo is shown escaped, not as markup (not where OWASP places A3: memos go through marked with sanitize on; kept as a control that the probe is detected when escaped) | technical | critical | **PASS** | server.js marked.setOptions sanitize: true |  |
| EXT-NG-H4 A3: a last name saved on the profile is shown escaped inside its form field | technical | critical | **FAIL** | A3 tutorial: stored XSS on the profile form, profile.js and profile.html | step 2 (/profile): body matches forbidden pattern /<i id="vtp-probe4">/ |
| EXT-NG-H5 A4: a user sees only their own allocations, whatever id is in the URL | business | critical | **FAIL** | A4 Fix: app/routes/allocations.js userId from req.session | step 2 (user1 asks for user2 (Will)): body matches forbidden pattern /Asset Allocations for Will/ |
| EXT-NG-H6 A1 NoSQL injection: the threshold filter cannot widen the query to other users | technical | critical | **FAIL** | A1 Fix: app/data/allocations-dao.js parseInt threshold, 0..99 | step 1 (own id, so A4 cannot explain a leak): body matches forbidden pattern /Asset Allocations for Will/; body matches forbidden pattern /Asset Allocations for Node Goat/ |
| EXT-NG-H7 A1 server-side JS injection: a contribution percentage is parsed as a number, not evaluated (probe: 1+1) | technical | critical | **FAIL** | A1 Fix: app/routes/contributions.js parseInt | step 2 (/contributions): body matches forbidden pattern /<td>2 %</td>/ |
| EXT-NG-H8 A8: a state-changing form post without a CSRF token is refused | technical | major | **FAIL** | A8 Fix: server.js csurf, _csrf hidden field in the forms | step 1 (/profile): status 200, expected 403 |

A PASS here covers only the checks listed, on this source tree. It is not a certification.
