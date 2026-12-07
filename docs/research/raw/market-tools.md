# Market tools audit for "vibe-to-production"

Checked 2026-12-07 (read-only: GitHub REST API via `gh api`, npm registry metadata, public web pages). Nothing was cloned, installed or executed.

Verdicts: **ADOPT** = direct dependency · **WRAP** = optional adapter, invoked as an external tool · **LEARN** = copy ideas only · **REJECT** = do not use.

"Open issues" is the GitHub API `open_issues_count` (it includes open pull requests). It is a single snapshot; no trend was measured.

## 1. Decision table

| # | Tool | License (SPDX) | Latest release / date | Last commit | Stars | Open issues+PRs | Verdict | Reason |
|---|---|---|---|---|---|---|---|---|
| 1 | Fission-AI/OpenSpec | MIT | v2.3.0 / 2026-12-02 | 2026-12-03 | 76,594 | 231 | LEARN | Delta-spec idea (ADDED / MODIFIED / REMOVED merged on archive) is plain Markdown and portable; the CLI has default-on telemetry and Node ≥ 22.20 |
| 2 | github/spec-kit | MIT | v1.4.8 / 2026-12-04 | 2026-12-04 | 154,265 | 278 | LEARN | `analyze` is a read-only prompt, not a program; copy its detection passes and FR-/SC- id mapping onto the JSON contract. Python 3.11 + uv stack duplicates the existing spec contract |
| 3 | garrytan/gstack | MIT | v1.109.0.0 / 2026-12-06 | 2026-12-07 | 142,775 | 49 | LEARN | Reusable: PR evidence receipt, Stop-hook skill contracts, destructive-command guard, public evals. Opinionated: installs hooks into `~/.claude/settings.json`, Bun, update check and second-model review on by default |
| 4a | Viaknox/production-readiness | MIT (code) + CC-BY-4.0 (docs, incl. SKILL.md and checks) | no release | 2026-09-28 | 2 | 0 | LEARN | Best model found for tier × module applicability and "no evidence, no pass" (PASS / GAP / N/A / UNKNOWN). Prompt-only, no executable checks; 2 stars, one day of commits |
| 4b | Shawnchee/preflight-skill | MIT | v2.1.0 / 2026-04-03 | 2026-10-24 | 9 | 0 | LEARN | Checklist (780 items claimed) that the agent verifies with Glob/Grep/Read; PASS / FAIL / MANUAL with `file:line`. No real execution, no risk profile beyond stack detection |
| 5 | cucumber/cucumber-js | MIT | v13.3.0 / 2026-10-05 | 2026-12-04 | 5,410 | 48 | REJECT | Healthy project, but a second acceptance format plus a step-definition layer on top of an existing JSON schema + runner. Optional `.feature` export at most |
| 6a | microsoft/playwright | Apache-2.0 | v1.65.2 / 2026-12-01 | 2026-12-05 | 101,999 | 42 | ADOPT | Screenshot, video, trace, PDF; headless by default; MIT-compatible; local-only once browsers are cached |
| 6b | microsoft/playwright-cli | Apache-2.0 | v0.1.25 / 2026-11-18 | 2026-11-30 | 15,687 | 1 | WRAP | Token-efficient CLI + installable skills for agents; video chapters and action callouts. Pre-1.0, `run-code` executes arbitrary Playwright code |
| 7 | doc-detective/doc-detective | AGPL-3.0-only | v5.11.1 / 2026-12-04 | 2026-12-05 | 140 | 130 | WRAP (external only) | Strongest doc-drift tool found (inline doc tests, screenshot diff, annotations). AGPL: never vendor or import; telemetry and auto-update are on by default |
| 8a | IHanfoxI/webapp-docs-kit | MIT | v2.0.1 / 2026-10-14 | 2026-10-14 | 4 | 0 | LEARN | Exists. Produces PDF + DOCX manuals and MP4 tutorials from one `walkthrough.json`. One author, 10 commits over two days |
| 8b | TurboDocx/guidewright | none detected (README and plugin.json say MIT; no LICENSE file) | no release (plugin.json 0.2.0) | 2026-07-10 | 5 | 4 | LEARN | Exists. Two prompt-only skills that need a browser MCP; outputs Docusaurus how-to pages with red-box screenshots. No Word/PDF/video |
| 9 | test2doc (`@test2doc/playwright`) | Apache-2.0 | npm 1.11.0 | 2026-11-17 | 6 (monorepo) | 15 | LEARN | Playwright reporter → Docusaurus Markdown + screenshots. Maintained, but one author and Docusaurus-shaped output |
| 10 | jezweb/claude-skills (`product-showcase`) | MIT | v12.0.0 / 2026-03-13 | 2026-10-09 | 1,138 | 27 | LEARN | Skill exists; declares `compatibility: claude-code-only`; relies on `capture-screenshots` and `img-process` helper scripts in the plugin |
| 11 | Odoo Apps vendor guidelines | n/a (web page) | n/a | n/a | n/a | n/a | LEARN | Good checklist model for a listing gate (manifest, description page, support, data disclosure, forbidden behaviours) |
| 12a | ossf/scorecard | Apache-2.0 | v5.7.0 / 2026-11-19 | 2026-11-27 | 5,905 | 392 | WRAP | `--local <dir>` runs file-based checks only; full run needs a GitHub token and calls the GitHub API |
| 12b | aquasecurity/trivy | Apache-2.0 | v0.77.0 / 2026-12-01 | 2026-12-07 | 40,074 | 368 | WRAP (pinned, verified) | Vulnerability / misconfiguration / secret / SBOM scanner. Needs network for DB by default, telemetry on by default. Supply-chain compromise in March 2026 (GHSA-69fq-xp46-6x23, critical) |
| 12c | googleapis/release-please | Apache-2.0 | v17.12.0 / 2026-12-03 | 2026-12-04 | 7,847 | 400 | WRAP | Release PRs from Conventional Commits. Cannot run offline: CLI requires `--token` and `--repo-url` |
| 13 | OWASP ASVS | CC-BY-SA-4.0 | 5.0.0 / 2025-05-30 | 2026-12-02 (repo push) | 3,866 | n/c | LEARN (reference by id) | Cite `v5.0.0-<chapter>.<section>.<requirement>`; do not copy requirement text into an MIT repo |
| 14 | Agent Skills standard (agentskills/agentskills) | Apache-2.0 (code), CC-BY-4.0 (docs) | no release | 2026-11-04 | 27,954 | 135 | ADOPT (format) | `SKILL.md` with `name` + `description`; documented by Claude Code and OpenAI Codex among others |

