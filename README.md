# Vibe to Production

**Bring what you've built. Keep what works. Standardize the rest.**

> Status: `0.1.0-alpha.0`, not released. Every result below was run **locally**: a synthetic fixture and two public apps (RealWorld Express, OWASP NodeGoat). Measured results: [BENCHMARKS.md](BENCHMARKS.md). Tiếng Việt: [README.vi.md](README.vi.md).

<!-- opensilk:value:start -->
> **Stop wasting AI tokens rebuilding the same business infrastructure.**
>
> Every time we vibe-code a business application, AI tends to rebuild master data, document workflows, permissions, database structures and integrations. What if most of that foundation was already available?
>
> - Start with 90% done. Build with Dual Trust.
> - AI does not rebuild the foundation. People do not need to become technical experts. Both focus on the business.
> - Own your code and your data.
>
> <sub>The 90% figure is a design target, not a measured result. Actual results depend on scope and implementation. Proof: [opensilk-benchmarks](https://github.com/hoanganh8389/opensilk-benchmarks).</sub>
<!-- opensilk:value:end -->

Vibe coding business applications gets you an app that works. You built one, perhaps with an AI assistant. This repository helps you find out what stands between "it works" and "someone else can rely on it", without throwing the app away:

1. **Audit** it read-only: what is in the repository, what it does, where the risks are.
2. **Harden** it: turn its rules into checks that run, decide asset by asset what to keep, fix what fails.
3. **Document** it from a real run: a manual with real screenshots that is refused when the app has moved on.
4. **Publish** a release candidate page where every claim points at a passing check.

Your repository is not legacy code to be replaced. It is the most precise description of your business that exists. The default decision for every asset is KEEP.

## Four pillars

| Part | Pillar | The question it answers |
|---|---|---|
| Quality | Business readiness | Does each business rule have a source, an approver and a passing test? |
| Quality | Technical readiness | Is there evidence, from running the app, that it refuses what it must? |
| Productization | Documentation readiness | Does the manual describe this exact version? |
| Productization | Commercial readiness | Is every public sentence backed, and are author, license and support stated? |

There is no score. Each pillar is PASS, FAIL or BLOCKED, and one critical failure fails the gate.

## Try it (about two minutes, no database)

Requires Node 22.13 or newer.

```bash
npm install                      # installs one optional package (playwright-core) for the manual step
npm test                         # 14 self-tests, including the negative cases

node scripts/vtp.mjs audit examples/legacy-order-desk
node scripts/vtp.mjs gate  examples/legacy-order-desk/vtp/gates.json --allow-run yes
```

`examples/legacy-order-desk` is a small order book written the way first versions are written. The gate reports its correct business rules as PASS and its six planted defects as FAIL:

```text
PASS   AT-01  Order total follows BR-1
FAIL   AT-07  Server refuses staff cancelling a confirmed order  -- status 200, expected 403
FAIL   AT-09  Search text is data, not SQL                       -- length($) = 8, expected 0
FAIL   AT-11  No secret in the source tree                       -- 1 secret finding(s): server.js:13
verdict FAIL  (LOCAL)
```

Then the same gate on the hardened copy, the manual, and the passport:

```bash
node scripts/vtp.mjs gate     examples/order-desk-preserve/vtp/gates.json --allow-run yes
node scripts/vtp.mjs docs     examples/order-desk-preserve/vtp/walkthrough.json \
                              --gate-report examples/order-desk-preserve/.vtp/gates.report.json
node scripts/vtp.mjs passport examples/order-desk-preserve/vtp/passport.json
```

The passport answers `NOT_A_RELEASE_CANDIDATE` because the fixture has no support contact, and the tool does not invent one.

Compare the two runs check by check. Here they differ on the planted defects, plus the missing manual and license:

```bash
node scripts/vtp.mjs compare examples/legacy-order-desk/.vtp/gates.report.json \
                             examples/order-desk-preserve/.vtp/gates.report.json
```

The manual step needs a Chromium build: `npx playwright-core install chromium`.

## Commands

| Command | Does | Runs target code? |
|---|---|---|
| `vtp audit <app>` | file inventory, stack, license, secret findings (values removed), evidence index with `path:line` | never |
| `vtp provenance <traceability.json>` | every rule and test has a source that resolves and a status; approved claims name an approver | no |
| `vtp plan <adoption-plan.json> [--stamp yes]` | every asset has a decision (KEEP, ADAPT, CONNECT, REPLACE, EXTEND), a reason and tests; unsafe decisions are refused | no |
| `vtp gate <gates.json> --allow-run yes` | black-box checks over HTTP plus static checks; report in JSON and Markdown | only with `--allow-run yes` |
| `vtp docs <walkthrough.json>` | drives the real screen, asserts, screenshots, writes the manual | starts the app named in the gate file |
| `vtp passport <passport.json>` | release candidate page; refused unless the gate passed on this exact source | no |

The Agent Skill in [`skills/vibe-to-production`](skills/vibe-to-production/SKILL.md) tells a coding agent when to run which command and what it may not claim.

## Keep, adapt, connect, replace

Moving to another stack is one option among four routes, and it has to earn its place:

| Route | Meaning |
|---|---|
| preserve | harden the app where it is |
| connect | leave a system running and connect to it through a contract |
| refactor | replace foundation parts one at a time |
| recompose | keep the screen and the rules, put them on a shared foundation such as [OpenSilk](https://github.com/hoanganh8389/open-silk) |

The fixture was taken down two of these routes and measured: [docs/research/POC-RESULTS.md](docs/research/POC-RESULTS.md). Both pass the same 20 checks with the same screen. The original screen was kept unchanged through the comparison; on 2026-12-07 both branches got the default sign-in and sign-out screen, and the three checks for it. For that small scope, hardening in place was the cheaper correct answer; the page says when the other route wins.

## What this repository reuses instead of rebuilding

- **Business specification:** [clone-everything](https://github.com/hoanganh8389/clone-everything)'s `clone_everything_spec@2`. VTP writes a business document and calls that tool; it adds a provenance sidecar and nothing else. Verified from a local clone at commit `e557ae3`.
- **Excel and screenshot intake:** [excel-to-anything](https://github.com/hoanganh8389/excel-to-anything), [screenshot-to-anything](https://github.com/hoanganh8389/screenshot-to-anything).
- **Foundation for the recompose route:** OpenSilk release tarballs, unchanged.
- **Handoff, testing and learning rules:** [bizcity-platform](https://github.com/hoanganh8389/bizcity-platform) standards.

Details and decisions: [ECOSYSTEM-AUDIT](docs/research/ECOSYSTEM-AUDIT.md), [TOOL-DECISIONS](docs/research/TOOL-DECISIONS.md), [ADR-0001](docs/adr/0001-reuse-not-rebuild.md).

## Limits of this alpha

- Besides the fixture, two public apps have been through the audit and static gates. Neither was run ([EXTERNAL-RESULTS](docs/research/EXTERNAL-RESULTS.md)). The static risk rules caught 2 of 9 known NodeGoat vulnerabilities: they point a reviewer at code and are not a security scanner. No PHP or Python service, no in-ecosystem control app.
- Route and risk heuristics know hand-rolled Node routes, Express-style routers, Laravel, WordPress REST, Flask and FastAPI by pattern. Only the first is tested.
- No backup, restore, upgrade, tenant isolation, load or accessibility check yet.
- Manual output is Markdown with images. No PDF, Word or video.
- Report formats are drafts (`@0`) and are not platform conformance reports.
- All results are LOCAL. There is no CI.

<!-- opensilk:scoreboard:start -->
## Vision and scoreboard for AI-built business applications

**Vision:** Anyone can build and own trustworthy software with AI.

**Mission:** Democratize ownership of technology, data and business operations, so people and AI can build, use, replace and upgrade applications independently as one continuous, trusted, self-owned system.

**North Star:** Time and cost to turn a business intent into a correct, safe, verifiable and maintainable result, not lines of code generated.

| North Star metric | D90 target | D365 target |
| --- | ---: | ---: |
| PE03 · Cost per accepted app reduction | ≥ 40 % | ≥ 60 % |
| PE04 · Time to trusted app reduction | ≥ 50 % | ≥ 70 % |
| AD11 · Organic agent selection rate | ≥ 15 % | ≥ 35 % |
| BR03 · Business reuse rate | ≥ 40 % | ≥ 65 % |
| FW01 · Verified learning conversion | ≥ 75 % | ≥ 95 % |
| FW03 · Known error recurrence | ≤ 15 / 1000 runs | ≤ 4 / 1000 runs |
| TR08 · Context continuity task success | ≥ 90 % | ≥ 98 % |
| AP01 · Repeat adoption | ≥ 35 % | ≥ 60 % |
| AP03 · Verified cross-app agent task rate | ≥ 90 % | ≥ 98 % |

<sub>These are R&D targets, not measured results; baselines are being measured. Live status, evidence and all 59 metrics: [OpenSilk Agent Adoption Scoreboard](https://github.com/hoanganh8389/opensilk-growth/blob/main/reports/scoreboard.md) · strategy: [Bizcity Agent-Centric](https://github.com/hoanganh8389/bizcity-platform/blob/main/docs/strategy/BIZCITY-AGENT-CENTRIC-STRATEGY.md).</sub>
<!-- opensilk:scoreboard:end -->

<!-- opensilk:ecosystem:start -->
## OpenSilk ecosystem

| Repo | Role |
| --- | --- |
| [opensilk-skills](https://github.com/hoanganh8389/opensilk-skills) | Agent Skills catalog and Claude Code plugin marketplace |
| [opensilk-benchmarks](https://github.com/hoanganh8389/opensilk-benchmarks) | Proof: reproducible token and cost benchmarks |
| [opensilk-growth](https://github.com/hoanganh8389/opensilk-growth) | Distribution: value statement, keywords, SEO audit |
| [opensilk-agent-kit](https://github.com/hoanganh8389/opensilk-agent-kit) | Start here: skills + pinned core + `plan/fetch/verify` tool |
| [opensilk-erp-kit](https://github.com/hoanganh8389/opensilk-erp-kit) | ERP: sales, purchasing, inventory, accounting, customers |
| [opensilk-accounting-kit](https://github.com/hoanganh8389/opensilk-accounting-kit) | Accounting software, or post any app to a real ledger |
| [opensilk-crm-kit](https://github.com/hoanganh8389/opensilk-crm-kit) | CRM: one contact_id across channels, inbox |
| [clone-everything](https://github.com/hoanganh8389/clone-everything) | One business document → one app in 10 minutes |
| [excel-to-anything](https://github.com/hoanganh8389/excel-to-anything) | One Excel → one working app |
| **vibe-to-production** (this repo) | The app you built with AI → evidence it is ready for production |
| [open-silk](https://github.com/hoanganh8389/open-silk) | Core runtime `@bizcity/*`: master data, documents, sync |
| [open-ketoan](https://github.com/hoanganh8389/open-ketoan) | Accounting engine (Vietnam, double-entry ledger) |
| [open-cake](https://github.com/hoanganh8389/open-cake) | Customer framework (web CRM) |
| [open-kiot](https://github.com/hoanganh8389/open-kiot) | Retail POS for store chains (P0: design, no code yet) |

_Build less infrastructure. Build more business. Own your code. Own your data._
<!-- opensilk:ecosystem:end -->

## License

MIT for this repository. `examples/order-desk-opensilk` links the OpenSilk core and is GPL-2.0-or-later; see its `LICENSE`.

<!-- opensilk:footer:start -->
---

## [Clone Everything](https://github.com/hoanganh8389/clone-everything)

**Start with 90% done.**

One Business Document. One App. 10 Minutes.

- 90% of the foundation is ready.
- Focus on your unique business logic.
- Build with trust.
- Connect applications by design.
- Own your code. Own your data.

**[Powered by OpenSilk](https://github.com/hoanganh8389/open-silk).**

⭐ [Star OpenSilk on GitHub](https://github.com/hoanganh8389/open-silk) · [Report an issue](https://github.com/hoanganh8389/vibe-to-production/issues) — Built in the open by the OpenSilk maintainers.

<sub>The 90% figure is a design target, not a measured result.</sub>
<!-- opensilk:footer:end -->

<!-- opensilk:contact:start -->
**Contact:** Johnny Chu (Chu Hoàng Anh)

📞 0931576886 · ✉️ [hoanganh.itm@gmail.com](mailto:hoanganh.itm@gmail.com) · [x.com/hlvchu](https://x.com/hlvchu) · [x.com/johnnychubiz](https://x.com/johnnychubiz) · [bizcity.vn](https://bizcity.vn)
<!-- opensilk:contact:end -->
