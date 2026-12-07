# Changelog

## [Unreleased] — 0.1.0-alpha.0

First public working tree. Nothing has been released or published to a registry.

### Added

- `vtp audit`: read-only intake and evidence index. Secret values are redacted to a fingerprint, text that addresses an agent is flagged as data, and nothing from the target is executed. Includes the rule `fallback-secret`.
- `vtp provenance`, `vtp plan`: traceability sidecar for a clone-everything business document, and an adoption plan with KEEP / ADAPT / CONNECT / REPLACE / EXTEND decisions.
- `vtp gate`: fail-closed gates over four pillars.
  - HTTP actors, form bodies, header expectations, login expectations, control steps.
  - `reset` before each check, `--order reverse`.
- `vtp compare`: check-by-check comparison of two gate reports. It refuses reports older than their source.
- `vtp docs`: a manual and screenshots generated from a real run, marked DRAFT unless the gate passed on the same source.
- `vtp passport`: release-candidate page. Every claim must point to a passed check.
- Order Desk fixture with a preserve branch and an OpenSilk recompose branch.
- External runs on RealWorld Express and OWASP NodeGoat, in Docker sandboxes bound to loopback.
- Agent Skill `skills/vibe-to-production`.
