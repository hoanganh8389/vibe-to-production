# Technical readiness

**Question:** is there evidence, from running the app, that it refuses what it must refuse and survives what it must survive?

## Writing checks (`vtp/gates.json`)

| Type | Proves | Notes |
|---|---|---|
| `http` | behaviour over the real HTTP surface, per actor | needs an approver for the expectation; steps can save values and reuse them |
| `intake` | no finding of a kind (for example `secret`) in the source | static |
| `static-risk` | no risk signal of a kind remains | static; a signal is a pointer, pair it with an `http` check where one is possible |
| `command` | an operator-supplied command exits as expected | runs only with `--allow-run yes`; `expect_output` (a regex) also requires the reason, so "refused for the right reason" is not confused with "crashed" |
| `evidence-file` | a required artifact exists and was generated from this source | used for the manual, the license, a restore log |

Every check has `pillar`, `severity` and, when it does not apply, `applicability: { "status": "not_applicable", "reason": "…" }`.

`http` step options:

| Option | Use |
|---|---|
| `body` / `form` | JSON or form-encoded request body |
| `headers` | request headers; `{{name}}` takes a value saved by an earlier step, `{{run_id}}` is fresh per check |
| `save` | keep a value for later steps: a path in the JSON answer, or `cookie:<name>` for a cookie the actor holds |
| `cookies` | cookies for this step only, over the actor's own: `{ "sid": "{{old_sid}}" }` replays a session the server has since cleared |
| `expect` | `status`, `json`, `length`, `body_match`, `body_not_match`, and `headers: { location: { not_match: "…" } }`; `{{name}}` works here too ("the same message as the previous step") |
| `control: true` | the step proves the setup (sign-in, seed data). If it fails, the check is BLOCKED, not FAIL |

An actor's `login` may carry its own `expect`: many form apps answer a failed login with 200.

Isolation:

- `reset: { "command": "…" }` at the top of the gate file runs before every `http` and `command` check, so each check starts from the same data. It needs `--allow-run yes`. A failed reset makes the check BLOCKED.
- `vtp gate … --order reverse` runs the checks backwards. Then `vtp compare <a.report.json> <b.report.json>`: a check whose status or deciding step changes depends on another check's data. `compare` exits 1 when any check differs, and 2 when a report no longer matches its source or the source cannot be found (`--source-a` / `--source-b` to point at it, `--allow-stale yes` to override on purpose).
- The same command compares two implementations run against one gate file (for example the legacy app and its hardened or recomposed copy).

Reports are written to `<target>/.vtp/` unless `--out` is given. `vtp docs` and `vtp passport` read them from there.

## Minimum set by exposure

| If the app… | Check at least |
|---|---|
| has sign-in | the default set below |
| has roles | each restricted action is refused **by a direct request** as the wrong role, then allowed as the right one |
| takes input into queries | an injection probe that would change the result set returns nothing extra, plus the static signal |
| stores money or quantities | bounds and rounding with numbers the owner approved |
| returns errors | no stack trace, file path or query text in any answer |
| has more than one tenant | a record of tenant A is invisible and unwritable from tenant B, through every route |
| keeps data people rely on | a restore from backup on a copy, and the counts and totals after it |
| is reachable from the internet | dependency scan and transport settings, by the user's own tools |

### Default sign-in set (owner decision, 2026-12-07)

Every app VTP hands over signs people in, signs them out for real, and shows both on screen. Copy these from `examples/order-desk-preserve/vtp/gates.json` and adapt the paths:

| Check | Passes when |
|---|---|
| AT-08 | a request without a session is refused |
| AT-12 | passwords are not stored or compared in plain text |
| AT-16 | after sign-out, the **old** session cookie or token, replayed, is refused (clearing the cookie is not enough) |
| AT-17 | a wrong password and an unknown user get the same refusal, so the screen does not reveal which usernames exist |
| AT-18 | the screen has a sign-in form and a sign-out button |
| (secret) | no signing key or session secret has a default value in the source: intake `fallback-secret`, plus a `command` check that the app refuses to start without the key |

The sign-in and sign-out **screen** belongs to the OpenSilk core (`@bizcity/web-shell`, mockup u1 / u9; requested from lane I in open-silk PR #482). An app on the core uses that screen and writes none of its own. Until it ships, the examples carry a temporary screen: it follows the layout of the OpenSilk ERP sign-in page: dark blue background, a white card with an icon, title and one line under it, the fields, one full-width button. It is written for this repository (MIT), not copied from open-ketoan (GPL). An app built on the OpenSilk core signs in with `tenantCode`, `email`, `password` and signs out through `core.auth.logout`.

Reference requirements by id (for example OWASP ASVS `v5.0.0-…`); do not paste standard text.

## Lessons already paid for

- A probe that returns "nothing bad" may be a bad probe. When a static signal and a runtime check disagree, the check is wrong until shown otherwise.
- Test the request the existing client really sends (headers, empty bodies), not a clean one.
- Run the same gate file against every candidate implementation.
- Checks that share data break each other. On NodeGoat, one check renamed a user that the next one read. Mark set-up steps `control`, add a `reset`, and run once with `--order reverse`.
- A sign-out that only clears the cookie leaves the session usable by anyone who copied it. Test it by replaying the old cookie (AT-16).
- A signing key with a default in the source is public. On RealWorld, a token signed with `superSecret` was accepted as user 1. Remove the default and make start-up fail without the key.
- Aim a check with the owner's knowledge or a published answer key. On NodeGoat, a guessed XSS check passed on a page that was safe, while the real hole was on another form.

## Fail closed

BLOCKED when it could not run. UNKNOWN when no one approved the expectation. One critical FAIL fails the gate. There is no score.
