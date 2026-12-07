# Documentation readiness

**Question:** does the manual describe this version, with screens a reader will really see?

## One run, several outputs

`vtp/walkthrough.json` lists flows. Each flow has a role, the checks that verified its behaviour (`traces`), and steps:

| Step | Effect |
|---|---|
| `goto`, `fill`, `select`, `click` | drive the screen; `say` becomes a numbered instruction |
| `expect`, `expect-absent` | assert text the reader will see; a miss fails the build |
| `shot` | take a screenshot with a caption, optionally of one element |

Put an `expect` before every `shot`.

## Rules

- Synthetic data only. No real names, phone numbers, orders or keys in a screenshot.
- Requests to any other origin are aborted during the run; say so if a flow depends on one.
- The manual header carries the source digest. It says DRAFT unless a gate report for the same source has business and technical PASS.
- Change the app, regenerate the manual. The gate's documentation check fails on a manual from another version.
- Write the limits section from what was not tested, not from what you hope.

## Not built yet

PDF and Word output, video, annotated callouts, API reference generation, translation. Markdown with images is the source format; render it with the user's own tools.
