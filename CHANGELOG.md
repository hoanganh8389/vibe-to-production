# Changelog

## [Unreleased] — 0.1.0-alpha.0

- Skill: the pinned AgentLess commit is now v0.1.1 (`94f4d4b`), which adds how to read business rules written as Silk Threads. The normal workflow is unchanged. <!-- [2026-12-15 04:14 PM Johnny Chu - Chu Hoàng Anh] MAT-14 ON-06 -->

First public working tree. Nothing has been released or published to a registry.

### Added

- Skill: when the user wants something outside its workflows, choose the route with [AgentLess](https://github.com/hoanganh8389/agentless-skill) (pinned commit, `v0.1.0-experimental.3`). The normal workflow is unchanged and reads nothing extra. <!-- [2026-12-12 11:05 PM Johnny Chu - Chu Hoàng Anh] AGENTLESS-PILOT -->
- `vtp audit`: read-only intake and evidence index. Secret values are redacted to a fingerprint, text that addresses an agent is flagged as data, and nothing from the target is executed. Includes the rule `fallback-secret`.
- `vtp provenance`, `vtp plan`: traceability sidecar for a clone-everything business document, and an adoption plan with KEEP / ADAPT / CONNECT / REPLACE / EXTEND decisions.
- `vtp gate`: fail-closed gates over four pillars.
  - HTTP actors, form bodies, header expectations, login expectations, control steps.
  - `reset` before each check, `--order reverse`.
- Gate: `expect_output` on command checks; `save: { x: "cookie:sid" }` and per-step `cookies` to replay a session after sign-out; `{{name}}` in expectations.
- Default sign-in set (AT-08, 12, 16, 17, 18) and a default sign-in screen in both Order Desk branches; sign-out revokes the session on the server (OpenSilk: `core.auth.logout`).
- RealWorld: `fix-jwt-secret.patch` and `sandbox-fixed.compose.yml`; the forged-token check goes from FAIL to PASS.
- `vtp compare`: check-by-check comparison of two gate reports. It refuses reports older than their source.
- `vtp docs`: a manual and screenshots generated from a real run, marked DRAFT unless the gate passed on the same source.
- `vtp passport`: release-candidate page. Every claim must point to a passed check.
- Order Desk fixture with a preserve branch and an OpenSilk recompose branch.
- External runs on RealWorld Express and OWASP NodeGoat, in Docker sandboxes bound to loopback.
- Agent Skill `skills/vibe-to-production`.
