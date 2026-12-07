# Audit: clone-everything and the OpenSilk skill family — facts for "vibe-to-production" (VTP)

Date: 2026-12-07. Read-only audit of the snapshots under `D:\projects\vtp-ref\`. Citations are `repo/path:line`.
Legend: **[code]** = verified by reading code or running it · **[doc]** = stated in docs only · **[unverified]** = could not check.

Snapshot HEADs (from `git rev-parse`): clone-everything `e557ae3a9c` · excel-to-anything `6af9bba739` · screenshot-to-anything `8c015f9e48` · opensilk-skills `ebe8792ae1` · opensilk-erp-kit `d221228aed` · opensilk-agent-kit `c2f564b6b9` · opensilk-benchmarks `b3f1cc81d5` · opensilk-growth `d7ebc85009`.

## 0. What I ran (all read-only; `git status --short` was empty afterwards in every repo I ran something in)

| Command (cwd) | Result |
| --- | --- |
| `node --test` (clone-everything, Node v24.15.0) | 10 pass, 0 fail |
| `node cli.ts check examples/contract-management.md` | `READY`, exit 0 |
| `node cli.ts connect examples/supply-chain/{purchasing,inventory,accounting}.md` | `CONNECTED`, exit 0 |
| `node cli.ts spec examples/contract-management.md --out <scratchpad>` | exit 0; output byte-identical to `examples/contract-management.out/business-spec.json` |
| `node --test test/*.test.mjs` (opensilk-skills) | 10 pass, 0 fail |
| `node --test test/*.test.mjs` (opensilk-growth) | 24 pass, 0 fail |
| `node --test test/*.test.mjs` (opensilk-benchmarks) | 14 pass, 0 fail |
| `node tools/report.mjs --check` (opensilk-benchmarks) | `BENCHMARKS.md up to date`, exit 0 |
| `node automation/audit-readme/run.mjs --repo <r> --dir ../<r>` (opensilk-growth; **without** `--report`, which writes a file) | clone-everything 97/100 exit 0 · excel-to-anything 94 exit 0 · opensilk-benchmarks 94 exit 0 · opensilk-skills 100 exit 0 · **screenshot-to-anything exit 1** (`[registry]`: not registered and no `docs/geo.json`) |
| Two throw-away scripts in my scratchpad (outside the snapshots) importing `clone-everything/mod.ts` and `excel-to-anything/tests/helpers.ts` (the repo's own mini validator) | see §1.5, §1.6, §2 |

Not run: `npm run audit` in opensilk-growth (it passes `--report reports/seo-audit.md`, which writes into the repo — `opensilk-growth/package.json:10`); the test suites of excel-to-anything and screenshot-to-anything (no `node_modules`; they need `npm install`); anything needing the network.

---

## 1. The contracts in `clone-everything/contracts/`

### 1.1 business-spec.schema.json

- Draft 2020-12; `$id` = `https://github.com/hoanganh8389/clone-everything/blob/main/contracts/business-spec.schema.json`; title `BusinessSpec (clone_everything_spec@2)` (`clone-everything/contracts/business-spec.schema.json:2-4`). The version marker is the instance field `schema` = const `clone_everything_spec@2` (`:9`).
- **Required top level:** `schema, app, purpose, contracts, route, fit` (`:7`). Optional: `reports`, `outOfScope` (string arrays, `:12-13`). The code always emits both (`clone-everything/mod.ts:501-502`).
- **`route`** requires `kit, repo, reason`; `kit` enum = `opensilk-agent-kit | opensilk-crm-kit | opensilk-accounting-kit | opensilk-erp-kit`; `repo` format uri (`:14-23`).
- **`fit`** requires `level, reasons`; `level` enum `high | conditional | needs-proof`; `reasons` string[] (`:24-31`).
- **`contracts`** requires all nine keys: `entity, masterData, document, workflow, permission, rule, integration, acceptance, traceability` (`:34`). Each is `$defs/contract` = `{ opensilk, items }`, both required (`:88-95`), with `opensilk` pinned per contract:

| Contract | `opensilk` const | Required item fields | Lines |
| --- | --- | --- | --- |
| entity | `module` | `name, fields[{name (required), ref?}], relations[], source` | `:36-40`, `:101-113` |
| masterData | `master-data` | `name` (enum `partner, employee, item, branch, warehouse, unit, account, contact`), `authority` (const `opensilk-core`), `usedBy[]`; `source` optional | `:41-45`, `:114-123` |
| document | `documents` | `entity, states (minItems 2), initial, final[]` — **no `source`** | `:46-50`, `:124-133` |
| workflow | `documents` | `entity, from, to, source`; optional `guard`, `action` | `:51-55`, `:134-145` |
| permission | `authz` | `name, can, scope (own / branch / all), source` | `:56-60`, `:146-155` |
| rule | `app` | `id` (`^BR-\d+$`), `text`, `source` | `:61-65`, `:156-160` |
| integration | `sync` | `kind (publish / consume / api / other), name, text, delivery (outbox / inbox / rest / connector), source`; optional `from` | `:66-70`, `:161-172` |
| acceptance | `app` | `acceptance.schema.json#/$defs/test`, see 1.2 | `:71-75` |
| traceability | `app` | `id, section, line` (line integer ≥ 1) | `:76-83` |

- `$defs/source` = `{ section: string, line: integer ≥ 1 }`, both required (`:96-100`).

### 1.2 acceptance.schema.json

Top level is an **array** of `test`; `test` requires `id (^AT-\d+$), given, when, then, raw, rules[] (each ^BR-\d+$), source{section, line}` (`clone-everything/contracts/acceptance.schema.json:6-25`). No version const. Nothing in the repo writes a standalone JSON file of this shape: `spec` writes `acceptance-tests.md`, a markdown checklist (`clone-everything/mod.ts:310-326`, `cli.ts:175`). The schema is only reached through the `$ref` from business-spec.

### 1.3 build-report.schema.json

Title `Build report (clone_everything_build_report@1)`; required `schema, app, agent, model, steps, tokens, acceptance, reused, gaps, interventions` (`clone-everything/contracts/build-report.schema.json:4-7`). `steps` is exactly 6 items of `{step 1..6, name, targetMinutes, minutes: number|null}` (`:13-27`); `tokens {input, output}` integer|null (`:28-32`); `acceptance {passed[], failed[], skipped[]}` (`:33-41`); `gaps[{capability, what}]` (`:43-51`); `interventions` integer ≥ 0 (`:52`). The six steps and their 10-minute budget are hard-coded for the *build-from-document* flow (`clone-everything/mod.ts:351-358`).

### 1.4 Traceability: the business document only

- A traceability item is `{ id, section, line }`: a heading title and a 1-based line of **the business document** (`business-spec.schema.json:77-82`; its description: "every item points back to a line of the business document"). `$defs/source` is the same pair (`:96-100`).
- No field for repository, file path, symbol, commit SHA, evidence id or confidence exists anywhere in the three schemas.
- The code agrees: `Source { section; line }` (`clone-everything/mod.ts:20-23`); trace ids are `entity:<name>`, `transition:<e>:<from>-><to>`, `role:<name>`, `BR-n`, `<kind>:<name>`, `AT-n` (`mod.ts:488-495`). Master data and document items are not in the trace list.

### 1.5 `additionalProperties`

`grep additionalProperties clone-everything/contracts` → **no match**. None of the three schemas is closed, so extension fields validate today. Confirmed by running: adding `source.kind/commit` at top level, `file` / `symbol` / `confidence` on a rule's `source`, and `sha` on a trace item gave zero errors with the repo family's mini validator. What does block:

- removing `line` from a `source` → `missing line` (every item still needs a document line);
- `route.kit` outside the four-kit enum → error (an AS-IS spec of an arbitrary repo has no honest value here);
- `masterData.items[].name` outside the eight-name enum, or `authority` ≠ `opensilk-core` → error;
- every `opensilk` const (an AS-IS spec must still say `entity.opensilk = "module"`, and so on).

Caveat: open schemas are not a compatibility promise. `clone-everything/AGENTS.md:14` says "Change the schema and `mod.ts` together", and the sibling repos do close their own schemas (`excel-to-anything/contracts/traceability.schema.json:8,13,22`). An upstream `additionalProperties: false` would break in-band extensions.

### 1.6 Code versus schema (found by running)

- **Nothing in clone-everything validates a spec against the schema.** No `ajv`, no validator, no test that loads `contracts/*.json`; a grep for `business-spec.schema|ajv` in code finds only a doc comment (`clone-everything/mod.ts:149`). The schema documents what `toSpec` emits.
- `toSpec` can emit a schema-invalid spec. A `## Master data` bullet `- product (catalog)` yields `masterData.items[0].name = "product"` (`mod.ts:442`, `:571-575`: no enum check) while `checkDoc` reports `ok: true`; the schema rejects it (`business-spec.schema.json:118`). Reproduced with a scratch script.
- The only schema validation of a BusinessSpec in the family is one **test** in excel-to-anything (`excel-to-anything/tests/handoff.test.ts:85-86`), using a hand-written subset validator (`excel-to-anything/tests/helpers.ts:1-55`: type, const, enum, pattern, required, properties, `additionalProperties: false`, items, cross-file `$ref`; **no** `minItems / maxItems / minLength / minimum / format`). So `states minItems 2`, `line ≥ 1`, `steps` exactly 6 and `repo` uri are enforced nowhere.

---

## 2. Tooling that exists and runs

- **CLI** `clone-everything/cli.ts` (198 lines): `new | check | spec | connect | prompt | install-skill` (`cli.ts:23-32`). Runs directly on Node ≥ 22.18 type stripping (`package.json:17-19`, `cli.ts:3`). No runtime dependency (`clone-everything/package.json` has no `dependencies` key).
- **Library** `clone-everything/mod.ts` (674 lines, "Pure functions (no I/O)", `mod.ts:6`): `parseSections, checkDoc, toSpec, acceptanceChecklist, buildReportSkeleton, connect, route, fit, STEPS, REQUIRED_SECTIONS, SHARED_MASTER_DATA`.
- **"Validation" means `checkDoc` on the markdown**, not JSON-Schema validation. Finding codes: `CE-TITLE, CE-PLACEHOLDER, CE-SECTION, CE-EMPTY, CE-RECORDS, CE-FIELDS, CE-MASTER, CE-RULES, CE-TESTS, CE-GWT, CE-COVERAGE, CE-WORKFLOW, CE-GUARD, CE-SCOPE` (`mod.ts:242-301`); `connect` adds `CE-NO-PUBLISHER, CE-MANY-PUBLISHERS, CE-UNUSED-EVENT` (`mod.ts:386-413`). Exit 0 ready, 1 not ready, 2 usage (`cli.ts:131-188`).
- **No command takes a `business-spec.json` and validates it.** The only input the tool accepts is a business document in markdown.
- **Fixtures to validate VTP output against:**
  - `clone-everything/examples/contract-management.out/{business-spec.json, acceptance-tests.md, build-report.json}` (regenerated byte-identical today);
  - `excel-to-anything/examples/quotation/app/spec/clone/business-spec.json`;
  - `screenshot-to-anything/examples/{quotation,inventory}/spec/clone/business-spec.json`.
  All four specs and their four build reports validate against the clone-everything schemas with the excel-to-anything mini validator (0 errors, scratch run). Five READY business documents are listed in `clone-everything/mod.test.ts:8-14`.
- **Tests:** `clone-everything/mod.test.ts` (10 tests); CI runs `node --test` and `npm run check:examples` (`clone-everything/.github/workflows/test.yml:10-11`).
- **Distribution:**
  - npm registry: `"private": true` (`clone-everything/package.json:4`), so it cannot be published as is. The install path is the GitHub tarball: `npx -y github:hoanganh8389/clone-everything …` (`skills/clone-everything/SKILL.md:10`; `CHANGELOG.md` "Unreleased"). `prepare` builds `dist/` with Node's `stripTypeScriptTypes` (`scripts/build.mjs:3-20`). The siblings consume it as a git dependency pinned to a commit (`excel-to-anything/package.json:33`, `screenshot-to-anything/package.json:37`).
  - JSR: `@opensilk/clone-everything` 0.2.0 is declared (`clone-everything/jsr.json:2-3`) with a publish workflow on `v*` tags (`.github/workflows/publish.yml:1-17`). **[unverified]** whether a JSR release exists (no network check; the shallow snapshot has no tags).
  - screenshot-to-anything says so itself: "`npx -y github:…` until the npm package is published" (`screenshot-to-anything/skills/screenshot-to-anything/SKILL.md:35`).

---

## 3. Skill packaging and workflow

- Layout: `skills/clone-everything/SKILL.md` (47 lines; YAML frontmatter `name` + `description` with "Use when …", `:1-4`) plus `references/{understand, business-spec, clone-app, clone-repo, build, verify, connect}.md` (25–43 lines each). The root `SKILL.md` is a tested mirror with repo-relative links (`clone-everything/mod.test.ts:77-80`). `install-skill` copies the 8 files into `<project>/.claude/skills` and `<project>/.agents/skills` (`cli.ts:70-79`, `:119-130`). There are no scripts inside the skill folder; the skill calls the CLI.
- Six steps, 10 minutes (`skills/clone-everything/SKILL.md:12-21`): 1 read and check the document (1 m) → 2 BusinessSpec + acceptance tests (2 m) → 3 init OpenSilk, generate the module (1 m) → 4 business logic and screens (3 m) → 5 tests, self-fix (2 m) → 6 start, check connections (1 m). Approval gate before code: "Show the user the plan … **Wait for approval.**" (`:32`).
- "fit" and "plan" are not separate steps. `route` and `fit` are computed inside `toSpec` (`mod.ts:517-518`); the plan comes from the kit tool `opensilk.mjs plan` (`references/build.md:7-12`; `opensilk-agent-kit/tools/opensilk.mjs:5-8`).

| Part | Deterministic script | LLM instruction |
| --- | --- | --- |
| document → sections → spec | yes: regex / bullet parser (`mod.ts:207-239`, `:415-520`) | — |
| readiness check | yes (`checkDoc`) | turning findings into questions for the user (`references/understand.md:13-23`) |
| route (kit) | yes: keyword count, app name weighted ×3 (`mod.ts:527-545`) | — |
| fit | yes: keyword lists, thresholds > 6 records, > 4 integrations (`mod.ts:547-569`) | — |
| multi-app connect | yes (`mod.ts:386-413`) | — |
| kit plan / fetch / verify | yes, in the kit (`opensilk-agent-kit/tools/opensilk.mjs`) | — |
| **writing the business document** (from a person, an app, or a repo) | no | yes (`references/clone-app.md`, `references/clone-repo.md`) |
| building the module, rules, screens | no | yes (`references/build.md:16-29`) |
| a test per `AT-n`, self-fix | no | yes (`references/verify.md:5-10`) |
| build report (minutes, tokens, gaps) | skeleton only (`mod.ts:361-374`) | filled in by the agent, self-reported (`references/verify.md:18-28`) |

Skeptical notes:

- The "extraction" is a line parser over a fixed markdown format. The quality of the BusinessSpec equals the quality of the markdown a person or an agent wrote.
- The 10 minutes and the 90% are targets. The 10-app benchmark is "planned, nothing measured yet" (`clone-everything/benchmarks/README.md:3`).
- Build-report numbers are typed by the agent and checked by nothing (compare opensilk-benchmarks, where tokens must come from a transcript parser, §7).

### 3.1 `clone-repo.md` already claims the "repo → app" route, as an instruction only

`skills/clone-everything/references/clone-repo.md` (29 lines) is VTP's starting point: read schema / migrations / models → records; status enums → workflow; validation → rules; role checks → roles; jobs / webhooks → integrations; tests / fixtures → acceptance (`:9-17`); skip auth, ORM, CRUD, UI, build config (`:19`); write `business-doc.md` and "note in a comment where it came from (`<!-- from app/Services/OrderService.php:120 -->`)" (`:23`); "Ask the user to confirm the rules: code often contains dead branches and old bugs that are not business rules" (`:23`); check the source's licence first (`:29`). The skill description also triggers on "an existing repository" (`SKILL.md:3`).

It has no code behind it. And the one provenance mechanism it prescribes is destroyed by the parser: HTML comments are stripped before parsing (`mod.ts:215-222`, `:236`), so `<!-- from src/a.ts:120 -->` never reaches `business-spec.json`. Verified: the rule's `source` came out as `{section: "Business rules", line: 11}` only.

---

## 4. excel-to-anything and screenshot-to-anything

Both emit **the same** BusinessSpec, by calling clone-everything's own code, and keep their provenance in sidecar files. Neither defines a second spec.

- excel-to-anything: "reuses Clone Everything's schemas as they are … This folder only holds Excel-specific sidecars" (`excel-to-anything/contracts/README.md:3`). Code: `import { checkDoc, toSpec, acceptanceChecklist, buildReportSkeleton } from 'clone-everything'` (`src/handoff/gate.ts:9`); `spec()` writes `.clone/business-spec.json` from `toSpec(doc)` (`gate.ts:111-127`). Pinned commit `9df7aa9f…` (`package.json:33`, `kit-lock.json:5`), older than the audited HEAD `e557ae3a9c`.
- screenshot-to-anything: the same import (`screenshot-to-anything/src/gate/gate.ts:16`), `spec()` at `gate.ts:172-185`; pinned commit `3f59c4a7…` (`package.json:37`).
- Committed specs carry `"schema": "clone_everything_spec@2"` (`excel-to-anything/examples/quotation/app/spec/clone/business-spec.json:2`).

The pipeline both share (the reusable pattern for VTP):

1. **Read-only, hashed intake** → `manifest.json` with SHA-256 and tool versions (`excel-to-anything/skills/excel-to-anything/SKILL.md:14`; `s2a inspect`).
2. **Evidence file** with ids `EV-nnn`, a status and a method (`excel_evidence@1`; `s2a_evidence@1`, `screenshot-to-anything/contracts/screenshot-evidence.schema.json:14,46-59`).
3. **Draft `business-doc.md`** in the Clone Everything format. What only a person knows stays `<to confirm: …>`, which `checkDoc` rejects as `CE-PLACEHOLDER` (`clone-everything/mod.ts:247-250`); plus `questions.md`.
4. **Sidecar `traceability.json`**: business-document line → evidence ids → location in the source.
   - Excel: `excel_traceability@1`, `source {name, sha256}`, `links[{id, kind, evidence[EV-n], where[ranges], line}]`, closed (`excel-to-anything/contracts/traceability.schema.json:7-31`). Its description states the design decision: "Clone Everything's BusinessSpec is not changed; this file carries the Excel provenance next to it" (`:5`).
   - Screenshots: `s2a_traceability@1` with `documentSha256`, `confirmedEvidence`, `regions[{evidence, image, bbox, text}]` (`screenshot-to-anything/contracts/traceability.schema.json:14-121`).
5. **Gate**: `checkDoc` + every `BR-n` cites an `EV-n` or is marked `(new requirement)` + every `AT-n` cites a real `BR-n` + no blocking question open + the source hash is unchanged (+ a person's `confirmation.json` for screenshots) (`screenshot-to-anything/src/gate/gate.ts:77-125`; `excel-to-anything/skills/excel-to-anything/SKILL.md:30`). Exit code 4 = gate closed (`excel-to-anything/cli.ts:13`).
6. **Spec** through clone-everything, then **verify** against the source (`parity-report`, `verification-report`: VERIFIED / PARTIAL / BLOCKED).

Deterministic versus model: neither CLI calls a model ("Deterministic commands: no AI model, no network", `excel-to-anything/cli.ts:3`; "Nothing here calls a model", `screenshot-to-anything/cli.ts` HELP). For screenshots the reading is done by the user's agent, an OCR engine or a person, who writes a provider-neutral `observations.json` (`s2a_observations@1`, closed schema, `screenshot-to-anything/contracts/observations.schema.json:5-23`); `extract` turns observations into evidence.

Reusable for VTP's HTML / Excel / screenshot intake:

- **Excel and screenshots: reuse the two tools as they are** (call the CLI or import `mod.ts`). Do not re-implement workbook reading, redaction, evidence or gates.
- A dependency-free JSON-Schema subset validator exists twice: at runtime in `screenshot-to-anything/src/schema.ts:1-57` (local `$ref` only, so it cannot resolve business-spec's cross-file `$ref`; exported through `mod.ts`, see `tests/contracts.test.ts:7`), and test-only in `excel-to-anything/tests/helpers.ts:1-55` (handles cross-file `$ref`).
- `ui-spec.schema.json` ("UI spec (presentation only)", `screenshot-to-anything/contracts/ui-spec.schema.json:3`) is the only presentation contract in the family.
- **HTML: nothing.** No file under `src/` or `contracts/` of either repo mentions HTML (grep, 0 hits). HTML intake is a real gap. The closest reusable pieces are the `observations.json` contract (regions, components, text) and the evidence → draft → gate chain.
- Both local benchmark files measure deterministic steps only (`excel-to-anything/benchmarks/results/2026-12-01.json`: `"scope": "deterministic steps only (inspect, extract); the agent comparison is not measured"`).

Not verified: that the two test suites pass (they need `npm install`); the release tags v0.2.0 and v0.1.0 (shallow snapshots; the `package.json:3` versions match).

---

## 5. opensilk-skills

- Six skills under `skills/*/SKILL.md`: `opensilk-accounting` (64 lines), `opensilk-crm` (56), `opensilk-erp` (63), `opensilk-geo` (45), `opensilk-init` (69), `opensilk-start` (40). Only `opensilk-start` lives here; `init / crm / accounting / erp` are **mirrors** of their home kits and must not be edited here (`opensilk-skills/AGENTS.md:3`); `opensilk-geo`'s home is opensilk-growth (`opensilk-growth/registry/skills.json:12`).
- Format: YAML frontmatter `name` + `description`, markdown body; no scripts or reference folders in this repo. The repo is also a Claude Code plugin and marketplace (`.claude-plugin/plugin.json`, `.claude-plugin/marketplace.json`).
- Rules for a new skill (`opensilk-skills/AGENTS.md:4-6`): folder name = frontmatter `name`; the description says what it builds and "Use when …"; register it in opensilk-growth `registry/skills.json`; add it to both README tables and to `KIT_OF` in `tools/install.mjs` if it belongs to a kit; bump `.claude-plugin/plugin.json` on every release; "90%" is a target.
- Validator (it lives in opensilk-growth):
  - `checkSkill` (`opensilk-growth/automation/lib/audit.mjs:19-34`). Errors: no frontmatter; `name` missing, ≠ folder, or not `^[a-z0-9-]{1,64}$`; description shorter than 40 or longer than 1024 chars. Warnings: no "Use when"; longer than 600 chars; does not name OpenSilk / open-silk / open-ketoan / open-cake / open-kiot / bizcity.
  - `checkBuilderSkill` (`audit.mjs:37-44`). Errors unless the body mentions approval (`approval|ask before|wait for`) and forbids inventing (`invent|fabricat|make up`); warning above 300 lines.
  - Runner: `node automation/validate-skills/run.mjs --dir <repo>` and `--mirrors --root ..` (`opensilk-growth/automation/validate-skills/run.mjs:3-5`).
  - `auditRepo` calls only `checkSkill` (`audit.mjs:106`). `checkBuilderSkill` is imported by `new-skill` (`automation/new-skill/run.mjs:11`); I did not find it wired into the repo audit.
- `opensilk-growth/AGENTS.md:14`: "New skill? Never hand-write the first draft: `npm run new-skill -- …`". The generator assumes a builder skill lives in a kit with `opensilk.json` (`automation/new-skill/run.mjs:7`).
- Activation evaluation: 40 prompts (20 / 10 / 10), scorer `tools/score-activation.mjs`; "**No agent result is published yet.**" (`opensilk-skills/docs/ACTIVATION.md:3`); "A skill is not 'validated' for an agent until such a file exists for that agent" (`:35`).
- Registry facts: `clone-everything` and `excel-to-anything` are registered as builder skills whose home is their own repo, with no mirrors (`opensilk-growth/registry/skills.json:10-11`). **screenshot-to-anything is in neither `skills.json` nor `repositories.json`.**

---

## 6. opensilk-growth: what a new public repo must contain

### Registry entry shape (`opensilk-growth/registry/repositories.json`)

`{ name, role (kit | hub | core | business), pin, description, topics[], keywords[], manage {description, topics}, short {en, vi} }`, optional `geo: "enforce"` and `proposedDescription`. Example: clone-everything at `:252-277`. Owner `hoanganh8389` (`:3`); `baseTopics` (`:4-12`).

### Profiles (`:13-91`)

| Role | Required files | Recommended | README blocks |
| --- | --- | --- | --- |
| kit | `README.md, README.vi.md, AGENTS.md, skills/*/SKILL.md, examples/, docs/, BENCHMARKS.md, CHANGELOG.md, LICENSE, CONTRIBUTING.md` | `.github/workflows/opensilk-seo.yml` | value, scoreboard, ecosystem, footer |
| hub | `README.md, README.vi.md, AGENTS.md, CHANGELOG.md, LICENSE, CONTRIBUTING.md` | `docs/`, the SEO workflow | value, scoreboard, ecosystem, footer |
| core | `README.md, LICENSE, AGENTS.md` | `README.vi.md, CHANGELOG.md, CONTRIBUTING.md, docs/` | scoreboard, footer |
| business | `README.md, AGENTS.md, LICENSE, docs/geo.json` | `README.vi.md, CHANGELOG.md, CITATION.cff`, the SEO workflow | footer |

The workflow file is **recommended** (a warning), not required, in every profile. Its whole content is a 5-line reusable call (`clone-everything/.github/workflows/opensilk-seo.yml:1-5` → `opensilk-growth/.github/workflows/repo-seo.yml`).

### What the audit checks (`opensilk-growth/automation/lib/audit.mjs:63-127`)

1. The repo is in the registry **or** carries `docs/geo.json` (then it is audited as `business`); otherwise a hard `registry` error (`:66`). This is why screenshot-to-anything fails today.
2. Required files → error; recommended → warning (`:75-78`).
3. `README.md` has an H1; the EN and VI READMEs link each other (`:84-90`); a kit should have a copy-paste agent prompt (`:91`).
4. Generated blocks between `<!-- opensilk:<kind>:start -->` and `<!-- opensilk:<kind>:end -->` (`automation/lib/core.mjs:256`) must exist **and equal the rendered text byte for byte** (`audit.mjs:94-100`). Fix: `node automation/readme-blocks/run.mjs --repo <name> --dir <repo> --write`. So the repo must be registered before its blocks can be generated.
5. Claims, on every root `.md`, every `skills/*/SKILL.md` and every `docs/**.md` (`:104-105`): a forbidden phrase → error; a `90%` without a qualifier word in the same file → error (`:49-59`).
6. `checkSkill` on every `skills/*/SKILL.md` (`:106`).
7. The GEO manifest `docs/geo.json` (`opensilk_geo@1`: kind, `summary.en / vi` 20–300 chars, `trust.status` in `unverified | partial | verified | expired`, …): an error when enforced (repo outside the registry, or `geo: "enforce"`), a warning otherwise (`automation/lib/geo.mjs:12-73`, `audit.mjs:109`).
8. The primary keyword is present; the GitHub description is ≤ 350 chars and topics match (remote audits only) (`:111-124`).

Score = 100 − 10 × errors − 3 × warnings; exit 1 on any error (`:129-133`; `automation/audit-readme/run.mjs:49-50`).

### The audit command

`npm run audit` = `node automation/audit-readme/run.mjs --all --root .. --report reports/seo-audit.md` (`opensilk-growth/package.json:10`). It audits **every registered repo** (the local checkout when `../<name>` exists, GitHub otherwise) and rewrites `reports/seo-audit.md`. One repo, no write: `node automation/audit-readme/run.mjs --repo <name> --dir <path>`.

### brand/messaging.json

- `oneLiner`: "Stop wasting AI tokens rebuilding the same business infrastructure." (`opensilk-growth/brand/messaging.json:12`)
- `tagline`: "Start with 90% done. Build with Dual Trust." (`:13`); `category`: "The Trust-First AI-Native Business Application Framework" (`:6`).
- `claimsPolicy` (`:25-49`): status `target`; rule "Any '90%' figure is a design target until opensilk-benchmarks publishes a reproducible result. Every file that states it must also say it is a target or goal, not a measured result."; qualifiers `target, goal, not measured, not a guarantee, mục tiêu, chưa đo, chưa phải kết quả đo`; forbidden `guaranteed 90%, proven to save, saves 90%, cuts tokens by 90%, đảm bảo tiết kiệm, đã chứng minh tiết kiệm, 10× faster, 10x faster, nhanh gấp 10 lần`; `unlockWhen`: "A result in opensilk-benchmarks/results with N >= 5 runs per arm and passing acceptance tests; then quote the median with a link to the run."
- `qualifier` (`:101`): "The 90% figure is a design target, not a measured result. Actual results depend on scope and implementation."
- `campaigns.vibe-anything` (`:264-289`): headline "Start with 90% done.", sub "Just add your business document."; its entries are only clone-everything and excel-to-anything.
- `timeTargets` are "Reference estimates and design targets, NOT measured … never convert to a '% saved' or 'Nx faster' figure" (`:131`).

### Minimum for a new public "vibe-to-production" repo to pass

1. An entry in `registry/repositories.json` (role `kit` if it ships a skill), a keyword cluster in `registry/keywords.json`, and the skill in `registry/skills.json`. These are changes in opensilk-growth, another repo.
2. The files of the `kit` profile (table above), with bilingual READMEs that link each other.
3. `readme-blocks --write` for value / scoreboard / ecosystem / footer in both READMEs; nothing edited by hand inside the markers.
4. Every file that mentions 90% carries a qualifier; no forbidden phrase; no speed multiplier.
5. `skills/<name>/SKILL.md` with name = folder, "Use when …", an approval rule and a no-invent rule.
6. Recommended: `.github/workflows/opensilk-seo.yml`, `docs/geo.json` with `trust.status: "unverified"` until evidence exists (`clone-everything/AGENTS.md:21-27`), `CITATION.cff`.

Alternative without touching the registry: ship `docs/geo.json` and be audited as `business` (`automation/audit-readme/run.mjs:8`), which turns GEO findings into errors.

A small defect seen: the private-visibility regex lacks its backslashes (`/"visibility"s*:s*"private"/`, `audit.mjs:69`), so it matches only the exact text `"visibility":"private"`.

---

## 7. opensilk-benchmarks

- **Task** = folder `tasks/<name>/` holding `TASK.md` (requirement, critical invariants, a fixed HTTP contract, workload id, tier, version, time limit; for example `opensilk-benchmarks/tasks/pos-simple/TASK.md:3-34`), `PROMPT.md` (the same prompt for every arm; the opensilk arm adds exactly one line, `METHODOLOGY.md:12`) and `acceptance.mjs` (black-box HTTP checks, `--base <url>`, `tasks/pos-simple/acceptance.mjs:1-6`). Four tasks: B01 pos-simple, B02 inventory-lot-expiry, B03 pos-to-ledger, B04 crm-contacts (`BENCHMARKS.md:15-18`).
- **Result** = one JSON per run at `results/<task>/<profile>/<arm>-<run>.json` (`docs/RUNNING.md:18`), schema `results/schema.json`: required `task, arm (baseline | opensilk-core | opensilk | discovery), run, date, model, agent {name}, acceptance {passed: boolean}, tokens {total_tokens}` (`results/schema.json:5-14`, `:22-28`, `:74-97`); SilkBench fields `schema_version, workload_id, tier T0–T4, cache_mode, outcome (accepted | failed | timeout | invalid), invalid_reason, cost, gates, evidence_refs, privacy_class` (`:105-231`).
- **Rules for publishing a number** (`METHODOLOGY.md`):
  - the same prompt; agent, model, machine and kit commit held constant; a fresh session with a clean profile (`:12-19`);
  - the operator gives only the listed answers; anything else counts in `humanInterventions` and flags the run (`:23`);
  - tokens come from the transcript through `tools/tokens.mjs`, "Never typed by hand" (`:31`; `AGENTS.md:5`);
  - at least 5 passing runs per arm per task and model before any reduction is stated, as a median, enforced by `tools/report.mjs` (`:38-39`; `tools/report.mjs:14,76`); 10 per cohort before a scoreboard checkpoint (`:38`; `report.mjs:16`);
  - never mix cohorts, models, providers or cache modes in one number (`:56`);
  - failed and timed-out runs stay in the denominator; invalid runs are listed with their reason (`:76`); a failed run is never deleted (`AGENTS.md:7`);
  - a task with runs is frozen; make `<task>-v2` instead (`AGENTS.md:8`).
- **A passed acceptance run**: the operator starts the app and runs `node tasks/<task>/acceptance.mjs --base <url>`; "A run counts only if every check passes" (`METHODOLOGY.md:27`). `outcome: accepted` with `acceptance.passed: false` is rejected (`tools/report.mjs:31`); "A missing acceptance gate is a fail" (`METHODOLOGY.md:76`). Persistence after a restart is checked by hand (`tasks/pos-simple/TASK.md:34`).
- **Adding a task** (`CONTRIBUTING.md:7`): `tasks/<name>/TASK.md` + `PROMPT.md` + `acceptance.mjs` + a reference fixture in `test/fixtures/` proving the acceptance script can pass. Methodology changes are argued in an issue first and apply to future runs only (`CONTRIBUTING.md:9`).
- **A VTP track does not fit as is** *(my inference, not stated in the repo)*: the harness is build-from-prompt (`tools/run.mjs`: fresh folder → `claude -p` → `npm start` → acceptance, `docs/RUNNING.md:13-18`) and the `arm` enum is closed (`results/schema.json:22-28`). A track whose input is an existing repo and whose output is an AS-IS spec or a hardened repo needs a methodology issue, a schema change and a different acceptance style (spec fidelity against a gold spec instead of HTTP checks).
- **State of the evidence:** there are **zero** results. `results/` holds only `schema.json`; "_No runs recorded yet._" (`BENCHMARKS.md:6`). Every 90% in the ecosystem is still a target, as its own policy says.

---

## 8. Licenses

All eight `LICENSE` files are the standard 21-line MIT text with "Copyright (c) 2026 Johnny Chu (Chu Hoàng Anh) / BizCity" on line 3, and every `package.json` says `"license": "MIT"`. There is no custom or non-MIT license in the audited set.

Stated restrictions that matter for reuse:

- The OpenSilk cores that the kits pin are **GPL-2.0-or-later**: "an app that bundles them must comply" (`clone-everything/README.md:333`; `opensilk-agent-kit/README.md:199`; `opensilk-erp-kit/README.md:148`; `screenshot-to-anything/README.md:184`; the pin at `opensilk-agent-kit/opensilk.json:12`). VTP reusing clone-everything's contracts and CLI stays MIT; a VTP output that vendors `@bizcity/*` takes on GPL obligations.
- excel-to-anything runtime dependencies: SheetJS `xlsx` (Apache-2.0, from the vendor CDN) and `formualizer` (MIT OR Apache-2.0) (`excel-to-anything/kit-lock.json:13-14`). screenshot-to-anything: `jpeg-js` BSD-3-Clause, `pngjs` MIT, Playwright Apache-2.0 as a dev dependency (`screenshot-to-anything/kit-lock.json`, `runtime` and `dev`).
- Behaviour rules in the skills (not license terms): never copy another product's code, brand, screens or data (`clone-everything/skills/clone-everything/SKILL.md:46`); check the source repository's licence first and stop if reuse is forbidden (`references/clone-repo.md:29`); no real customer data in tests or commits (`SKILL.md:47`).
- Contributions "are released under the MIT License" (`opensilk-skills/CONTRIBUTING.md:7`, `opensilk-benchmarks/CONTRIBUTING.md:13`).

---

## 9. Verdict for VTP

### Reuse as is

- The three schemas and `clone_everything_spec@2` as the only BusinessSpec; pin a commit, as the two siblings do.
- `checkDoc / toSpec / connect / acceptanceChecklist / buildReportSkeleton` as a library; the four committed specs as conformance fixtures.
- The sibling pattern: read-only hashed intake → `EV-n` evidence → draft business document with `<to confirm: …>` → questions → **sidecar traceability** → gate → `toSpec` → verify, with the exit codes 0 / 2 / 3 / 4.
- excel-to-anything and screenshot-to-anything themselves for Excel and screenshot inputs.
- opensilk-growth's registry, generated README blocks, claims policy and audit; opensilk-benchmarks' receipt discipline.

### Gaps for "repository → AS-IS BusinessSpec"

1. **No repo provenance in the contract.** `source` and `traceability` know only `{section, line}` of a markdown document (§1.4). File path, symbol, commit SHA, evidence id and confidence have no home. The family's answer is a sidecar (`excel_traceability@1`, `s2a_traceability@1`), not a schema change, so VTP needs its own sidecar, for example `{ source: {repo, commit}, links: [{ id, kind, evidence[], where: ["path:line#symbol"], line }] }`. In-band extension fields pass today only because the schemas are open; that is not a contract.
2. **A spec can only be produced from markdown.** There is no API that builds a BusinessSpec from structured data and no validator for a hand-built spec. To stay compatible VTP either emits a business document and calls `toSpec` (lossy: one line per item), or hand-builds the JSON and validates it itself.
3. **The parser strips the only repo-provenance hook** the skill prescribes (`<!-- from file:line -->`, §3.1).
4. **The spec is TO-BE on OpenSilk, not AS-IS.** `route.kit` must be one of four OpenSilk kits, every contract must name an OpenSilk capability, and master data must be one of eight names owned by `opensilk-core` (§1.5). An honest description of an arbitrary repo (its own users table, its own auth, no OpenSilk) cannot be expressed without misstating those fields or diverging from the schema. The spec has no status vocabulary for observed / inferred / confirmed / dead code; the siblings keep that in the evidence file.
5. **Limits of expression.** A field has no type, nullability or constraint (`{name, ref?}` only); a rule is one free-text string; a role is one sentence plus a three-value scope; documents carry no `source`; reports are bare strings. Non-functional facts (deployment, secrets, tests, CI, dependencies, security posture) have no place at all; a production-readiness assessment needs a separate contract.
6. **No schema validation upstream**, and `toSpec` can emit schema-invalid output (§1.6). VTP must bring its own validator, a full one, because the in-house subset ignores `minItems`, `minimum` and `format`.
7. **`build-report` is shaped for build-from-document** (six fixed steps, a 10-minute budget). A VTP run (analyse → harden → verify) does not fit it.
8. **No HTML intake anywhere** (§4).
9. **No benchmark track** for spec extraction or repo hardening, and no published result of any kind (§7).

### Must not be duplicated

- A second BusinessSpec, acceptance or build-report format. The siblings refuse this explicitly: "You do not build a parser, a framework or a second BusinessSpec" (`excel-to-anything/skills/excel-to-anything/SKILL.md:8`).
- The business-document format and its parser; kit routing and fit; multi-app `connect`.
- A second "clone a repo" skill that overlaps `references/clone-repo.md` and the `clone-everything` trigger ("asks to clone / rebuild an internal app or an existing repository", `SKILL.md:3`). VTP should either extend that reference upstream or scope itself clearly (AS-IS extraction with evidence and production readiness, not a rebuild on OpenSilk); otherwise two skills compete for the same prompts.
- Excel reading, screenshot redaction and observation contracts, evidence gates.
- The value statement, ecosystem table and scoreboard text (generated from `brand/messaging.json`); any performance number (only opensilk-benchmarks may produce one).

### Could not verify

- Whether `@opensilk/clone-everything` or `@opensilk/screenshot-to-anything` is actually published on JSR. clone-everything cannot be on the npm registry as configured (`private: true`), and screenshot-to-anything says its npm package is not published yet.
- The release tags v0.2.0 and v0.1.0 of the two sibling repos (shallow clones; only the `package.json` versions were seen).
- The excel-to-anything and screenshot-to-anything test suites (they need `npm install`); their claims of verified examples were read, not re-run.
- Full JSON-Schema conformance of the fixtures (checked with the repos' subset validator, not with ajv).
- The GitHub-side metadata checks (description, topics) and the remote behaviour of `npm run audit`.
- opensilk-crm-kit and opensilk-accounting-kit, which the `route.kit` enum names, are not among the snapshots.
- opensilk-erp-kit and opensilk-agent-kit were read only for license, registry shape and tool commands; their tests were not run.
