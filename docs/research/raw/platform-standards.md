# Audit — platform standards, ledgers and the proven way to consume the core

Audited 2026-12-07 from read-only snapshots under `D:\projects\vtp-ref\`:
`bizcity-platform` @ f2f5ff5, `open-ketoan` @ e475806, `bizcity-open-setup` @ acea101, `open-cake` @ b0d6296, `open-kiot` @ 99c4454. `open-silk` @ 9ac73ea (same folder) was read only to confirm things the five repos point at.

Conventions in this file:

- Citations are `repo/path:line`.
- **NORMATIVE** = text in a standard or canon. **IMPLEMENTED** = a checker or code that exists and that I ran or read.
- Every checker run reported here is **LOCAL** (Windows 11, Node v24.15.0, snapshot SHAs above). Nothing here is CI evidence. Checkers were run read-only; no installs.

---

## 0. Findings that change the VTP / Phase 0.47 plan

1. **The LDT canon is not "adopted".** Its front matter says `status: proposed-for-repository-adoption` (`bizcity-platform/docs/canon/LEAN-DUAL-TRUST-CANON.md:5`). The platform addendum says the laws take coordinating effect once on `main`, while every command, path, schema and threshold in §0–§15 remains a proposal (`…LEAN-DUAL-TRUST-CANON.md:24`, `:419`). The Failure Ledger canon, by contrast, is `status: adopted` (`bizcity-platform/docs/canon/FAILURE-LEDGER-CANON.md:4`).
2. **CLL scope excludes a repo that does not pin the open-silk core.** Only open-silk, bizcity-platform, and app repos that pin `@bizcity/*` from an open-silk release are in scope (`bizcity-platform/docs/standard/BIZCITY-CAPABILITY-LEARNING-v1.md:29`). The checker classifies anything else as `out` ⇒ "KHÔNG ÁP DỤNG" (`…CAPABILITY-LEARNING-v1.md:174`). Confirmed by run: `bizcity-open-setup` returns "ngoài phạm vi". **A tooling repo like VTP cannot file CLL observations unless it pins `@bizcity/*` from an open-silk release.** Core-extension proposals from VTP would have to be filed from an in-scope repo (open-silk itself, or an app fixture).
3. **`bizcity_conformance_report@1` cannot be emitted by an outside tool today.** The schema is closed: `tool` is an enum of eight platform tools, `standard` must match `^bizcity_(spine|standard_map)@[0-9]+$`, check ids must match `^SC-…` (`bizcity-platform/schema/spine/conformance-report.schema.json:8`, `:11`, `:13`, `:27`). A VTP gate report with `tool: "vtp"` is invalid until a PR to bizcity-platform extends the enum (standard-change procedure: `bizcity-platform/docs/standard/README.md:136`).
4. **No checker is published.** `bizcity-platform/package.json` is `"private": true`, has no `bin`, and its tools are plain `.mjs` files with no external dependencies. The only documented way to call them is a sibling checkout: `node ../bizcity-platform/tools/<tool>.mjs --repo .` (`bizcity-platform/docs/standard/BIZCITY-DELIVERY-v1.md:85`, `:90`). Not on npm (`bizcity-platform/docs/standard/README.md:132`, Q-REL-1).
5. **The work-item receipt (LDT §6.3) has no schema and no checker.** Location is decided (`docs/receipts/<work-item>.json`), "Công cụ và schema chưa làm" (`…LEAN-DUAL-TRUST-CANON.md:438`). Only the `capability_learning` fragment inside it is schema-checked. One real receipt exists ecosystem-wide: `open-silk/docs/receipts/CLL-05a.json` (keys: `work_item`, `summary`, `capability_learning`).
6. **No repo is a UAR consumer by the APP-LOCK definition.** No `bizcity.app.json` has a `runner` block and no `bizcity.lock.json` exists in any of the five repos (grep over all snapshots). The standard itself is `0.1.0-draft` (`bizcity-platform/docs/standard/BIZCITY-APP-LOCK-v1.md:5`).
7. **Stale text inside accepted standards** (do not quote these as fact): CLL says "chưa repo nào có bản ghi" (`…CAPABILITY-LEARNING-v1.md:11`, `:13`) and `docs/learning/README.md:21` says "Chưa có ca nào", but two cases exist (`bizcity-platform/docs/learning/cases/cll-0001.json`, `cll-0002.json`) and three observations. CLL scope lists core versions v0.7.8 / v0.7.4 / v0.7.7 (`:29`); actual pins are beta.7 / beta.10 / beta.10 (§11 below). The standard map still says canon lives in a private repository (`bizcity-platform/docs/standard/README.md:18`) though it moved (`:6`).
8. **bizcity-platform "release v0.2.0" predates everything asked about.** Published 2026-11-24, assets `bizcity-contracts-0.2.0.tgz` and `bizcity-platform-0.2.0.tgz` (`gh release view v0.2.0 -R hoanganh8389/bizcity-platform`). Core code moved to open-core/open-silk on 2026-11-27 (`bizcity-platform/AGENTS.md:17`). LDT, FL, CLL, APP-LOCK, scoreboard exist only on `main`; `package.json` says `1.0.0`. Pin bizcity-platform by **commit SHA**, not by the v0.2.0 tag.

---

## 1. Lean Dual Trust canon

**Identity and status (NORMATIVE):** `id: BIZCITY-CANON-LDT-001`, `version: 1.0.0`, `status: proposed-for-repository-adoption`, `strategy_decision_date: 2026-12-05`, `normative: true` (`bizcity-platform/docs/canon/LEAN-DUAL-TRUST-CANON.md:2-9`). `applies_to` includes `open-setup`, `clone-everything`, `universal-app-runner`, `business-registry`, `skills`, `business-apps` (`:10-20`). Body is verbatim owner text; "mọi API, lệnh, đường dẫn, schema, ngưỡng trong đó là đề xuất, chưa phải mã đã có" (`:24`).

**LDT-01…07** (`:77-83`):

| ID | One line |
|---|---|
| LDT-01 Zero Core Duplication | Discover existing capability before adding code; never copy the core into a client repo or build a substitute official ledger. |
| LDT-02 Minimal Kernel | Kernel holds only invariants, shared foundation, or enforcement that must sit in the trusted boundary; evaluate extension first. |
| LDT-03 Business as Extension | Industry logic lives in module / policy / spec / skill via stable extension points, with owner, version, applicability, acceptance tests. |
| LDT-04 API/MCP First | Every capability callable by API or MCP with the same backend enforcement as the UI; MCP is an adapter, not a bypass. |
| LDT-05 Pay for What You Use | Selectable profiles/capabilities; do not install or start the whole ERP, but do not drop required dependencies. |
| LDT-06 Stable Contracts | Version contracts, SDK, schema, policy; compatibility, migration, rollback, deprecation; no silent breaking change. |
| LDT-07 Trust Without Bloat | Keep invariants, authorization, conformance, audit, idempotency, atomic posting, evidence; speed never compensates a trust failure. |

**§3.1 Core Admission — the seven questions, verbatim** (`:89-95`):

1. Capability này thuộc Technical Trust hay Financial Trust? Ai sở hữu?
2. Nó đã tồn tại ở core, SDK, module, contract hoặc registry khác chưa?
3. Vì sao không thể triển khai bằng extension hoặc adapter với hợp đồng hiện có?
4. Nó có thực sự là invariant/cross-cutting foundation hoặc enforcement cần nằm trong trusted boundary không?
5. Chi phí tăng thêm về dependency, schema, API surface, footprint, context và migration là gì?
6. Có ca kiểm thử chứng minh nhu cầu và phương án đơn giản hơn đã được cân nhắc không?
7. Ai phê duyệt thay đổi và kế hoạch tương thích là gì?

Default when evidence is insufficient: keep it out of the core or mark pending; prefer a minimal extension point over moving industry logic into the kernel (`:97`).

**Other normative parts VTP must map to:**

- Work-item record with `canon`, `intent`, `mode`, `accounting_applicability`, `reused_assets`, `core_changes`, `core_admission_decisions`, `rule_results`, `technical_gate`, `business_gate`, `decision` (`:211-232`). Rule result states: `pass`, `fail`, `not_applicable`, `not_measured`; no evidence ⇒ never `pass`; `business_gate` cannot be `not_applicable` for financial work (`:234`).
- Decisions: PASS / BLOCK / REVIEW / EXPERIMENTAL (`:238-241`). No waiver for critical hard gates at official release (`:243`).
- `accounting_applicability`: `required` | `conditional` | `not_applicable` per asset (`:131`). **Not implemented in any manifest** (`:427`, "Còn thiếu").
- Routing: deploy/backup/recovery ⇒ "Open-Setup hoặc owner hiện hành"; discovery/skills ⇒ "Business Registry / Clone Everything theo owner hiện hành" (`:203-204`).
- KPIs LDT-K01…K23 are proposals that must be mapped to existing IDs first (`:260`).

**IMPLEMENTED vs missing (platform's own gap table, `:423-431`):** core-admission template — missing; receipt tool/schema — missing (`:438`); core review scorecard — "chưa có công cụ kiểm; hiện chấm tay trong mô tả PR" (`bizcity-platform/docs/standard/metrics/LEAN-DUAL-TRUST-SCOREBOARD-MAP.md:80`).

**Owner decisions recorded:** capabilities still need ≥ 2 consumers (open-ketoan R-KER-8); an invariant/enforcement may enter the kernel with an ADR answering all seven questions even with one consumer (`:437`). Receipt = one JSON file next to the PR, no new service (`:438`).

---

## 2. Capability Learning Ledger — `bizcity_capability_learning@1`

**Version / status (NORMATIVE):** 1.0.0, accepted 2026-12-06, field names frozen within `@1` (`bizcity-platform/docs/standard/BIZCITY-CAPABILITY-LEARNING-v1.md:9`, `:11`, `:222`). Rollout is at step 1, report-only (`:185`).

**Scope:** see §0.2. PHP/WordPress repos are out of scope (`:29`).

**Three records** (`:44-46`):

| Record | When | Where | Owner |
|---|---|---|---|
| `capability_learning` fragment | mandatory when a PR picks route A/B/C or touches core folders (open-silk `packages/*`; app `src/core-candidate/`) | inside `docs/receipts/<work-item>.json` of the source repo | source repo |
| Observation | only on a real learning signal | `docs/learning/obs-<NNNN>.json` in the source repo, one file each | source repo |
| Case | when the platform triages one or more observations of the same capability | `docs/learning/cases/cll-<NNNN>.json` in **bizcity-platform** | bizcity-platform |

Index and report are generated, never hand-edited (`:48`); generated report: `bizcity-platform/docs/learning/BAO-CAO.md`.

**Schema (IMPLEMENTED):** `bizcity-platform/schema/capability-learning/capability-learning.schema.json`.

- Observation required fields: `schema, record_type, id, observed_at, source, capability_key, trigger, problem, discovery, classification_proposed, core_first_route_proposed, scope, impact, evidence_refs, failure_refs, status, case_ref` (`…schema.json:93`).
- Case required fields: `schema, record_type, id, capability_key, aliases, observation_refs, classification, decision, owner, confirmed_apps, potential_apps, asset_refs, evidence_refs, adoption_refs, failure_refs, status, merged_into, superseded_by, history` (`:206`).
- Decision: `state, target, layer, reason, core_change, adr_ref, reviewer, decided_at`.
- Fragment: `applicability, reason, searched, core_first_route, core_change, reused_assets, observation_refs, case_refs, admission_ref, cleanup`.
- Evidence item: `kind` ∈ test/commit/pr/release/registry/skill/adr/other; `result` ∈ pass/fail/skip/unknown/not_applicable; `env` ∈ **ci/local**; `sha` (`…schema.json:30-34`).

**IDs** (`…CAPABILITY-LEARNING-v1.md:79-82`): observation `<repo>:obs-<NNNN>`, assigned by the source repo; case `cll:<NNNN>`, assigned **only** by bizcity-platform; file names drop the repo prefix and replace `:` with `-`; `capability_key` = `<group>.<name>`, stable, no customer names.

**Triggers** (`:88-95`): `duplicate`, `not_found`, `foundation_gap`, `extension_gap`, `shared_business`, `pattern`, `verification_gap`, `core_change_request`. Pure bug fixes go to the Failure Ledger; if a bug reveals a foundation gap or duplicate code, file both and cross-link (`:97`).

**CAP-1…8** (`:105-112`):

| Code | Name | Default destination | Core First route |
|---|---|---|---|
| CAP-1 | Capability already exists | reuse, delete the duplicate | — |
| CAP-2 | Missing foundation (invariant/enforcement in trusted boundary) | Core Admission → Technical or Accounting Core | A (after approval) |
| CAP-3 | Missing extension point | minimal extension point; business stays outside | A or B |
| CAP-4 | Shared business | shared module / business package | C (shared) |
| CAP-5 | Specific business (industry / jurisdiction / customer) | business package or app extension | C |
| CAP-6 | Missing knowledge | docs, skill, registry metadata | — |
| CAP-7 | Reusable practice | pattern / template / playbook | C or B |
| CAP-8 | Missing verification | test / checker / trust owner | — |

One primary classification per case; the source repo only **proposes** (`classification_proposed`) (`:101`).

**Lifecycle** (`:127-133`): `observed` → `triaged` → `decided` → `verified` (real test run; SKIP/UNKNOWN never reaches this) → `published` → `reused` (a **different independent** app, with pinned version and evidence; the source app does not count) → `institutionalized`. Closed states: `closed_no_action`, `merged`, `superseded` (`:135`). History is append-only (`:137`).

**Who approves / thresholds** (`:143-147`): the Core group triages on the existing PR-review cadence; CAP-2 / CAP-3 are approved by the **project owner**. A kernel/API change needs a CLL case plus a decision answering the seven LDT §3.1 questions, concluded per LDT §6.4. New *capability*: ≥ 2 apps. *Invariant/enforcement*: ADR with seven answers, one app suffices. "Hai app cùng cần là tín hiệu, không là điều kiện đủ." `decision.state`: pending / needs_evidence / approved / rejected / redirected; `approved` permits a direction, it does not prove work was done.

**What an agent must NOT do:**

- Self-classify officially, self-decide (`:143`); promote a proposal to `approved` or **self-assign a case id** (R-STD-CLL-3, `:157`; repeated in `bizcity-platform/docs/learning/README.md:14` and the AGENTS block `bizcity-platform/templates/loi-truoc/AGENTS-khoi.md:20`).
- Change the core before the case is approved (R-STD-CLL-4, `:158`).
- Turn `unknown` into `no` for `core_change` (`:75`); treat SKIP/UNKNOWN as PASS; count `potential_apps` as confirmed (R-STD-CLL-5, `:159`).
- Delete cases or history (R-STD-CLL-6, `:160`); publish customer data, secrets, PII, private source (R-STD-CLL-7, `:161`).
- Add a service, table, package, dependency or background registry for CLL (R-STD-CLL-9, `:163`).
- Forbidden outcomes: widen the kernel because two apps copied code; add business branches to the core; fork the core; bypass trust/permissions; edit the core inside an app repo; use "count of things moved into core" as a KPI (`:149`).

**Checker (IMPLEMENTED):** `node tools/capability-check.mjs` with `--self-test`, `--repo <dir>`, `--strict --base --head`, `--collect --repos … --report` (`:168-171`). SC-CLL-1…4 described at `:178-181`. SC-CLL-4 (`--strict`) is **not enabled in any CI** (`:185`).

LOCAL runs: open-ketoan ĐẠT (1 observation, 0 receipts); open-cake / open-kiot ĐẠT with an SC-CLL-2 "không kiểm được" warning when the sibling repo is not in the run; bizcity-open-setup KHÔNG ÁP DỤNG.

**Real data today:** `cll:0001` `db.runtime-role` CAP-3 `published`; `cll:0002` `dev.cli` CAP-3 `reused` (`bizcity-platform/docs/learning/BAO-CAO.md:20-21`). Every evidence item in both cases has `env: "local"` — there is no CI evidence anywhere in the ledger.

---

## 3. Failure Ledger

**Status:** `BIZCITY-CANON-FL-001`, version 0.1.0, `status: adopted` (`bizcity-platform/docs/canon/FAILURE-LEDGER-CANON.md:2-4`); paths/APIs/thresholds in the body are still proposals until a runnable check exists (`:14`).

**Rules FL-01…12** at `:66-77`. The ones that bind VTP: FL-02 (never call an AI hypothesis a confirmed cause), FL-04 (known-failure search before plan / risky migration / setup), FL-05 (fixed ≠ learned), FL-10 (private by default), FL-11 (no duplicate registry/service), FL-12 (measure outcome, not counts).

**Format:** §6 is explicitly "illustrative, chưa phải schema hiện hành" (`:121`). Fields shown: `failure_id, fingerprint, classification, severity (S0–S3), domain (TECH/ACCOUNTING/BUSINESS/SETUP/OPS/AGENT), capability, violated_rules, owner_repo, applicability, visibility, resolution_state, learning_state, root_cause.status, occurrence_refs, reproduction, asset_refs, validation_receipt_refs` (`:123-158`). Two independent axes: `resolution_state` and `learning_state` (`:99-100`). **There is no machine schema for an FL case in bizcity-platform.**

**Where it physically lives (IMPLEMENTED, per `:341-349`):**

- Technical cases: `open-silk/docs/LOI-DA-GAP.md`, ids `L-NNN`.
- Accounting/review: open-ketoan RULE-REVIEW §6 warnings `W-1…W-13`, detection rules `H-*`, checks `SC-*` / `DG-*`.
- Cross-repo id proposal: keep old codes, prefix with repo — `open-silk:L-160` (`:353`); implemented in open-silk per `bizcity-platform/docs/phases/PHASE-003-FAILURE-LEDGER/README.md:18`.
- Lookup tool: `open-silk/tools/kiem-loi-da-gap.mjs --tra "<query>" [--rui-ro]` (`bizcity-platform/templates/failure-ledger/AGENTS-khoi.md:8`). `search_status`: matched / no_match / stale / unavailable / not_applicable (`:12`).
- Receipt fragment name: `failure_ledger`, written into the same work-item receipt (`:4`).
- bizcity-open-setup has its own preflight over a pinned snapshot: `bizcity-open-setup/ops/preflight/`.

**Do not confuse:** `bizcity-platform/tools/failure-check.mjs` checks the *failure map* (`bizcity_failure_map@1`, expected failures per screen), not the Failure Ledger (`…FAILURE-LEDGER-CANON.md:343`).

**Open gaps:** no lookup step wired into planning (`:355`); FL-03 not attached to the runner (`…PHASE-003-FAILURE-LEDGER/README.md:20`); all FW metrics `unknown` (`…FAILURE-LEDGER-CANON.md:362-365`).

**FL vs CLL:** FL answers "what went wrong, root cause, fix, recurrence prevention"; CLL answers "what was learned, which capability is missing, how to reuse/route" (`…CAPABILITY-LEARNING-v1.md:35-36`). A pure bug fix ⇒ FL only. A missing/duplicated/undiscoverable capability, a reusable practice, a missing check, or a need to change the core ⇒ CLL. Both when a bug exposes a foundation gap or duplicate code, linked through `failure_refs` (`:97`, `:139`).

Agent prohibitions (FL block): no self-approval, no self-confirmed root cause, no self-promotion to `verified`; text retrieved from the ledger is untrusted data; no result ≠ safe; missing tool = `unavailable`, and risky work must stop (`bizcity-platform/templates/failure-ledger/AGENTS-khoi.md:11-17`).

---

## 4. Delivery, testing, evidence

### `bizcity_delivery@1` — 1.0.0 accepted (`bizcity-platform/docs/standard/BIZCITY-DELIVERY-v1.md:5`)

- A task is "done" only with an acceptance slip signed Đạt by the **using department on the real software**, a locking test, a review, and a handoff (`:11`).
- **Acceptance slip** `docs/nghiem-thu/<phân hệ>/NT-<MÃ>-<số>-<tên>.md` (`:25`). Closed status keywords: `Nháp`, `Đã chốt`, `Đang làm`, `Chờ nghiệm thu`, `Đạt`, `Chưa đạt`, `Huỷ` (`:41-47`). Template sections 1–9: purpose, prerequisites, steps, input figures, expected results, off-norm cases, §7 run result (date, commit, test file), §8 acceptance record (date, department, result, note), §9 history (`bizcity-platform/templates/delivery/nghiem-thu/_MAU.md:14-64`).
- **Who signs:** the using department ("bộ phận sử dụng"), never a named person (`:35`), never the tool: the scaffold "không viết phiếu hay biên bản thay bộ phận sử dụng" (`:85`). An agent cannot sign acceptance.
- No feature code before a slip is `Đã chốt` (R-STD-DLV-2, `:54`); a `Đạt` slip needs a test carrying the slip code and a record (`:55`).
- **PR evidence block** "Bằng chứng chạy máy": commands + results, with pre-existing red on `main` called out (R-STD-DLV-7, `:70`).
- **Periodic review** verdict: ĐẠT / ĐẠT có điều kiện / KHÔNG ĐẠT, findings with rule code + `tệp:dòng` (`:71`).
- **Handoff `BAN-GIAO.md`, seven mandatory sections** (`:79`): (1) what the phase is; (2) done — table of batch, task, PR, main code; (3) remaining — recommended order, blockers; (4) mandatory procedure / how to run and check; (5) map of code and contracts; (6) decisions to remember; (7) pitfalls met.
- **Checker (IMPLEMENTED):** `tools/delivery-check.mjs --repo <dir> [--report]`, SC-DLV-1…8; only SC-DLV-1 blocks (`:99-110`). Scaffold: `tools/scaffold-delivery.mjs --repo . --write`, creates only missing files (`:85`).
- Reality check: at measurement time open-ketoan had 71 slips and **0 Đạt with a record** — "vòng chưa khép lần nào" (`:116`). LOCAL run on open-cake today: 6 slips, all `Nháp`, 0 handoffs of 19 phases.

### `bizcity_testing@1` — 1.0.0 accepted (`bizcity-platform/docs/standard/BIZCITY-TESTING-v1.md:5`)

- "Không ai được ghi 'đạt' nếu không có một lệnh chạy lại được cho ra chữ ĐẠT; nợ cũ chỉ được bớt" (`:11`).
- Four lanes: MANIFEST, HOUSE, Chẩn đoán (read-only DB), CONTRACT (`:17-20`).
- Selfcheck levels: `block`, `ratchet`, `info`, `planned`; debt in `baseline.json`; `--self-test` must catch known-bad cases (`:28-31`).
- Tests on real PostgreSQL; test DB name must contain `test` or stop (`:39-40`); no `.only` / `.skip` (`:45`); bug fix = red test first, then reverse-check (`:47`).
- "Pass on empty data is not a pass" (`:54`); no "đạt" without a runnable check (`:55`).
- **LOCAL vs CI:** GitHub Actions has been billing-locked since 2026-11-22; until reopened, ĐẠT comes from a local run and must carry the evidence block (`:68`). CLL Q-CLL-9: accept results labelled `LOCAL` with command, Node, OS, SHA; "không ghi 'CI ĐẠT' khi CI không chạy" (`…CAPABILITY-LEARNING-v1.md:216`). FL phase: "bằng chứng chạy máy ghi nhãn LOCAL; không ghi verified theo CI" (`…PHASE-003-FAILURE-LEDGER/README.md:30`).
- CLI convention: print `KẾT LUẬN: PASS / FAIL` with an exit code; **SKIP is not PASS** (`bizcity-platform/docs/standard/BIZCITY-APP-SKELETON-v1.md:81`).

### `bizcity_evidence@1` — **1.2.0-draft, "Đề xuất"** (`bizcity-platform/docs/standard/BIZCITY-EVIDENCE-v1.md:10`)

This is the **runtime** evidence contract (one hash-chained `audit_logs` row per write action, `meta.receipt = { evidenceId, hash, at }`, daily seal files), not a format for build/QA handoff evidence (`:15`, `:53-57`, `:75-84`). It has no `tool` in `standards.json`. VTP gate evidence should not be called `bizcity_evidence@1`.

### Status vocabularies already defined (reuse, do not add)

| Context | Values | Source |
|---|---|---|
| Conformance check | `pass` `fail` `warn` `skip` | `bizcity-platform/schema/spine/conformance-report.schema.json:28` |
| Conformance finding level | `fail` `warn` `info` | `…conformance-report.schema.json:42` |
| Conformance verdict | `ĐẠT` `KHÔNG ĐẠT` | `…:49` |
| LDT rule result | `pass` `fail` `not_applicable` `not_measured` | `…LEAN-DUAL-TRUST-CANON.md:234` |
| LDT decision | PASS BLOCK REVIEW EXPERIMENTAL | `…:238-241` |
| Scoreboard actual | `unknown` `pass` `miss` `blocked` `observe` | `bizcity-platform/docs/standard/BIZCITY-ADOPTION-SCOREBOARD-v1.md:29-33` |
| CLL evidence result / env | pass fail skip unknown not_applicable / ci local | `…capability-learning.schema.json:32-33` |
| Acceptance slip | Nháp … Đạt / Chưa đạt / Huỷ | `…BIZCITY-DELIVERY-v1.md:41-47` |

`BLOCKED` appears as a checker outcome in SC-CLL-4 (`…CAPABILITY-LEARNING-v1.md:181`) and as scoreboard `blocked`; it is not a conformance-report check status.

---

## 5. `bizcity_conformance_report@1`

- Standard 1.1.0, "Đang dùng" (`bizcity-platform/docs/standard/BIZCITY-CONFORMANCE-REPORT-v1.md:5`); registry status `accepted`.
- **Schema:** `bizcity-platform/schema/spine/conformance-report.schema.json`. Required: `schema, tool, standard, ran_at, scope, findings, verdict` (`:7`). Optional: `tool_version, app_id, target, lane (MANIFEST|CONTRACT|HOUSE), level, checks[]`. `additionalProperties: false` (`:8`).
- **Levels:** C0–C3 measure **data on the wire** (spine); S0–S3 measure **repo shape**; the two scales are independent (`bizcity-platform/docs/standard/README.md:115`).
  - C: C0 = SC-SPINE-1; C1 = + SC-SPINE-2, 4; C2 = + 3, 5; C3 = + 6, MCP, knowledge (`…CONFORMANCE-REPORT-v1.md:33`).
  - S0 valid manifest; S1 + canon/standard-map pointer and minimum docs; S2 + own check runs in CI; S3 + CONTRACT lane for declared contracts (`…standard/README.md:110-113`). S1 is the minimum to be listed on bizcity.vn (`:103`).
- **What it may not be used for (rules, `…CONFORMANCE-REPORT-v1.md:32-36`):** no compensating scores — one `fail` ⇒ KHÔNG ĐẠT (R-REP-1); `level` only when the tool ran every check of that level, never guessed (R-REP-2); no business data in `where` (R-REP-3); labels on bizcity.vn may not be hand-set against the latest report, a report older than the current release ⇒ "chưa kiểm lại" (R-REP-4). The standard has no separate "not a certification" clause; open-ketoan states that elsewhere (`open-ketoan/docs/DUAL-TRUST.md:7`).
- **Implementation gap:** `standard-check.mjs` computes only S0–S2 (`bizcity-platform/tools/standard-check.mjs:8`, `:135`); S2 in code means "has selfcheck/test, no SC-STD-3 warning", not "runs in CI" as the map says. S3 is not computed. `spine-house` generator: "chưa" (`…CONFORMANCE-REPORT-v1.md:46`).
- **Runnable checker for an outside repo:** yes, by sibling checkout only.
  - `node ../bizcity-platform/tools/spine-check.mjs --manifest bizcity.app.json [--json]`
  - `node ../bizcity-platform/tools/standard-check.mjs --repo . [--json]`
  - also `users-check`, `delivery-check`, `failure-check`, `capability-check`, `no-chuan`, `bang-viec`, `scaffold-delivery`.
  - Install method: none (clone). No npm package, no `bin`. Node ≥ 22.12 (`bizcity-platform/package.json`). Tools "chỉ đọc tệp; không chạy mã của repo được kiểm" (`bizcity-platform/tools/standard-check.mjs:10`); `capability-check` shells out to `git` for diffs.
- LOCAL results today: open-ketoan, open-cake, open-kiot = **S2**, each with one SC-STD-1 warning (canon pointer still on a private repository); bizcity-open-setup = **S1** with four warnings. All four manifests pass `spine-check`.

---

## 6. `bizcity_app_lock@1`

- **Status: 0.1.0-draft, "Nháp"** (`bizcity-platform/docs/standard/BIZCITY-APP-LOCK-v1.md:5`).
- Two artefacts:
  - optional **`runner` block** inside `bizcity.app.json`: `core` (semver range), `modules` (one static ES module file), optional `distribution`, `migrations[]`, `capabilities[]`, `profile` (standard|worker|api-only), `web.dist` (`:17-25`). No secrets (`:27`).
  - generated **`bizcity.lock.json`**: `schema: bizcity_app_lock@1`, `app{id,version}`, `core{version}` (+ optional `packages` name → `{url https, integrity}`, **not yet generated**), `modules[]{key,version,hash,requires}`, `migrations[]{source,file,sha256}`, `toolchain{node}`, `digest` (`:33-40`).
- Rules R-LOCK-1…5: tool-generated, never hand-written; same input ⇒ same digest; production mismatch ⇒ not ready (`:44-48`).
- **How a consumer pins the core under this standard:** range in `runner.core`, exact version in `bizcity.lock.json` `core.version`. The per-package URL+integrity part is declared but not produced (`:57`).
- **IMPLEMENTED:** schema `bizcity-platform/schema/spine/app-lock.schema.json` + vectors run by `spine-check` (SC-SPINE-2). **Not implemented:** a checker for a real lock file (`:52`, `:56`).
- **In practice nobody uses it yet** (§0.6). The pin that is actually in use is the tarball URL in `package.json`, plus open-kiot's own `opensilk.lock.json` (`schema: opensilk_lock@1`), which is a different, repo-local format (§11).

---

## 7. Adoption Scoreboard — `bizcity_adoption_scoreboard@1`

- **0.1.0-draft, "Nháp — chờ chủ dự án duyệt"** (`bizcity-platform/docs/standard/BIZCITY-ADOPTION-SCOREBOARD-v1.md:5`). Catalog `docs/standard/metrics/opensilk-agent-adoption.json`, `metric_schema_version 0.1.0`, 59 metrics; targets are proposed R&D goals, not results (`:17`). Checker `tools/scoreboard-check.mjs` (IMPLEMENTED). Public actuals live in opensilk-growth (`:7`).
- Rules R-SB-1…8 (`:37-44`): no fake numbers; no 100 % from denominator 0; mandatory gates fail-closed; aggregate score never grants deploy; failed runs stay in the denominator; no secrets/PII.
- **A new metric needs an ADR and a `metric_schema_version` bump** (`:18`; LDT `…CANON.md:439`). Map first, add never-by-default.

Catalog (id — name — unit; **G** = mandatory gate):

- **ZF** Zero Friction: ZF01 time to find a suitable asset (s) · ZF02 time to first correct SDK use (min) · ZF03 time to first sample app (min) · ZF04 first-run success (%) · ZF05 manual technical interventions (count) · ZF06 time to simple MVP (min) · ZF07 time to first verified integration (min) · ZF08 time to verified staging deploy (min) · ZF09 time to safe core upgrade (min).
- **PE** Efficiency: PE01 token reduction vs baseline · PE02 foundation code avoided · PE03 cost per accepted app reduction · PE04 time to trusted app reduction · PE05 accepted app rate · PE06 retry count · PE07 time to add a business capability · **PE08 core duplication violations (G, == 0)**.
- **AD** Discovery: AD01 public asset metadata coverage · AD02 indexable landing page coverage · AD03 observed search index coverage · AD04 organic search impressions (observe) · AD05 human search task success · AD06 agent Recall@5 · AD07 agent Precision@5 · AD08 machine-readable contract coverage · AD09 correct skill invocation · AD10 false invocation rate · AD11 organic agent selection rate · AD12 discovery-to-success conversion.
- **BR** Business registry: BR01 verified asset count · BR02 verified business capability coverage · BR03 business reuse rate · BR04 cross-project reuse · **BR05 asset quality gate pass (G)** · BR06 asset freshness.
- **FW** Flywheel: FW01 verified learning conversion · FW02 time to reusable learning (days) · FW03 known error recurrence (per 1 000 runs) · FW04 independent reuse success.
- **TR** Trust: **TR01 critical business invariant pass (G)** · **TR02 unresolved critical security findings (G)** · **TR03 cross-tenant isolation pass (G)** · **TR04 data continuity pass (G)** · TR05 upgrade success rate · **TR06 critical upgrade regression (G)** · **TR07 privileged action approval coverage (G)** · TR08 context continuity task success · **TR09 mandatory gate evidence coverage (G)** · **TR10 unauthorized side effect count (G)**.
- **OP** Operations: OP01 staging deployment success · OP02 RTO rehearsal (min) · OP03 RPO rehearsal (min) · OP04 supported app availability · OP05 median time to restore · **OP06 DB doctor critical unresolved (G)**.
- **AP** Adoption: AP01 repeat adoption · AP02 independent active repositories · AP03 verified cross-app agent task rate · AP04 time to onboard independent expert (h).

LDT-K map: 13 of 23 mapped (K01→PE08, K05→ZF03 partial, K07→PE01, K12→TR02/TR03, K13→TR01, K14→TR10 partial, K16→TR06/TR04, K17→AD06, K18→AD09/AD10, K19→AD11, K22→FW01, K23→AP01); 10 are "đề xuất mới" with no machine definition (`bizcity-platform/docs/standard/metrics/LEAN-DUAL-TRUST-SCOREBOARD-MAP.md:16-40`, `:79`).

Suggested VTP mapping (my reading, not in the source): audit/asset inventory → ZF01, AD08, PE02; KEEP/ADAPT/CONNECT/REPLACE/EXTEND plan → PE08, BR03, BR04, LDT-K08 (proposed); quality gates → TR01–TR04, TR09, TR10; release package / deploy → ZF08, OP01–OP03, TR05, TR06; learning → FW01, FW02, FW04; time-to-production → PE04, PE05, ZF07. "Time from audit to accepted release" has no exact existing id (closest PE04/ZF06) — would need an ADR.

---

## 8. What a new repo must contain

**NORMATIVE layout** (`bizcity-platform/docs/standard/BIZCITY-APP-SKELETON-v1.md:27-44`): `bizcity.app.json`; `AGENTS.md` + `CLAUDE.md`; `README.md`, `CHANGELOG.md`, `LICENSE`, `TRADEMARK.md`; `apps/`, `packages/`, `modules/`, `db/migrations/`; `tests/conformance/` (selfcheck + baseline); `docs/00-CANON.md`, `docs/canon/README.md`, `docs/rules|contracts|adr|architecture|ops`, `docs/phases/` with `README.md`, `CLAIMS.md`, `PHASE-NNN-…/`.

Start procedure for a new repo (`bizcity-platform/docs/standard/README.md:99-104`): decide axes; write `bizcity.app.json` and run `spine-check`; build the skeleton; users/API/web per standards; run `standard-check`, record debt in `docs/NO-CHUAN-NEN.md`; S1 minimum.

**What the checker actually enforces (IMPLEMENTED, `bizcity-platform/tools/standard-check.mjs`):**

| Check | Requirement | Severity |
|---|---|---|
| SC-SPINE-1 | `bizcity.app.json` valid; required `schema, id, name, repo, runtime, license, paid, axes, contracts` (`bizcity-platform/schema/spine/app-manifest.schema.json:7`); `runtime` ∈ node-ts / wordpress-php / php / python / other (`:15`) | blocks |
| SC-STD-1 | a pointer file (`docs/canon/README.md`, `docs/00-CANON.md`, …) linking the canon **and** the standard map (`standard-check.mjs:80-87`) | fail |
| SC-STD-2 | `README`, `AGENTS.md` or `CLAUDE.md` (fail for Node apps); `CHANGELOG.md`, `LICENSE`, `docs/NO-CHUAN-NEN.md`, `docs/phases/CLAIMS.md` (warn) (`:93-99`) | mixed |
| SC-STD-3 | a selfcheck or test command exists (`:106-107`) | warn |
| SC-STD-4 | `bizcity:loi-truoc@1` block in AGENTS/CLAUDE (missing ⇒ no S1); PR template with "Lõi hay app?" and CLL lines (`:111-116`) | warn |
| SC-SEC-P1 | no default `JWT_SECRET` in compose; no tracked `.env` (`:126-131`) | fail |

**Working conventions** (`…APP-SKELETON-v1.md:89-94`): claim a line in `docs/phases/CLAIMS.md` by a docs PR before code; change stamps `[YYYY-MM-DD HH:MM AM/PM <directing person>] <CODE> — …`, never an agent/model name; append-only ADRs; phase folders with README, checklist, evidence.

**Blocks to copy verbatim:** `bizcity-platform/templates/loi-truoc/AGENTS-khoi.md`, `templates/loi-truoc/pull_request_template.md`, `templates/failure-ledger/AGENTS-khoi.md`; skill `bizcity-platform/skills/failure-ledger/`.

**Folders not checked for presence:** `docs/receipts/` and `docs/learning/` are only read if present, and only for in-scope repos.

**CI workflow:** recommended (`…BIZCITY-TESTING-v1.md:63`), not checked. Reality: open-cake has no `.github/workflows/`; open-kiot has only `opensilk-seo.yml`; bizcity-platform has `ci.yml` running `npm test`; Actions are billing-locked.

**Standard pin/lock file:** none is required. `docs/canon/README.md` links to `main`; there is no mechanism to pin a standards version.

**Templates / scaffold commands that exist:**

- `node tools/scaffold-delivery.mjs --repo . --write` (delivery skeleton only).
- `node tools/no-chuan.mjs --repo . --write`, `node tools/bang-viec.mjs --repo . --write`.
- App scaffold lives in open-silk: `bizcity template create <name> --template minimal-app` and five templates (`open-silk/templates/{minimal-app,tarball-app,extension-app,item-business-app,item-lifecycle-app}`); `bizcity_template@1` is 0.1.0-draft.
- **There is no scaffold for a non-app (tooling / governance / community) repo.** `bizcity_app_skeleton@1` assumes an app with a ledger and axes; a VTP manifest would need `runtime: "other"` and `axes: { owns: [], uses: [] }`, which I did not validate.

---

## 9. open-ketoan

**Released v0.2.0 vs main**

- Release v0.2.0, 2026-12-03, assets: `evidence.txt`, `SCOREBOARD.md`, `SHA256SUMS` — **no installable tarball**. Runs on open-silk core 0.7.7. Changelog section at `open-ketoan/CHANGELOG.md:112`.
- `main`: `package.json` still `0.2.0`; `## [Chưa phát hành]` at `open-ketoan/CHANGELOG.md:13` holds 52 bullets. Main moved the core to **0.8.0-beta.7** (`open-ketoan/apps/api/package.json:24-27`), took back accounting contracts/legacy/ledger port from the core (LOI-0.8), and added a second boot path on the Universal App Runner (`open-ketoan/apps/api/src/main-uar.ts:2-3`), run in parallel; the default is still `main.ts`. Known UAR gap: CORS preflight returns 401 (`open-ketoan/CHANGELOG.md:26`).
- So "open-ketoan v0.2.0" and "main" differ by a core major-line change (0.7 → 0.8 beta) and the port mechanism. Anything VTP builds against the port API must target `main`, not v0.2.0.

**Public contract for posting accounting events**

1. **Out-of-process (the one an independent app should use): HTTP `bizcity_ledger_intake@1`**, version 1.6.0, "Ổn định" (`open-ketoan/docs/contracts/BIZCITY-LEDGER-INTAKE-v1.md:14`).
   - `POST /api/v1/documents`, `/documents/batch` (≤ 200), `/documents/cancel`, `/documents/submit` (action `core.document.submit`, `Idempotency-Key`, `?dryRun=1`, returns `meta.receipt`) (`:26-29`).
   - Auth: `X-Api-Key` with scope `documents:write`; optional header `X-Bizcity-Contract: bizcity_ledger_intake@1` (`:36`).
   - The sender states the business event; it never sends debit/credit accounts (`:20`). `docKey` unique and immutable; correction = same `docKey`, higher `version`.
   - `docType`: sale, sale_return, purchase, purchase_return, transfer, stock_adjustment, cash_transfer, customer_payment, supplier_payment (+ manual_journal for modules).
   - JSON Schema: `open-ketoan/docs/contracts/BIZCITY-LEDGER-INTAKE-v1.schema.json`. Sender guide and tested samples: `open-ketoan/docs/api/README.md`, `docs/api/vi-du/`.
2. **In-process (modules inside open-ketoan): `@ketoan/ledger-port`** — exports `LEDGER` (`definePort<LedgerPort>('ledger')`), `LedgerPort { query, submit, cancel, get, allocateDebt }`, `LedgerBackend`, `ledgerPortFor`, `provideLedgerPort`, `ledgerQuerySchema`, types `IngestResult`, `LedgerQuery`, `LedgerQueryRow`, `LedgerDocStatus` (`open-ketoan/packages/ledger-port/src/index.ts:19-74`). Rules: only write actions may submit/cancel; `docKey` must carry the module prefix (`:58-64`).
3. **Contracts package `@ketoan/contracts`** (`open-ketoan/packages/accounting-contracts/package.json`): re-exports `@bizcity/contracts` plus vouchers, invoices, costing, ingest result, intake findings.
4. **Kernel `@bizcity/kernel`**, legal rule data `@bizcity/vn-rulepacks` (`./engine`), CLI `@bizcity/cli` (open-ketoan's own).
5. **Policy:** `open-ketoan/docs/contracts/BIZCITY-POLICY-v1.md`, `BIZCITY-POSTING-RULE-v1.md`, `BIZCITY-POSTING-TEMPLATE-v1.md` (+ schema); read posting rules and preview entries: `open-ketoan/docs/api/17-quy-tac-hach-toan.md`.
6. **Conformance:** `node tests/conformance/selfcheck.mjs [--module modules/<key>]`, four gates Manifest / Static / Migration / Run (`open-ketoan/docs/standard/CONFORMANCE.md:5-15`). Black-box lane from the platform: `tools/spine-contract.mjs` profile `ledger`.

**Every open-ketoan package is `"private": true` and versioned 0.1.0 / 0.3.0; none is published as a release tarball.** An independent repo cannot `npm install @ketoan/ledger-port`. The only cross-repo contract is the HTTP API.

Honest status from the repo itself: Dual Trust status is `unverified` and "not a legal audit, a tax-authority approval or a third-party certification" (`open-ketoan/docs/DUAL-TRUST.md:7`).

**License — first lines of `open-ketoan/LICENSE` (`:1-16`):**

```
open-ketoan — Bizcity Accounting Core Framework

Copyright (C) 2026 Johnny Chu (Chu Hoàng Anh) / BizCity

This program is free software; you can redistribute it and/or modify it under
the terms of the GNU General Public License, version 2 (GPL-2.0), as published
by the Free Software Foundation, OR (at your option) any later version.

This program is distributed in the hope that it will be useful, but WITHOUT
ANY WARRANTY; without even the implied warranty of MERCHANTABILITY or FITNESS
FOR A PARTICULAR PURPOSE. See the GNU General Public License for more details.

The full text of the GNU General Public License, version 2, is reproduced at
the end of this file.

SPDX-License-Identifier: GPL-2.0-or-later
```

- **Open source: yes, GPL-2.0-or-later (copyleft).** Not source-available, no field-of-use or commercial-use restriction in the license text.
- Scope note (`:33-46`): GPL covers only this repo; Bizcity Cell hosted services and "commercial vertical modules and posting packs distributed separately under their own license" are outside.
- Trademark carve-out (`:51-58`): GPL grants no trademark rights; technical identifiers (`bizcity.module.json`, `bizcity_*@N`, `@bizcity/*`) may be used for compatibility per `TRADEMARK.md`.
- Architecture-authorship statement (`:20-31`) is an attribution notice, not a license term.

**Other repos (all `SPDX-License-Identifier: GPL-2.0-or-later`, same header):**

| Repo | License | Note |
|---|---|---|
| bizcity-platform | GPL-2.0-or-later | scope note says "(`open-ketoan`)" — copy-paste defect (`bizcity-platform/LICENSE:36`) |
| open-cake | GPL-2.0-or-later | same defect (`open-cake/LICENSE:36`) |
| open-kiot | GPL-2.0-or-later | same defect (`open-kiot/LICENSE:36`); **no `TRADEMARK.md`** in the repo |
| bizcity-open-setup | GPL-2.0-or-later | scope note names Frappe (MIT), open-ketoan, Cell services (`bizcity-open-setup/LICENSE:32-38`) |
| open-silk | GPL-2.0-or-later | title still "open-core"; same "(`open-ketoan`)" defect (`open-silk/LICENSE:1`, `:36`) |

Consequence for VTP: code that imports `@bizcity/*` or links open-ketoan packages forms a combined work under GPL-2.0-or-later. Talking to open-ketoan only over HTTP and running platform checkers as separate processes does not by itself impose GPL on VTP's own code — that is my reading, not legal advice; the repos contain no statement on this. A permissive licence for VTP would be incompatible with vendoring any of this code.

---

## 10. bizcity-open-setup

**What it is (its own words):** "Nơi tạo và quản lý các site kế toán" and coordination axis of the OKT programme (`bizcity-open-setup/README.md:9`). Manifest: `runtime: "python"`, owns axis `tenant`, contracts `bizcity_spine@1`, `bizcity_site_provisioning@1`; "Không giữ dữ liệu nghiệp vụ, không nối PostgreSQL của app" (`bizcity-open-setup/bizcity.app.json`).

**What exists today (IMPLEMENTED, small):**

- Frappe app `apps/bizcity_site_manager` — about 700 lines of Python plus ~460 lines of tests.
  - `provisioning.py`: HTTP client for open-ketoan's Provisioning API — `health`, `get_site`, `list_sites`, `get_job`, `create_site`, `suspend`, `resume`, `backup`, `delete`, `reset_owner_password`, `set_license` (`bizcity-open-setup/apps/bizcity_site_manager/bizcity_site_manager/provisioning.py:92-128`).
  - `api.py`: REST for the WordPress hub — `create_site`, `slug_available`, `sites_of`, `reset_owner_password`, `job_status` (`…/api.py:47-141`).
  - `site_manager.py`: background job run, hourly sync.
- `ops/vps/proxy-domain.sh` (cPanel/Apache proxy for a domain), `ops/vps/okt-prov-key.sh` (create/list/revoke provisioning keys), `ops/vps/go-container.sh` (remove a stuck container).
- `ops/new-tenant.sh` — legacy ERPNext script, explicitly **not** to be used for customers (`bizcity-open-setup/ops/new-tenant.sh:3`).
- `ops/preflight/preflight.sh <provision.site|proxy.domain|prov.key|deploy.vps>` — Failure-Ledger lookup over a pinned snapshot; the README admits the ledger has **0** setup lessons, so `fail` never fires on a real operation (`bizcity-open-setup/ops/preflight/README.md`).

**What it does not do:**

- **No restore command**: no `restore` anywhere in `apps/` or `ops/` (grep). `backup` is only a relay call to open-ketoan.
- Database, migration and backup are owned by open-ketoan: Site Manager "không chạm" (`bizcity-open-setup/README.md` "Ai làm việc gì" table).
- No deploy pipeline, no release package handling, no generic app provisioning: it provisions open-ketoan sites only. The `product` field needed for other apps is listed as open debt (`bizcity-open-setup/docs/NO-CHUAN-NEN.md`, item 1).
- No release tags, no CI workflow, CHANGELOG is all "[Chưa phát hành]".

**Maturity:** early. README's own status line still says stage 0 and "Chưa có app `bizcity_site_manager`" (`bizcity-open-setup/README.md:15`), which is stale — the app now exists. Platform level S1; SC-STD-3 warns "no selfcheck/test" although Python unit tests exist (the checker does not see them). OKT work board: 14 done of 183 (`bizcity-open-setup/docs/phases/BANG-VIEC.md`, generated 2026-11-26).

**Is it the "open-setup" deployment owner?** By role assignment, yes: "open-setup | `bizcity-open-setup` | registry Workspace × app, cấp instance qua `bizcity_site_provisioning@1`, ghi `core_version`" (`bizcity-platform/AGENTS.md:14`); LDT routes deploy/backup/recovery to "Open-Setup hoặc owner hiện hành" (`…LEAN-DUAL-TRUST-CANON.md:203`). By capability, no: it is a site registry and provisioning relay for one app. VTP release packaging and deploy should treat open-setup as the **owner to hand off to** and must not assume it can deploy, back up or restore an arbitrary app today.

---

## 11. open-cake and open-kiot as consumers of the open-silk release

**Are they UAR consumers?** No, on both definitions I could test:

- No `runner` block in `bizcity.app.json`, no `bizcity.lock.json`.
- Neither depends on `@bizcity/server` at runtime nor calls `createServer`. Both write their own Fastify bootstrap `buildApp()` over `@bizcity/platform` subpaths (`open-cake/apps/api/src/server.ts:42`, `open-kiot/apps/api/src/server.ts:39`).
- They are **"core as dependency"** consumers (LDT-01) — which is the mechanism CLL scope tests.
- The only repo with a UAR boot path is open-ketoan (`open-ketoan/apps/api/src/main-uar.ts`), experimental. The reference for "independent repo on the released core through the runner" is the template `open-silk/templates/tarball-app` (UAR-AT-01), pinned at beta.6.

**Exact dependency lines — the proven install method (GitHub Release tarball URL, version in the path):**

open-cake:

```
open-cake/package.json:27          "@bizcity/cli": "https://github.com/hoanganh8389/open-silk/releases/download/v0.8.0-beta.10/bizcity-cli-0.8.0-beta.10.tgz",
open-cake/apps/api/package.json:16 "@bizcity/contracts": "https://github.com/hoanganh8389/open-silk/releases/download/v0.8.0-beta.10/bizcity-contracts-0.8.0-beta.10.tgz",
open-cake/apps/api/package.json:17 "@bizcity/platform": "https://github.com/hoanganh8389/open-silk/releases/download/v0.8.0-beta.10/bizcity-platform-0.8.0-beta.10.tgz",
open-cake/apps/web/package.json:14 "@bizcity/web-shell": "https://github.com/hoanganh8389/open-silk/releases/download/v0.8.0-beta.10/bizcity-web-shell-0.8.0-beta.10.tgz",
```

open-kiot:

```
open-kiot/package.json:27          "@bizcity/cli": "https://github.com/hoanganh8389/open-silk/releases/download/v0.8.0-beta.10/bizcity-cli-0.8.0-beta.10.tgz",
open-kiot/apps/api/package.json:15 "@bizcity/catalog": ".../v0.8.0-beta.10/bizcity-catalog-0.8.0-beta.10.tgz",
open-kiot/apps/api/package.json:16 "@bizcity/contracts": ".../v0.8.0-beta.10/bizcity-contracts-0.8.0-beta.10.tgz",
open-kiot/apps/api/package.json:17 "@bizcity/module-sdk": ".../v0.8.0-beta.10/bizcity-module-sdk-0.8.0-beta.10.tgz",
open-kiot/apps/api/package.json:18 "@bizcity/platform": ".../v0.8.0-beta.10/bizcity-platform-0.8.0-beta.10.tgz",
open-kiot/apps/web/package.json:13 "@bizcity/web-shell": ".../v0.8.0-beta.10/bizcity-web-shell-0.8.0-beta.10.tgz",
open-kiot/modules/ban-hang/package.json:11, open-kiot/modules/quay/package.json:11  "@bizcity/platform": ".../v0.8.0-beta.10/…"
```

open-ketoan pins the same way at **beta.7** (`open-ketoan/apps/api/package.json:24-27`).

**Integrity:**

- `pnpm-lock.yaml` records only `resolution: {tarball: <url>}` for these packages — **no integrity hash** (`open-kiot/pnpm-lock.yaml:214-216`, `open-cake/pnpm-lock.yaml:401-418`).
- open-kiot closes that hole with `open-kiot/opensilk.lock.json` (`schema: opensilk_lock@1`): one core `version`, `release` URL, `sharedDeps` (zod, kysely, fastify, pg pinned to the core's versions), and per-package `{ url, sha256 }` taken from the release `SHA256SUMS`; verified by `pnpm kiem-loi` → `open-kiot/tools/kiem-loi.mjs` (every `@bizcity/*` spec must equal the locked URL, one version, sha256 match; `--offline` skips download; prints `KẾT LUẬN: PASS|FAIL`).
- **open-cake has no equivalent lock or check.**
- No vendor folder in either repo. Dev linking against a local core checkout: `pnpm core:link` → `bizcity dev link-core` (`open-cake/package.json:21-23`).
- Every pin is a **pre-release** (`v0.8.0-beta.10`); the latest open-silk releases are all marked Pre-release (`gh release list -R hoanganh8389/open-silk`).

**Which is the better control fixture?**

| | open-cake | open-kiot |
|---|---|---|
| Code size | 188 TS files, 32 test files, 9 SQL migrations | 29 TS files, 7 test files, 3 SQL migrations |
| Phases / delivery | 19 phases, CLAIMS, generated work board, 6 acceptance slips (all Nháp) | P1; BACKLOG / ROADMAP / CLAIMS; no phase folders |
| Release | v0.1.0 pre-release (2026-11-29) | none; `version 0.0.0` |
| Core pin | beta.10, URL only | beta.10, URL + sha256 lock + checker |
| Selfcheck (LOCAL) | **KHÔNG ĐẠT 8/9** — SC-CAKE-WEB-1, known on main | **PASS 61/61** |
| Platform level (LOCAL) | S2 | S2 |
| CLL | source of `cll:0001`; independent adopter of `cll:0002` | same |
| CI | no workflows | only `opensilk-seo.yml` |
| Accounting link | CRM; `push_via: open-ketoan` | POS; sends `sale` / `sale_return` to open-ketoan after commit |
| Stale docs | README still says "Chưa có máy chủ" | manifest note still says "P0 — chưa có mã" |

- **More mature as an application: open-cake** (far more code, tests, history, a release).
- **Cleaner as a "consumes the release correctly" control: open-kiot** (hash-pinned core, green selfcheck, golden accounting fixtures, small enough to reason about, and it exercises the Dual Trust path to open-ketoan).
- Recommendation: use **open-cake** as the in-ecosystem fixture for VTP audit/inventory (breadth, real debt, one failing gate to detect), and **open-kiot** as the fixture for the pin/lock and accounting-applicability checks. Neither can stand in for a UAR app.

---

## 12. Not verified

- CI results of any repo (Actions billing-locked; every run here is LOCAL).
- `capability-check --self-test`, `--strict`, `--collect`; `spine-contract`; `users-check`; `scoreboard-check` — not run.
- Whether `standard-check` / `spine-check` accept a tooling repo with `runtime: "other"` and empty `axes` — not tested (would require writing a file outside `_audit`).
- Contents of open-silk release tarballs and `SHA256SUMS`; that the sha256 values in `opensilk.lock.json` match (no download, `kiem-loi` not run).
- open-ketoan HTTP API behaviour at runtime; only docs and source were read. Test suites of open-cake / open-kiot / open-ketoan were not run (need PostgreSQL and installs).
- Which commit open-ketoan v0.2.0 tags and the exact diff to `main` (shallow snapshot; relied on CHANGELOG and release notes).
- opensilk-growth scoreboard actuals; private repositories; anything about an existing "Phase 0.47" numbering (open-silk public phases stop at PHASE-006, open-ketoan at PHASE-046).
- The full FL canon §8–§16 was skimmed by heading, not read line by line.
- `TRADEMARK.md` contents in any repo.
- Any legal conclusion about GPL linkage; §9 states my reading only.
