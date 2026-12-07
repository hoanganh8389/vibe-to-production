# Business readiness

**Question:** does the app do what the business needs, and can each rule be traced to a source and a test?

## From a repository to a business document

Read, in this order, and cite `path:line` for everything you keep:

| Look at | To find |
|---|---|
| schema, migrations, models | records and fields |
| foreign keys to customers, products, users, branches | master data |
| status columns, state checks | workflow |
| validations, guards, calculations | business rules |
| role comparisons, middleware | roles and scope |
| the screen: buttons shown to one role only | intended rules the server may not enforce |
| tests, seed data | acceptance cases with real numbers |

`vtp audit` gives you the index (`evidence-index.json`). It does not give you the rules: a guard in code may be a rule, a leftover or a bug.

## Evidence status

| Status | Meaning | May become a gate expectation? |
|---|---|---|
| `observed` | the code literally does this | yes, after the owner confirms it is intended |
| `inferred` | a pattern suggests it (for example a button hidden from one role) | only after a person approves |
| `human-approved` | the owner said so; record who | yes |
| `unknown` | could not be determined | no; list it as an open question |

When the screen and the server disagree, write both refs and ask. Do not pick one.

## AS-IS and TO-BE

Keep one document. A rule the source does not enforce yet is still written as the rule, with a note in the sidecar that it is an approved correction. Do not change behaviour to fit a framework.

## Asset decisions

| Decision | Use when | Needs |
|---|---|---|
| KEEP | it works and has no open risk signal | nothing more; or an accepted risk with an owner |
| ADAPT | the asset is right, its surroundings are not | a test showing the behaviour survived |
| CONNECT | another system stays where it is | a contract: identity, idempotency, timeout and retry, reconciliation |
| REPLACE | a foundation part (auth, sessions, audit) is weak and a proven one exists | parity tests and a rollback |
| EXTEND | the foundation lacks an extension point | a Capability Learning observation filed by an owner; the plan cannot grant it |

## Accounting

State `required`, `conditional` or `not_applicable` with the reason. If money, stock or debts are posted, the entries go through Open-Kế toán's intake contract; never write a second ledger, and never declare a ledger correct from a screen.

## Stop conditions

No license or unclear ownership; tax or legal rules with no authoritative source; an owner who cannot confirm a rule that changes money.
