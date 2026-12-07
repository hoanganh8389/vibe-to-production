# Benchmarks

There are no benchmark runs yet in [opensilk-benchmarks](https://github.com/hoanganh8389/opensilk-benchmarks). That repository needs at least five passing runs per arm before a number is published. This page lists what has been measured so far. Every result is **LOCAL** (one Windows 11 machine, Node 24) unless it says otherwise. No time, token or cost figures have been measured.

## Detection against a published answer key

OWASP NodeGoat (`c5cb68a`) marks its vulnerabilities in the code. Details: [docs/research/EXTERNAL-RESULTS.md](docs/research/EXTERNAL-RESULTS.md).

| Pass | Found | Notes |
|---|---|---|
| Static rules (no code run) | 2 of 9 | committed secrets; a missing admin check, found only after fixing three route bugs in VTP |
| HTTP checks in a sandbox | 7 of 8 testable | every check was written with the answer key at hand |
| Both | 8 of 9 | missing: A2, plaintext passwords (storage is not visible over HTTP). A9, dependencies, is out of scope |

The authorization heuristic (`risk:no-role-check`) was right on 1 of 15 flags across NodeGoat and RealWorld. Treat it as a pointer for a reviewer, not as a finding.

## Real-world finding

RealWorld Express API (`30b68e1`), run as its README describes: a token signed with the fallback key in the source was accepted and impersonated a user. The static pass missed it at first. The `fallback-secret` rule added afterwards finds it. Across six repositories, that rule had 5 hits and no false positive once fixed.

## Fixture: one app, two routes

Order Desk, a synthetic app with six planted defects. Details: [docs/research/POC-RESULTS.md](docs/research/POC-RESULTS.md).

| Branch | Gate | Notes |
|---|---|---|
| legacy | FAIL | fails exactly the planted-defect checks, plus missing manual and license |
| preserve (hardened in place) | PASS | 19 PASS, 1 not applicable |
| recompose on OpenSilk `v0.8.0-beta.10` | PASS | same 20 checks; same screen as preserve; legacy data reconciled 10/10 |

`vtp compare` between preserve and recompose: same on all 20 checks.

AT-16…18 (sign-out ends the session on the server, same refusal for a wrong password and an unknown user, sign-in form and sign-out button) were added on 2026-12-07. They were run on the preserve and recompose branches first without the change (AT-16 and AT-18 FAIL), then with it. On the legacy branch AT-16 and AT-18 FAIL (it has no sign-out) and AT-17 passes.
