# Commercial readiness

**Question:** can someone else install, understand and rely on this release, and is every public sentence backed?

"Commercial-ready" here means packaged with honest evidence. It does not mean sold, operated in production, or certified.

## The passport (`vtp/passport.json`)

| Field | Source |
|---|---|
| name, version, author, license, support contact | the owner. Missing means blocked |
| scope, limits | the gate report and the "not tested" list |
| claims | each names the checks that back it; an unbacked claim blocks the release candidate |
| artifacts | files with their SHA-256 |

A hash shows content did not change. It does not show quality.

## Listing checklist (adapted from marketplace practice)

Name and one-line purpose; version; license of the app **and of what it links**; complete dependency list; installation requirements; support and security contact; screenshots from the walkthrough; known limits; data the app sends anywhere; changelog.

## License

Check before anything is distributed:

- no license file in the source means no right to redistribute it;
- an app that links the OpenSilk core (GPL-2.0-or-later) is distributed under compatible terms. Do not promise a closed-source release of such an app;
- third-party assets (fonts, icons, images) need their own license.

## Never

Invent a price, a service level, a customer, a certification or a compliance statement. Use words like "certified" or "production-ready" without naming the checks and the source. Publish on the owner's behalf.