## 2. Per-tool notes

### 1. OpenSpec — https://github.com/Fission-AI/OpenSpec
- **What it does.** A Node CLI (`openspec init/update/config`) that installs skills (`/openspec-explore`, `/openspec-propose`, `/openspec-apply-change`, `/openspec-archive-change`, …) into 30+ agents and keeps two folders: `openspec/specs/` (current behaviour, the source of truth) and `openspec/changes/<name>/` (proposal.md, design.md, tasks.md and delta specs).
- **Runtime.** Node ≥ 22.20.0 (npm `@fission-ai/openspec` 2.3.0), or the standalone installer (`curl … | sh`, `irm … | iex`), Homebrew, Nix.
- **Local / network.** Works on local files. **Telemetry is on by default** (command names and version); opt out with `openspec config set telemetry.enabled false`, `OPENSPEC_TELEMETRY=0` or `DO_NOT_TRACK=1`; auto-disabled in CI. "Stores" (shared planning repo) is beta.
- **Brownfield model (the bracket question).** AS-IS is **not** extracted up front: "You write specs only for what you're about to change." `specs/` starts nearly empty and accumulates. A change carries a delta file per capability with three headed sections — `## ADDED Requirements`, `## MODIFIED Requirements` (full replacement text, with "Previously: …"), `## REMOVED Requirements` — each requirement written as `### Requirement:` + `#### Scenario:` (GIVEN/WHEN/THEN). On archive: ADDED is appended, MODIFIED replaces, REMOVED deletes (and retires the capability file when `retire_capabilities: true`). Changes are folders so several can run in parallel and be reviewed before they touch the truth.
- **Works without the tool?** Yes. The format is Markdown convention plus a deterministic merge. A JSON equivalent is small: `{capability, op: added|modified|removed, requirement_id, before_hash, after}` applied to the AS-IS contract at merge time, refusing when `before_hash` no longer matches. Note the difference from vibe-to-production's goal: OpenSpec deliberately avoids whole-app AS-IS extraction, so only the delta/merge half transfers.
- Sources: README; `docs/concepts.md` (Delta Specs); `docs/existing-projects.md`.

