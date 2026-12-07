# Contributing

1. `npm test` must pass (Node 22.13 or newer). Tests that need PostgreSQL are skipped when `ORDER_DESK_PG_ADMIN_URL` is unset; say so in the pull request instead of calling it a pass.
2. A new check needs a negative fixture: show it failing on an app that has the defect and passing on one that does not.
3. No new report format when an owner format exists. BusinessSpec belongs to clone-everything; conformance, delivery and learning formats belong to bizcity-platform. See `docs/adr/0001-reuse-not-rebuild.md`.
4. No number in the README without a file under `docs/research/` or opensilk-benchmarks that shows how it was measured.
5. Label every result LOCAL or CI.
