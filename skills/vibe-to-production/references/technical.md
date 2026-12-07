# Technical readiness

**Question:** is there evidence, from running the app, that it refuses what it must refuse and survives what it must survive?

## Writing checks (`vtp/gates.json`)

| Type | Proves | Notes |
|---|---|---|
| `http` | behaviour over the real HTTP surface, per actor | needs an approver for the expectation; steps can save values and reuse them |
| `intake` | no finding of a kind (for example `secret`) in the source | static |
| `static-risk` | no risk signal of a kind remains | static; a signal is a pointer, pair it with an `http` check where one is possible |
| `command` | an operator-supplied command exits as expected | runs only with `--allow-run yes` |
| `evidence-file` | a required artifact exists and was generated from this source | used for the manual, the license, a restore log |

Every check has `pillar`, `severity` and, when it does not apply, `applicability: { "status": "not_applicable", "reason": "…" }`.

`http` step options:

| Option | Use |
|---|---|
| `body` / `form` | JSON or form-encoded request body |
| `headers` | request headers; `{{name}}` takes a value saved by an earlier step, `{{run_id}}` is fresh per check |
| `save` | keep a value from a JSON answer for later steps |
| `expect` | `status`, `json`, `length`, `body_match`, `body_not_match`, and `headers: { location: { not_match: "…" } }` |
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
| has sign-in | requests without a session are refused; credentials are not stored or compared in plain text |
| has roles | each restricted action is refused **by a direct request** as the wrong role, then allowed as the right one |
| takes input into queries | an injection probe that would change the result set returns nothing extra, plus the static signal |
| stores money or quantities | bounds and rounding with numbers the owner approved |
| returns errors | no stack trace, file path or query text in any answer |
| has more than one tenant | a record of tenant A is invisible and unwritable from tenant B, through every route |
| keeps data people rely on | a restore from backup on a copy, and the counts and totals after it |
| is reachable from the internet | dependency scan and transport settings, by the user's own tools |

Reference requirements by id (for example OWASP ASVS `v5.0.0-…`); do not paste standard text.

## Lessons already paid for

- A probe that returns "nothing bad" may be a bad probe. When a static signal and a runtime check disagree, the check is wrong until shown otherwise.
- Test the request the existing client really sends (headers, empty bodies), not a clean one.
- Run the same gate file against every candidate implementation.
- Checks that share data break each other. On NodeGoat, one check renamed a user that the next one read. Mark set-up steps `control`, add a `reset`, and run once with `--order reverse`.
- Aim a check with the owner's knowledge or a published answer key. On NodeGoat, a guessed XSS check passed on a page that was safe, while the real hole was on another form.

## Fail closed

BLOCKED when it could not run. UNKNOWN when no one approved the expectation. One critical FAIL fails the gate. There is no score.