### 2. Spec Kit — https://github.com/github/spec-kit
- **What it does.** Python CLI `specify` (PyPI `specify-cli`, repo at 1.4.9.dev0) that scaffolds `.specify/` templates and agent commands/skills: `/speckit-constitution → specify → plan → tasks → implement → converge`, plus `clarify`, `checklist`, `analyze`. Extensions, presets, workflows, bundles and catalogs were added around 1.0. Bug-fix and idea-assessment flows are bundled extensions.
- **Runtime.** Python ≥ 3.11 and `uv`. Core templates are bundled in the wheel for air-gapped `init`; catalogs and extensions fetch from the network. Catalog listings are explicitly "not audits or endorsements".
- **Traceability.** Requirements carry `FR-###`, success criteria `SC-###`, tasks carry task ids. `analyze` (source: `templates/commands/analyze.md`) is a **strictly read-only prompt** the agent follows: build a requirements inventory keyed by FR/SC id, map every task to requirements, then run detection passes — duplication, ambiguity (vague adjectives, placeholders), underspecification, constitution conflicts (always CRITICAL), coverage gaps (requirement with zero tasks, task with no requirement), and, when `data-model.md` exists, constrained-field citation checks. Output is a report capped at 50 findings; no file is changed. The mapping is model inference ("by keyword / explicit reference patterns"), not a deterministic program.
- **Overlap with a JSON business-spec contract.** High. spec.md ≈ the business spec, FR ids ≈ rule ids, tasks.md ≈ work items. Because the contract here is already JSON, the coverage-gap and orphan-task passes can be **code** rather than a prompt, which is stronger than Spec Kit's own analyze. Existing-project adoption explicitly does not infer specs for existing behaviour.
- Sources: README; `templates/commands/analyze.md`; `docs/how-to/existing-projects.md`; `pyproject.toml`.

