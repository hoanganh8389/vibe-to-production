# Tool decisions

Checked 2026-12-07 through the GitHub API, npm metadata and public pages. **No external tool was installed or run for this table** except Playwright (see the last section). Full notes and sources: `raw/market-tools.md`.

Verdicts: ADOPT (dependency), WRAP (optional, called only if the user installed it), LEARN (ideas only), REJECT.

| Tool | License | Version seen | Verdict | Why |
|---|---|---|---|---|
| Playwright (`playwright-core`) | Apache-2.0 | 1.65.2 latest; 1.57.0 used here | **ADOPT**, optional peer | Drives the real screen, takes the screenshots, blocks outside requests. Only `vtp docs` needs it |
| Agent Skills format | Apache-2.0 / CC-BY-4.0 | spec | **ADOPT** (format) | `name` and `description` only in the front matter, for portability between agents |
| playwright-cli | Apache-2.0 | 0.1.25 | WRAP, later | Useful for agents exploring a screen; pre-1.0 and can run arbitrary code |
| doc-detective | AGPL-3.0-only | 5.11.1 | WRAP, external only | Strongest documentation drift checker. Copyleft and telemetry on by default: never vendored or imported |
| ossf/scorecard | Apache-2.0 | 5.7.0 | WRAP, later | `--local` runs file checks without a token |
| trivy | Apache-2.0 | 0.77.0 | WRAP, pinned by checksum | Supply-chain compromise in March 2026 (CVE-2026-33634): pin, give the job no secrets |
| release-please | Apache-2.0 | 17.12.0 | WRAP, later | Needs a GitHub token and repository; not usable offline |
| OpenSpec | MIT | 2.3.0 | LEARN | Delta specs (added, modified, removed) suit AS-IS versus TO-BE. It does not extract an existing app, and its CLI has telemetry on by default |
| spec-kit | MIT | 1.4.8 | LEARN | Its `analyze` is a prompt. With a JSON contract the same coverage checks are code (`vtp provenance`, `vtp plan`) |
| gstack | MIT | 1.109.0.0 | LEARN | Commit-bound evidence is the idea behind the source digest here. It installs hooks into the user's agent settings, which this repository will not do |
| Viaknox/production-readiness | MIT, checks CC-BY-4.0 | no release | LEARN | "No evidence, no pass" and applicability by risk tier. Prompt only |
| Shawnchee/preflight-skill | MIT | 2.1.0 | LEARN | `file:line` citations and a MANUAL status. Nothing is executed |
| webapp-docs-kit | MIT | 2.0.1 | LEARN | One walkthrough file feeding several outputs. Single author, young |
| test2doc | Apache-2.0 | 1.11.0 | LEARN | Documentation as a by-product of the acceptance run |
| jezweb/claude-skills (product-showcase) | MIT | 12.0.0 | LEARN | Showcase from a running app; its text is not tied to tested behaviour, which is the part VTP must add |
| Odoo vendor guidelines | n/a | n/a | LEARN | Listing checklist: version, license, complete dependencies, support contact, data-use disclosure |
| OWASP ASVS | CC-BY-SA-4.0 | 5.0.0 | LEARN, cite by id | Reference requirements by id; never copy the text into an MIT repository |
| guidewright | no license file | no release | LEARN, copy nothing | No license means no right to reuse |
| cucumber-js | MIT | 13.3.0 | **REJECT** | A second acceptance format and a glue layer on top of scenarios that already run. Given/When/Then stays as text in the business document |

## Challenges to the brief

- **"Integrate many tools."** One optional dependency was enough for the MVP. Every other gate runs on Node's standard library.
- **"Skills as the product."** Both readiness skills on the shortlist are checklists an agent reads. On the fixture the value came from checks that execute and can fail; the skill only tells the agent which command to run and what it may not claim.
- **"Screenshots as documentation."** A screenshot proves a screen existed. The walkthrough therefore asserts text before each shot and the manual is refused when a step no longer matches.

## What was actually run

`playwright-core@1.57.0` with the Chromium build already cached on the machine (revision 1200), headless on Windows: two flows, five screenshots per variant, on both control branches. Requests to other origins were aborted (none were attempted by the fixture).
