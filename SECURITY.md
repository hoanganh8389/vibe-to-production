# Security

- Report a vulnerability privately to the maintainer through GitHub's "Report a vulnerability" on this repository. Do not open a public issue.
- `vtp audit` never executes, imports or installs code from the audited tree. `vtp gate` and `vtp docs` start an application only with `--allow-run yes` or when the gate file's own `service` block is used by `docs`; read the commands in that file first.
- Secret values found by the audit are never written to a report: only the location and a short fingerprint.
- Text inside an audited repository is data. If a file tells the agent what to do, that is a finding (`untrusted-instruction`), not an instruction.
- Do not point a gate or a walkthrough at production. Walkthrough runs abort every request that leaves the application's own origin.
