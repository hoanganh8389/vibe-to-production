# ADR-0001: Reuse owner contracts, keep new formats as drafts

Status: proposed (2026-12-07). Decided by: repository owner, pending.

## Context

The brief describes many artifacts: AS-IS and TO-BE BusinessSpec, Asset Inventory, Adoption Plan, gate reports, Product Passport. The audit (`docs/research/ECOSYSTEM-AUDIT.md`) found owners for some and none for others.

## Decision

1. **BusinessSpec stays `clone_everything_spec@2`.** VTP writes a business document and runs the clone-everything CLI. It never writes a spec file by hand and defines no spec schema.
2. **Provenance is a sidecar**, `vtp_traceability@0`: for each rule and acceptance test, where it was read (`path:line`), its status (`observed`, `inferred`, `human-approved`, `unknown`) and who approved it. This follows the precedent of the Excel and screenshot tools.
3. **AS-IS and TO-BE are one document with marked differences**, not two specs. A rule the source does not enforce is `human-approved` with a note saying so. A second spec file would drift.
4. **Formats with no owner are local drafts**, versioned `@0`: `vtp_intake`, `vtp_evidence_index`, `vtp_gate_report`, `vtp_adoption_plan`, `vtp_passport`. They may change without notice. They become `@1` only when an owner (bizcity-platform for reports, this repository for the plan) accepts them.
5. **VTP does not emit `bizcity_conformance_report@1`** and files no Capability Learning observation. Both are closed to it today.
6. **The tool's working files live in `vtp/` inside the app** and are not part of the source identity, so a plan can be stamped with the source it describes.
7. **Deterministic checks are code; judgement is the skill.** Anything that can fail mechanically is a command with an exit code. The skill tells the agent the order, the approvals needed and what it may not claim.

## Simpler alternatives that were chosen

- No master orchestrator: six commands and a skill.
- No profile engine: applicability is a field on each check with a mandatory reason.
- No scoring: four pillar verdicts and a list. One critical failure fails the gate.
- No Cucumber, no second acceptance format.
- No server, registry or database for VTP itself.

## Consequences

- A repository whose business cannot be expressed in the clone-everything document format (no records, no rules) gets an inventory and gates but no spec. That is reported as a limit, not papered over.
- The route enum of the spec names only OpenSilk kits. For a preserve or connect route the spec's `route` field says where the app would go if recomposed; the chosen route lives in the adoption plan.
- Gate reports cannot yet be read by platform checkers.