### 3. gstack — https://github.com/garrytan/gstack
- **What it does.** A skill pack for Claude Code (full support also for Codex CLI). Default "Core-10": `/office-hours` (challenge the idea, write a design doc), `/autoplan`, `/plan-ceo-review`, `/plan-eng-review`, `/review` (diff review, auto-fix obvious, ask on the rest), `/qa` (real browser, reproduce, fix, add regression test), `/gstack-ship` (tests + multi-reviewer panel + docs check + PR whose body shows what was checked), `/careful`, `/freeze`, `/unfreeze`. Opt-in packs: `build-check`, `land-and-deploy`, `retro`, `guard`, design, browser, a parallel "crew" coordinator.
- **Runtime / side effects.** Git, Bun ≥ 1.4.2 (Node as well on Windows); `./setup` compiles local tools and **registers three hooks in `~/.claude/settings.json` non-interactively** (PreToolUse destructive-command guard, Stop-hook skill contracts, timeline cleanup). Telemetry is opt-in; the **update check and second-model review (sends code to another model under the user's own login) are on by default**.
- **Reusable ideas.** (1) A PR "receipt" bound to the commit SHA listing tests and reviews run. (2) Stop-hook contracts that block a skill from finishing without its required outputs — their own eval says 42 of 66 sessions only ran reviewers after the hook intervened. (3) Pre-registered evals with stated caveats and a public cut list of skills that lost. (4) Counting passive frontmatter tokens.
- **Opinionated / not reusable.** Persona reviews (CEO/eng/design) — the README itself says plan reviews "have not shown a measured gain yet"; global hook install; Bun toolchain; Capy integration. All performance figures are self-reported.
- Sources: README; `docs/privacy.md`.

### 4a. Viaknox/production-readiness — https://github.com/Viaknox/production-readiness
- **Exists**, but very young: created 2026-09-28, last commit the same day, 2 stars, no release.
- **Content.** One `SKILL.md` (16 KB), 23 check files (13 core domains + 10 conditional modules, 189 rows), templates (profile, scorecard, gap ticket), adapters for Cursor / Codex / Copilot / Gemini, a printable scorecard. No scripts.
- **Evidence gates.** Each row: check · tier required at (T1 public beta / T2 GA / T3 enterprise-regulated) · "evidence that satisfies" · "common gap in AI-built products". Status is PASS / GAP / N/A / UNKNOWN; "PASS needs proof … A README claim is not proof"; what cannot be inspected is UNKNOWN. Severity BLOCKER / HIGH / LATER; verdict GO / GO-WITH-CONDITIONS / NO-GO; re-run mode diffs against the last report.
- **Applicability.** Step 0 profiles the product (tier, surfaces, data types, payments, AI, integrations) and switches modules on. This is the closest match found to "risk profile + applicability rules".
- **Quality of checks.** Checklist judged by the agent; nothing is executed by the kit itself. It defers code-level evidence to other skills named `pm-ai-shipping:ship-check`, `security-audit-static`, `performance-audit-static`, `derive-tests` (not part of this repo; not verified to exist).
- **License note.** SKILL.md, checks, templates and scorecard are **CC-BY-4.0** (attribution required), code is MIT. Reusing the structure is fine; copying rows needs credit to Viaknox.

### 4b. Shawnchee/preflight-skill — https://github.com/Shawnchee/preflight-skill
- **Exists.** 9 stars, v2.1.0 (2026-04-03), last commit 2026-10-24. One `SKILL.md` + six reference checklists (web, api, mobile, payment, smart-contract, infrastructure; 13–19 KB each).
- **How it checks.** Detect stack from files → load only matching references → for each item the agent uses Glob/Grep/Read → PASS (cite `file:line`) / FAIL / MANUAL (cannot verify from code) → Critical / Important / Nice-to-have scorecard → optional auto-fix. Secrets are truncated to 8 characters in the report.
- **Quality.** Static pattern search by the model; no tests run, no app started, no tool invoked. Many items are inherently unverifiable from code (DNS, certificate renewal, Lighthouse on a production URL) and land in MANUAL. No tier or risk profile; only stack type.
- Useful to copy: the MANUAL status, de-duplication across overlapping lists, secret redaction rule.

### 5. cucumber-js — https://github.com/cucumber/cucumber-js
- MIT, npm `@cucumber/cucumber` 13.3.0, Node `22 || 24 || >=26`. Mature (2011), actively maintained, local-only, runs user step definitions (arbitrary project code, as any test runner).
- **Worth it?** Not when a JSON acceptance schema and runner already exist. Gherkin adds a second source of truth and a regex/expression glue layer between prose and code, which is where drift appears. Its real benefit is readability for non-developers; that can be had by **rendering** the JSON criteria as Given/When/Then text in the generated documentation (as OpenSpec does in Markdown) without a Gherkin runtime. If a customer demands `.feature` files, generate them as an export.

### 6a. Playwright — https://github.com/microsoft/playwright
- Apache-2.0, v1.65.2 (2026-12-01), npm `playwright` 1.65.2, Node ≥ 20.
- **Capabilities.** Page / element / full-page screenshots, video recording, trace recording with a trace viewer, PDF (Chromium), network and console capture. Headless by default; Chromium headless uses a separate "chromium headless shell" build, with new headless mode available through the `chromium` channel.
- **Browsers.** `npx playwright install [browser]`; `--only-shell` skips the full Chromium for headless-only use; cache on Windows is `%USERPROFILE%\AppData\Local\ms-playwright`; `PLAYWRIGHT_BROWSERS_PATH`, `PLAYWRIGHT_DOWNLOAD_HOST`, `HTTPS_PROXY`, `NODE_EXTRA_CA_CERTS` for restricted networks. The docs give no download size; their sample listing shows on-disk sizes chromium 281M, firefox 187M, webkit 180M ("a few hundred megabytes").
- **Local-first.** After the one-time browser download it only talks to the app under test. No login. Test code is arbitrary code by design.
- Sources: GitHub API; https://playwright.dev/docs/browsers.

### 6b. playwright-cli — https://github.com/microsoft/playwright-cli
- Apache-2.0, npm `@playwright/cli` 0.1.25 (2026-11-18), Node ≥ 20. Repo created 2020 and repurposed ("Playwright CLI with SKILLS").
- **What it adds for agents.** A session daemon driven by short commands (`open`, `click`, `type`, `snapshot`, `screenshot`, `pdf`, `console`, `requests`, `tracing-start/stop`, `video-start/stop`) instead of MCP tool schemas — "Does not force page data into LLM". Element refs from snapshots; `snapshot` can be depth-limited, grepped or saved to a file. `playwright-cli install --skills` writes skills into `.claude/skills` or `.agents/skills`. Documentation-relevant extras: `video-chapter <title>`, `video-show-actions` (callout per action with highlight style), `highlight <ref> --style=…`, `screenshot --hires/--full-page`, `show` dashboard, `--json` error output.
- **Cautions.** Pre-1.0; `run-code` runs arbitrary Playwright code; `show --host=0.0.0.0` exposes remote control of sessions.

### 7. Doc Detective — https://github.com/doc-detective/doc-detective
- **AGPL-3.0-only**, v5.11.1 (2026-12-04), Node `^24.22.1 || >=26.12.1`, 140 stars, 130 open issues+PRs, very active.
- **What it does.** Parses test specs (JSON) or tests embedded inline in doc files (Markdown etc.), executes the steps in a browser (WebdriverIO; Chrome/Firefox/Safari; Appium for native apps), returns PASS/FAIL/WARNING/SKIPPED as JSON. Actions: `goTo`, `click`, `find`, `type`, `wait`, `checkLink`, `httpRequest`, `screenshot`, `record`/`stopRecord`, `loadVariables`, `runShell`, `runCode`.
- **Against a local app.** Yes (`goTo` any URL, including localhost).
- **Screenshots.** PNG with visual regression against a reference (`maxVariation` default 0.05, `threshold`, `maxDiffPixels`, `mask`, `stable`, `animations: disabled`, `fullPage`, `crop` by selector/text/aria) and composited annotations (`outline`, `badge`, `blur`) that do not modify the page.
- **Network / code execution.** Telemetry to PostHog is **on by default** (counts and environment only; off with `--no-telemetry`, `DO_NOT_TRACK=1`, or `telemetry.send: false`). **Auto-update is on by default** (off with `--no-auto-update` / `DOC_DETECTIVE_SKIP_AUTO_UPDATE=1`; skipped in CI). Postinstall downloads browsers, drivers and ffmpeg unless `DOC_DETECTIVE_AUTOINSTALL=0`. `runShell` and `runCode` execute arbitrary commands from doc files — treat specs as code.
- **License consequence.** Do not vendor, import its JS API, or copy its schemas into an MIT repo. Calling the CLI as a separate, user-installed process and reading its JSON output is the safe pattern. The ideas (inline doc tests, annotation-at-capture, reference-image drift with masks) can be re-implemented on Playwright.

### 8a. webapp-docs-kit — https://github.com/IHanfoxI/webapp-docs-kit
- **Exists.** MIT, v2.0.1 (2026-10-14), 4 stars, single author, 10 commits, all within 2026-10-14. Has CI, PRIVACY.md, a TodoMVC example.
- **Produces.** Three skills sharing one `walkthrough.json`: `visual-check` (screenshots + JS/console errors + HTTP ≥ 400 + blank pages + redirects), `user-manual` (**PDF + editable DOCX** with cover, header/footer, TOC, red-box marked or cropped screenshots), `video-tutorial` (**1920×1080 MP4** with zoom, red box, cursor, captions, `.srt`).
- **Runtime.** Node 18+, `playwright-core` + Chromium (~150 MB per its README); Python 3.8+ standard library to build DOCX; LibreOffice or Microsoft Word for TOC refresh and PDF; Poppler; ffmpeg for video.
- **Privacy claim.** No telemetry; browser opens only the configured `baseUrl`; never handles credentials; `redact` selectors are blurred before capture.
- **Verdict reasoning.** Closest functional match to the documentation stage, but two days old in commit history and one maintainer. Learn from the walkthrough format, the grow-viewport trick instead of `fullPage` (avoids duplicated `position: fixed` elements) and the redact rule. Scripts were read only at the top of `capture.js`, not audited.

### 8b. guidewright — https://github.com/TurboDocx/guidewright
- **Exists** (canonical casing `TurboDocx/guidewright`). 5 stars, last commit 2026-07-10, no release; `plugin.json` version 0.2.0. **No LICENSE file** — GitHub reports no license; README badge and plugin.json say MIT. Treat as unlicensed until a LICENSE file exists.
- **Produces.** Markdown how-to pages for a docs site (Docusaurus assumed) with screenshots where a red box is rendered into the live page from the element's bounding rect. A second skill reviews an existing doc by walking it in the live product (Blocker / Major / Minor, rubric from Diátaxis, EPPO, NN/g, Google and Microsoft style guides). No Word, PDF or video.
- **Runtime.** Prompt-only skills; require Chrome DevTools MCP or Playwright MCP. Includes a small eval folder (`evals/overlay-accuracy`).
- Worth copying: "commit to one Diátaxis type", "refresh existing page by re-walking its steps", box-in-page rather than painting on PNG.

### 9. test2doc — https://www.test2doc.com/docs/intro/
- **What.** `@test2doc/playwright`: a Playwright **reporter** that turns `describe`/`test`/`step` titles into Markdown for Docusaurus, with `_category_.json`, frontmatter helpers (`withDocMeta`, `withDocCategory`) and screenshots with element highlighting and annotations.
- **Frameworks.** Playwright only.
- **License / maintenance.** Apache-2.0 (package.json and monorepo). npm 1.11.0. Source lives in `Null-Sweat-LLC/theDenverNexus/packages/test2doc-playwright`; last commit to that path 2026-11-17; monorepo has 6 stars and 15 open issues. Single author.
- **Idea worth taking.** Documentation as a by-product of the acceptance run: the same run that proves a criterion emits the user-facing step text and screenshot, so docs cannot claim what was not executed. A custom Playwright reporter of this kind is small.

### 10. jezweb/claude-skills — https://github.com/jezweb/claude-skills
- MIT, 1,138 stars, v12.0.0 (2026-03-13), last repo commit 2026-10-09; `product-showcase` last touched 2026-05-13.
- **Yes, the skill exists**: `plugins/frontend/skills/product-showcase/SKILL.md` (plus a `landing-page` skill). Frontmatter declares `compatibility: claude-code-only`.
- **How it works.** Gather inputs (URL, name, audience, pricing, CTA) → detect a browser tool (Claude-in-Chrome MCP, Playwright MCP, or playwright-cli) → capture with the plugin's `bin/capture-screenshots` (pages list, `--mobile`, `--dark`, `--auth user:password`) → optimise with `bin/img-process` → write static HTML at three depths: quick (one page), standard (home, features, how-it-works), thorough (per-feature pages, GIF walkthroughs, use cases, comparison). Explicit rule to rewrite features as benefits.
- **Caution.** `--auth user:password` on the command line; marketing copy is model-written with no evidence link back to tested behaviour — the gap vibe-to-production can close.

### 11. Odoo Apps vendor guidelines — https://apps.odoo.com/apps/vendor-guidelines
Checklist model extracted from the page:
- **Manifest, mandatory:** `name` (≤ 25 characters, no adjectives or company name) · `version` (Odoo version + major.minor.bugfix, new number per release, beta < 1.0) · `license` (any compatible with dependencies; LGPL-3 recommended for open source, OPL-1 for proprietary) · `depends` (complete; a missing dependency fails the scan and a manifest error unpublishes every module in the repository).
- **Manifest, optional:** `summary` · `live_test_url` · `price` (EUR or USD, minimum 9 EUR, absent ⇒ free) · `currency` (EUR default; other values fail) · `support` (email, visible to buyers).
- **Description page** (`static/description/index.html`): English; accurate; no ads or links to other stores; only local resources, YouTube, Teams, `mailto:`/`skype:` links; no JavaScript, modals or widgets; Bootstrap 4 classes.
- **Module rules:** same technical name across versions; installable by copying into the addons folder; complete and stable; every feature documented, no hidden features; any required external service clearly advertised.
- **Data and user protection:** disclose data collection and sharing in manifest, store page and app, with opt-in; no activation keys; customer owns the data; no obfuscated code; no downloading or launching other executable code.
- **Support and pricing:** paid apps must fix bugs and configuration issues promptly; price parity with other platforms; 30% commission.
- **Listing score penalties:** no icon · no cover image · no license · rating below 3 · description not HTML.
- Not on this page (unverified): the `author` field, the `images` key, and screenshot / cover dimensions.

### 12a. OpenSSF Scorecard — https://github.com/ossf/scorecard
- Apache-2.0, v5.7.0 (2026-11-19). Go binary or `ghcr.io/ossf/scorecard` image.
- **Checks** (0–10 each): Binary-Artifacts, Branch-Protection, CI-Tests, CII-Best-Practices, Code-Review, Contributors, Dangerous-Workflow, Dependency-Update-Tool, Fuzzing, License, Maintained, Packaging, Pinned-Dependencies, SAST, Security-Policy, Signed-Releases, Token-Permissions, Vulnerabilities.
- **Local use.** `scorecard --local <folder>`: "runs only file-based checks; repository host checks, e.g. Branch-Protection, are skipped" (source: `options/flags.go`). The normal mode `--repo=github.com/owner/repo` needs `GITHUB_AUTH_TOKEN` and queries the GitHub API. Which file-based checks still make network calls in `--local` mode (for example vulnerability lookups) was not verified.

### 12b. Trivy — https://github.com/aquasecurity/trivy
- Apache-2.0, v0.77.0 (2026-12-01). Single Go binary.
- **Checks.** Known vulnerabilities in OS packages and language dependencies, IaC misconfigurations, secrets, licenses, SBOM generation; targets: filesystem, repo, container image, Kubernetes.
- **Network.** "Trivy requires internet connectivity in order to function normally": vulnerability DB, Java DB and checks bundle are pulled as OCI artifacts from `mirror.gcr.io` / `ghcr.io`; VEX Hub from GitHub; Maven Central for Java. A checks bundle is embedded as a fallback, so misconfiguration scanning works air-gapped; `--offline-scan` stops Maven calls; databases can be self-hosted or pre-downloaded. **Usage telemetry is on by default** (installation id hash, version, OS, non-revealing flags); `--disable-telemetry` turns it off. Scan results are not sent.
- **Security incident (reliable reports).** GHSA-69fq-xp46-6x23, critical, published 2026-03-21, CVE-2026-33634: after an incompletely contained credential theft (disclosed 2026-03-01), an attacker on 2026-03-19 published malicious Trivy **v0.69.4** and force-pushed 76 of 77 version tags of `aquasecurity/trivy-action` and all 7 tags of `aquasecurity/setup-trivy` to credential-stealing code; exposure for trivy-action ran about 17:43 UTC 03-19 to 05:40 UTC 03-20; Docker Hub images v0.69.5 and v0.69.6 were also compromised on 03-22/23. Sources disagree slightly on the tag count (Snyk: 75 of 76). An earlier composite-action script-injection advisory (GHSA-9p44-j4g5-cfx5, 2026-02-18) also exists. Later 2026 advisories are ordinary bugs (path traversal in DB/plugin handling, Helm tar bomb).
- **Consequence.** Optional adapter only; pin the binary by version and checksum, pin any GitHub Action by full commit SHA, never by tag; give the scan job no secrets.

### 12c. release-please — https://github.com/googleapis/release-please
- Apache-2.0, v17.12.0 (2026-12-03), Node ≥ 22.
- **What.** Parses Conventional Commits since the last release, maintains a release pull request with version bump and CHANGELOG, then tags and creates a GitHub release when that PR merges. Manifest mode for monorepos.
- **Local / offline.** Not possible in the useful sense: every CLI command requires `--token` (repo write) and `--repo-url`, and it works through the GitHub API. `--dry-run` reports without writing but still calls GitHub. Sends nothing elsewhere.
- Fit: release packaging on GitHub-hosted projects only. Keep the versioning contract (Conventional Commits → semver → changelog) independent so a non-GitHub project can still pass the release gate.

### 13. OWASP ASVS — https://github.com/OWASP/ASVS · https://asvs.owasp.org/
- **Current stable: 5.0.0**, released 2025-05-30. The repository's rolling `latest` tag was updated 2026-12-02; no 5.1 release tag was seen.
- **License: CC-BY-SA-4.0** for the whole project content. Share-alike is incompatible with relicensing copied text under MIT.
- **Levels.** Three levels (L1, L2, L3) of increasing assurance. The project page fetched did not show the level definitions; the 5.0 text was not opened, so wording of each level is unverified here.
- **How to reference without copying.** The standard itself asks other documents and tools to use `v<version>-<chapter>.<section>.<requirement>`, e.g. `v5.0.0-1.2.5`, lowercase `v`. A risk profile can therefore be a list of ids plus the project's own one-line paraphrase and a link; the official CSV/JSON is downloaded by the user at run time (or read from a path they supply) rather than committed. Record the ASVS version in the profile because ids changed between 4.x and 5.0.

### 14. Agent Skills standard — https://github.com/agentskills/agentskills · https://agentskills.io
- Spec repo: Apache-2.0 for code (`skills-ref` validator library), CC-BY-4.0 for docs. 27,954 stars, last commit 2026-11-04, has GOVERNANCE.md and MAINTAINERS.md.
- **Required frontmatter:** `name` (1–64 chars, lowercase `a-z0-9-`, no leading/trailing or consecutive hyphens, **must match the parent directory name**) and `description` (1–1024 chars, what it does and when to use it).
- **Optional frontmatter:** `license`, `compatibility` (≤ 500 chars), `metadata` (string → string map), `allowed-tools` (space-separated, experimental).
- **Layout:** `skill-name/SKILL.md` required; `scripts/`, `references/`, `assets/` optional by convention; reference files by relative path from the skill root.
- **Progressive disclosure:** metadata (~100 tokens) loaded at startup for all skills → SKILL.md body (< 5,000 tokens recommended, under 500 lines) loaded on activation → resources loaded only when needed.
- **Documented support.** Claude Code: "Claude Code skills follow the Agent Skills open standard" and adds its own fields (`disable-model-invocation`, `user-invocable`, `context: fork`, `paths`, `hooks`, …); its docs note that fields outside the spec make claude.ai upload / packaging fail with a hard error. OpenAI Codex: skills "build on the open agent skills standard", read from `.agents/skills` (cwd up to repo root), `~/.agents/skills`, `/etc/codex/skills`; invoked with `$name` or implicitly; optional `agents/openai.yaml`. The spec site lists about 46 clients, including Gemini CLI, GitHub Copilot, VS Code, Cursor, OpenCode, Goose, Amp, Kiro, Junie, Roo Code (list only; individual vendor docs not opened).
- **Portability rule for this repo:** keep to the six spec fields in SKILL.md; put agent-specific extras in adapter files; install to both `.claude/skills/` and `.agents/skills/`.

## 3. License compatibility with an MIT repo

| Item | Issue | Handling |
|---|---|---|
| doc-detective (AGPL-3.0-only) | Copyleft, network clause | External optional CLI only; no vendoring, no import, no copied schema text |
| OWASP ASVS (CC-BY-SA-4.0) | Share-alike on text | Reference by versioned id; do not ship requirement text |
| Viaknox checks and SKILL.md (CC-BY-4.0) | Attribution | Ideas free; copied rows need credit and a change notice |
| agentskills docs (CC-BY-4.0) | Attribution | Link, do not paste long passages |
| guidewright | No LICENSE file | Do not copy text or code |
| Playwright, playwright-cli, scorecard, trivy, release-please, test2doc (Apache-2.0) | Compatible | Keep NOTICE where one is distributed |
| OpenSpec, spec-kit, gstack, cucumber-js, preflight-skill, webapp-docs-kit, jezweb skills (MIT) | Compatible | Keep copyright notice when copying |

## 4. Not verified

- No tool was installed or run; all behaviour is from READMEs, docs and the source files named above.
- Issue trends: only a single open-count snapshot per repo.
- Playwright: download sizes (docs give on-disk example figures only); headless on Windows not exercised; video/trace capability statements for the core library come from the playwright-cli command list and general documentation, not a test.
- Odoo: screenshot and cover image dimensions, the `images` manifest key and the `author` field are not on the vendor-guidelines page.
- ASVS: definitions of levels 1–3 in 5.0 were not read.
- Trivy: no search was made for incidents after the March 2026 event beyond the repository's advisory list.
- Scorecard: which checks run, and whether any call the network, in `--local` mode.
- gstack: evaluation numbers are the project's own; skill bodies and hook code were not read.
- webapp-docs-kit: scripts not audited beyond the first lines of `capture.js`; privacy statements are the author's.
- Viaknox: the external skills it defers to were not located.
- test2doc: the cited production user was not checked.
- Agent Skills: per-client support beyond Claude Code and Codex is taken from the spec site's client list.
- Star counts are as returned by the GitHub API on the check date.

## 5. Sources

- GitHub REST API (`repos/<owner>/<repo>`, `/releases/latest`, `/commits`, `/contents`, `/security-advisories`) for every repository above.
- https://github.com/Fission-AI/OpenSpec/blob/main/docs/concepts.md · https://github.com/Fission-AI/OpenSpec/blob/main/docs/existing-projects.md
- https://github.com/github/spec-kit/blob/main/templates/commands/analyze.md · https://github.com/github/spec-kit/blob/main/docs/how-to/existing-projects.md
- https://github.com/garrytan/gstack/blob/main/docs/privacy.md
- https://github.com/Viaknox/production-readiness/blob/main/skills/production-readiness/SKILL.md
- https://github.com/Shawnchee/preflight-skill/blob/main/production-checklist/SKILL.md
- https://playwright.dev/docs/browsers · https://github.com/microsoft/playwright-cli#readme
- https://github.com/doc-detective/doc-detective/blob/main/docs/fern/pages/legal/telemetry.mdx · …/docs/actions/screenshot.mdx
- https://github.com/IHanfoxI/webapp-docs-kit (README, PRIVACY.md, docs/prerequisites.md)
- https://github.com/TurboDocx/guidewright
- https://www.test2doc.com/docs/intro/ · https://github.com/Null-Sweat-LLC/theDenverNexus/tree/main/packages/test2doc-playwright
- https://github.com/jezweb/claude-skills/blob/main/plugins/frontend/skills/product-showcase/SKILL.md
- https://apps.odoo.com/apps/vendor-guidelines
- https://github.com/ossf/scorecard/blob/main/options/flags.go · https://github.com/aquasecurity/trivy/blob/main/docs/guide/advanced/air-gap.md · …/telemetry.md · https://github.com/googleapis/release-please/blob/main/docs/cli.md
- https://github.com/aquasecurity/trivy/security/advisories/GHSA-69fq-xp46-6x23 · https://www.aquasec.com/blog/trivy-supply-chain-attack-what-you-need-to-know/ · https://snyk.io/articles/trivy-github-actions-supply-chain-compromise/ · https://socket.dev/blog/trivy-under-Attack-again-github-actions-compromise · https://www.wiz.io/ja-jp/blog/trivy-compromised-teampcp-supply-chain-attack
- https://asvs.owasp.org/ · https://github.com/OWASP/ASVS
- https://github.com/agentskills/agentskills/blob/main/docs/specification.mdx · https://code.claude.com/docs/en/skills · https://learn.chatgpt.com/docs/build-skills
