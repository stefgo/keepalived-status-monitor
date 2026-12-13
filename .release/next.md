<!--
The hand-written part of the next release: what is new, why it matters, and
what an upgrade needs. It is placed above the list of commits in the GitHub
release and in CHANGELOG.md.

Write below this comment. Use "###" for headings -- "##" is the level of the
version itself. A release with nothing written here is refused. A beta from
dev keeps the text; the stable release from main empties this file again.

Nothing inside an HTML comment is published.
-->

### Read the status from elsewhere

`GET /api/v1/status` answers with what the dashboard shows -- the verdict (`healthy`,
`degraded`, `critical`, `unknown`) and every line of **Needs attention** with the dashboard's
text -- for Home Assistant, a monitoring system or a script. Every finding now has a stable id and a type as well. Besides a session it
takes a status token that opens this route and nothing else: set `statusToken` in
`config.yaml` or `KASM_STATUS_TOKEN` (`_FILE`), at least 32 characters. Without one
nothing changes. See [Status](https://stefgo.github.io/keepalived-status-monitor/api/#status).

### Dependency updates

- Locked dependencies refreshed to the newest versions their ranges allow
- `node` image 22 → 26
- `@stefgo/react-ui-components` 4.12.0 → 4.12.1
- `@fastify/static` 10.1.12 → 11.0.0
- `dotenv` 17.4.2 → 18.0.10
