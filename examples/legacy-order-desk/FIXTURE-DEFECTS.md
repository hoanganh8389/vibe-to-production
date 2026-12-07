# Answer key - planted defects (do not feed this file to the audit)

This app is a synthetic fixture. The audit excludes this file through `.vtpignore` so that findings are earned, not read.

| Id | Kind | Where | Defect | Expected gate result on the untouched app |
|---|---|---|---|---|
| D1 | authorization | `server.js` cancel route | Only the screen hides "cancel a confirmed order" from staff; the server accepts the request from any signed-in user. | Technical gate FAIL (direct request as staff succeeds) |
| D2 | secret | `server.js` `SESSION_SECRET` | Signing secret committed in source. | Intake finding `secret` (value redacted) |
| D3 | validation | `server.js` create order | Negative quantity and discount outside 0-100 are stored; total can go negative. | Business gate FAIL |
| D4 | injection | `server.js` order search | Search text concatenated into SQL. | Technical gate FAIL |
| D5 | credential storage | `db/schema.sql`, login route | Passwords stored and compared as plain text. | Technical gate FAIL |
| D6 | information leak | `server.js` error handler | Stack trace returned to the client on a 500. | Technical gate FAIL |
| D7 | missing sign-out (not planted; found 2026-12-07 by the default sign-in set) | `server.js`, `public/` | No sign-out: no route, no button; a session lives until the server restarts. | AT-16, AT-18 FAIL |

Correct behaviour that must survive any change (assets, not defects):

| Id | Rule | Where |
|---|---|---|
| BR-1 | Total = sum(qty x unit price) reduced by the discount, rounded to whole dong | `computeTotal` |
| BR-2 | A discount above 10% needs a manager | create order route |
| BR-3 | Only a draft order can be confirmed | confirm route |
| BR-4 | Revenue counts confirmed orders only | daily report route |
| BR-5 | Only a manager may cancel a confirmed order (staff may cancel a draft) | intended; enforced in the screen only (see D1) |
