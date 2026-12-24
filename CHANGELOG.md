## [1.3.2](https://github.com/stefgo/keepalived-status-monitor/compare/v1.3.1...v1.3.2) (2026-12-24)

### A config.yaml with a syntax error stops the start

The server and the agent now refuse to start when `config.yaml` has a syntax error, and the log names the line. Until now
the part that could still be read was used and the rest fell away without a word -- a tab in
the wrong place was enough to switch off a restriction such as `allowed_networks`.

**Before the upgrade**, look for keys that are there twice, tabs used as indentation and quotes
that are never closed: such a file kept working so far and does not any more.

### Outbound clients reconnect the way they should

- Changing the address of a connected outbound client no longer starts an endless loop, in which
  the server opened a new connection every five seconds until it was restarted.
- An agent that closes the connection before it is accepted -- because it only lets in other
  networks, say -- is tried again. Until now the host stayed offline until somebody pressed
  Reconnect.
- An agent that keeps refusing is tried less and less often, up to once a minute, instead of
  every five seconds.

### Outages that were never reported

- **No master left.** Once a former master's agent was offline, the server no longer reported
  that a cluster had lost its master -- even after another host had taken over and failed as
  well. It does now. While the host that is away may still be serving, the connected hosts in
  FAULT are reported instead.
- **A lasting split brain** is reported although another host of the cluster keeps going in and
  out of FAULT. Until now every such change started the wait anew.
- **After a restart of the server** a cluster whose hosts do not come back, after a power cut
  for example, is reported as unreachable. Until now nothing was reported until some agent
  connected.

### Dependency updates

- `semver` 7.5.4 → 7.8.6

### Bug Fixes

* **deps:** Raise the semver behind umzug to 7.8.6 (GHSA-rfgr-cjwv-66j6) ([2d1ccda](https://github.com/stefgo/keepalived-status-monitor/commit/2d1ccda0a16eaea697029f0bc65ab9def738e1df))
* Refuse to start on a config.yaml with a syntax error ([a7be88d](https://github.com/stefgo/keepalived-status-monitor/commit/a7be88de571da392ac7c948152ca3b94d05868eb))
* Report lost masters, lasting split brains and hosts that stay away ([4a7e2c7](https://github.com/stefgo/keepalived-status-monitor/commit/4a7e2c79cba3361e6c3f7ab0455f48642195e4cc))
* Stop outbound clients from reconnecting in a loop ([4268c5e](https://github.com/stefgo/keepalived-status-monitor/commit/4268c5e51e3f03d5ee992393265090d78f466e3f))

## [1.3.1](https://github.com/stefgo/keepalived-status-monitor/compare/v1.3.0...v1.3.1) (2026-12-15)

### Dialogs answer to Return

- **Confirmations can be answered from the keyboard.** Return confirms a question where
  nothing is lost, such as registering a new agent. Where something is deleted — a client,
  a user, a webhook, the activity log — focus starts on Cancel, so Return cancels and going
  ahead takes Tab first. Before, every dialog put the focus on its × button, and Return
  closed it.
- **Forms in a dialog start in their first field**, ready to type, instead of on the ×.

### Dependency updates

- `@stefgo/react-ui-components` 4.12.1 → 4.13.0

### Bug Fixes

* **deps:** update dependency @stefgo/react-ui-components to v4.13.0 ([bf0d8dd](https://github.com/stefgo/keepalived-status-monitor/commit/bf0d8dd4e1fdbeda7ecaeb85b9710aecde7189bf))

## [1.3.0](https://github.com/stefgo/keepalived-status-monitor/compare/v1.2.0...v1.3.0) (2026-12-13)

### Read the status from elsewhere

`GET /api/v1/status` answers with what the dashboard shows -- the verdict (`healthy`,
`degraded`, `critical`, `unknown`) and every line of **Needs attention** with the dashboard's
text -- for Home Assistant, a monitoring system or a script. Every finding now has a stable id and a type as well. Besides a session it
takes a status token that opens this route and nothing else: set `statusToken` in
`config.yaml` or `KASM_STATUS_TOKEN` (`_FILE`), at least 32 characters. Without one
nothing changes. See [Status](https://stefgo.github.io/keepalived-status-monitor/api/#status).

### Bind the agent to one address

An agent on a node with several interfaces can now listen on one of them only: set
`listenHost` in its `config.yaml`, or `KASM_CLIENT_HOST`, to an IPv4 or IPv6 address. The
variable wins over the file, as `KASM_CLIENT_PORT` does for the port. Without it the agent
listens on every interface, as before. Use an address of the node itself, never a virtual IP:
only the MASTER holds that one, and the agent's web server would not start on the other nodes.
In outbound mode the client's target address on the server has to name that address. The
container's health check follows it by itself; the notify script does not -- set
`KASM_NOTIFY_URL` for it, the agent logs the URL when it starts.

### Dependency updates

- Locked dependencies refreshed to the newest versions their ranges allow
- `node` image 22 → 26
- `@stefgo/react-ui-components` 4.12.0 → 4.12.1
- `@fastify/static` 10.1.12 → 11.0.0
- `dotenv` 17.4.2 → 18.0.10

### Features

* **client:** Listen on one configured address ([af72e14](https://github.com/stefgo/keepalived-status-monitor/commit/af72e14b0d0a997e50860b19515ee034d419e1f8))
* **server:** Report the dashboard's status and findings at /api/v1/status ([e6f368a](https://github.com/stefgo/keepalived-status-monitor/commit/e6f368a704644d48bbf60a2df446164c0c6cccda))

### Bug Fixes

* **deps:** lock file maintenance ([#2](https://github.com/stefgo/keepalived-status-monitor/issues/2)) ([78da487](https://github.com/stefgo/keepalived-status-monitor/commit/78da48748170be6791e2072cefcf6475158e14e9))
* **deps:** update dependency @fastify/static to v11 ([#9](https://github.com/stefgo/keepalived-status-monitor/issues/9)) ([fa578da](https://github.com/stefgo/keepalived-status-monitor/commit/fa578dab9da6eb8a2ebcdfe4b022b255d759dc71))
* **deps:** update dependency @stefgo/react-ui-components to v4.12.1 ([#3](https://github.com/stefgo/keepalived-status-monitor/issues/3)) ([38ef7f3](https://github.com/stefgo/keepalived-status-monitor/commit/38ef7f37c419ee94b03ea6c78466b61124d56499))
* **deps:** update dependency dotenv to v18 ([#10](https://github.com/stefgo/keepalived-status-monitor/issues/10)) ([065249c](https://github.com/stefgo/keepalived-status-monitor/commit/065249c911d9a2d5328c96e9ae5b626751326ed4))
* **deps:** update node.js to v26 ([#11](https://github.com/stefgo/keepalived-status-monitor/issues/11)) ([6ee3f52](https://github.com/stefgo/keepalived-status-monitor/commit/6ee3f52ca80c2b498f8a8ac44f5358549582ec7e))

### Dependencies

* **deps:** bump minimatch from 11.0.9 to 11.0.13 ([#13](https://github.com/stefgo/keepalived-status-monitor/issues/13)) ([6b9f5d2](https://github.com/stefgo/keepalived-status-monitor/commit/6b9f5d220bc014e06bc71b9d18bc14730f8023c4))

## [1.2.0](https://github.com/stefgo/keepalived-status-monitor/compare/v1.1.0...v1.2.0) (2026-10-26)

### A new client is there before its agent

Adding an inbound client now creates it right away, under the name you give it, marked
*Awaiting registration*; the registration token is part of that client. When the token runs
out, the client's page issues a new one. The *Client Tokens* page and its retention settings
are gone -- there is nothing left to tidy up.

*Re-register Agent* in a client's menu issues a token for a client that is already
registered. The agent that registers with it takes the client over with its settings and
history; before, every new registration created a new client and left the old one behind.

### The level of an activity event can be set per kind

Each kind of event in the activity history has a built-in level. It can now be changed in
the settings, under *Activity History*, with one select per kind. A kind can also be set to
"none": such an event is no longer stored and reaches no webhook. The two events an incident opens and closes with cannot be switched off.

A changed level applies to events from then on; events that are stored already keep theirs.

### A cluster's page names its virtual IPs

The details at the top of a cluster's page now list the cluster's virtual IPs, where they
showed the network those addresses sit on.

### The agent says at start whether it can see keepalived

An agent that was started without `pid: host` sees only its own container. It reported
keepalived as not running, like a host that really runs none, and its log said nothing. The
agent now checks this once at start and writes the result to its log: that it found
keepalived, that the host runs none, or that it does not see the host's processes and needs
`pid: host`.

### Wrapped text in tables sits closer

Text that wraps onto a second line in a table cell now sits as closely as text anywhere else
in the application; its lines were further apart than the text's size called for. Rows of a
single line are a little lower than before.

### A click beside a checkbox no longer opens the member

In a cluster's list of members, a click that just missed a member's comparison checkbox used
to open that member's host. The space around the checkbox now belongs to it: a click there
neither opens the host nor ticks the box.

### Labels in the list view line up

In the list view, which shows each row as a card of labels and values, every value of a
row now starts at the same edge. A long label wraps instead of pushing its value aside, so
on a narrow screen it no longer runs out of the row.

### The dashboard shows VRRP at a glance

The dashboard now always shows how VRRP is doing, not only when something is wrong:

- A new first card sums the fleet up in one word -- *Healthy*, *Degraded*, *Critical* or
  *Unknown* -- with the number of findings below it.
- A *VRRP* card lists the facts: the clusters by health, the instances by state, which host
  is MASTER for how many clusters, whether every virtual IP is served, the sync groups,
  keepalived's version on the hosts (several versions are marked), the last failover and
  the sites. Beside them is a tile per cluster with its virtual IPs, its MASTER, its
  members, its last change and its worst finding; a click opens the cluster.
- *Needs attention* lists what is wrong, one finding per line, instead of a full card per
  cluster.

The cards at the top now choose how many go in a row by the room the page has, so an open
sidebar is taken into account. A cluster's list of members counts the hosts ticked for
comparison behind its title.

### Upgrading

- Registration tokens issued before the upgrade no longer work. Add the client again, or
  generate a new token on a waiting client. The `/api/v1/tokens` endpoints are replaced by
  `POST /api/v1/clients/inbound`, and `token_retention_days` and
  `token_cleanup_interval_hours` can be deleted from `config.yaml`.
- The webhook templates behave as before; their engine now comes from a package the stefgo
  projects share.

### ⚠ BREAKING CHANGES

* **server:** GET/POST /api/v1/tokens, DELETE /api/v1/tokens/:tokenHash
and POST /api/v1/settings/cleanup/invalid-tokens are removed. Inbound
clients are created with POST /api/v1/clients/inbound, which returns the
client's id and its token; POST /api/v1/clients/:clientId/registration-token
issues a new one. Tokens issued before the upgrade no longer register an
agent.

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>

### Features

* **activity:** Make the level of each event kind configurable ([7b1ed2a](https://github.com/stefgo/keepalived-status-monitor/commit/7b1ed2a4cf7f8e64e5f7f33974d2c5c2b831a6ad))
* **dashboard:** Show VRRP at a glance, as sadm shows the domain ([c719706](https://github.com/stefgo/keepalived-status-monitor/commit/c71970690ca4ffa2a647996ef216c17c3c357342))
* **docs:** enhance webhook template for incident reporting ([38fdd29](https://github.com/stefgo/keepalived-status-monitor/commit/38fdd2973935716e852ae12cd2a5c58297b49e1b))
* **frontend:** Show a cluster's virtual IPs in its header details ([740c218](https://github.com/stefgo/keepalived-status-monitor/commit/740c21817ded1d894f6f76debeffb5506e7912d3))
* **server:** Store the registration token on its client ([6be1942](https://github.com/stefgo/keepalived-status-monitor/commit/6be1942534853d39713cfd47eeee8fa25f0c12dc))

### Bug Fixes

* **client:** Say at start whether keepalived can be seen ([deec4bf](https://github.com/stefgo/keepalived-status-monitor/commit/deec4bfa29b12e7142708480b2f01e95de6aac73))
* Update the UI library so wrapped table text sits 20px apart ([49122f5](https://github.com/stefgo/keepalived-status-monitor/commit/49122f519b10c7bc1d05e99dfc8dde81aeb0c589))
* Update the UI library to 4.10.0 ([4b90e6b](https://github.com/stefgo/keepalived-status-monitor/commit/4b90e6bce47fb7d5be59bf1f700d8546f05cd64a))
* Update the UI library to 4.12.0 ([d5e98c1](https://github.com/stefgo/keepalived-status-monitor/commit/d5e98c127ac6df6f90255b67c37c74034dfb2fdd))

### Dependencies

* **deps:** Sync the lockfile and align the type packages with Node 22 ([c60bbbb](https://github.com/stefgo/keepalived-status-monitor/commit/c60bbbb544ca8fd05711e74cdf9908de9cb471a5))

# [1.1.0](https://github.com/stefgo/keepalived-status-monitor/compare/v1.0.0...v1.1.0) (2026-10-10)


### Bug Fixes

* **activity:** drop expired events from the activity queue before sending ([6421b79](https://github.com/stefgo/keepalived-status-monitor/commit/6421b79af3a9ae9c1bd19807b0a1456a790760c3))
* **agent:** Check arbitrary server URLs only during registration ([6c33a68](https://github.com/stefgo/keepalived-status-monitor/commit/6c33a6868498d642e0eb28db2d2f725c804bb992))
* **auth:** End a user's sessions when the user changes or is deleted ([bf848e0](https://github.com/stefgo/keepalived-status-monitor/commit/bf848e03e7de608ec27526799da704d550b6d73b))
* **backend:** Bound the server shutdown to five seconds ([a62ef57](https://github.com/stefgo/keepalived-status-monitor/commit/a62ef5721c1d522209f26ed93a0ddfd04dfdaf95))
* **client:** Colour the status texts like PBCM and DIM do ([2ef9395](https://github.com/stefgo/keepalived-status-monitor/commit/2ef9395be4ac1cb043dcabc91a244214d356c098)), closes [#10b981](https://github.com/stefgo/keepalived-status-monitor/issues/10b981)
* **client:** Ship the font with the agent's pages ([ed4aee8](https://github.com/stefgo/keepalived-status-monitor/commit/ed4aee887d2282985f4cb659741ffa43d5a68635))
* **client:** Show the server URL as "Configured Server" on the status page ([8f7770b](https://github.com/stefgo/keepalived-status-monitor/commit/8f7770b59e3a74b52b73768678702f10a01c0538))
* **client:** Sync data files and set a damaged identity aside ([92adc3f](https://github.com/stefgo/keepalived-status-monitor/commit/92adc3f719bcdf82890da6f24bb5601db23384fc))
* **dependencies:** update @stefgo/react-ui-components to version 4.8.0 ([db1bc74](https://github.com/stefgo/keepalived-status-monitor/commit/db1bc7481373bdef328e833b87a94a52e8158ab1))
* **docker:** Run the server process as an unprivileged user ([e5db2c0](https://github.com/stefgo/keepalived-status-monitor/commit/e5db2c0c96e5952ce02ab277a42f03cc4102c80c))
* **frontend:** Ask before a changed client is left, whichever way out ([8de1d47](https://github.com/stefgo/keepalived-status-monitor/commit/8de1d4732da72082011164f437983285ae5603d4))
* **frontend:** Ask before a half-entered client is left ([ab932f3](https://github.com/stefgo/keepalived-status-monitor/commit/ab932f3febee5d799e21fc43bdf4a25735bde3c1))
* **frontend:** Ask before settings that are not saved are left ([d47ed69](https://github.com/stefgo/keepalived-status-monitor/commit/d47ed69d0f2f2bac72826786750bb63740de1373))
* **frontend:** Call a cluster without a MASTER "No master" ([d5f27d7](https://github.com/stefgo/keepalived-status-monitor/commit/d5f27d7714f6c346ac895a9e2e382c0ba61299b9))
* **frontend:** Check a user at its fields before the request goes out ([1325034](https://github.com/stefgo/keepalived-status-monitor/commit/132503417973d94777324514618054deefd6112b))
* **frontend:** Check a webhook at its fields and ask before it is left ([82851d7](https://github.com/stefgo/keepalived-status-monitor/commit/82851d744dac160e94547168a20275ff6f8503ed))
* **frontend:** List a cluster's hosts as rows of their own ([f072c60](https://github.com/stefgo/keepalived-status-monitor/commit/f072c6065ddea8cca61a350f44c853e7fe7c06b3))
* **frontend:** Read again after a reconnect what the server does not push ([ca5176d](https://github.com/stefgo/keepalived-status-monitor/commit/ca5176ddc0ca5c74d1a346d2b20ec6eb95a02825))
* **frontend:** Say on an offline client's page that it is offline ([e089ac7](https://github.com/stefgo/keepalived-status-monitor/commit/e089ac7f555cb48cf7aec1e700c83af0b325db68))
* **frontend:** Say that a reload or a reconnect was taken ([320122b](https://github.com/stefgo/keepalived-status-monitor/commit/320122b9b9cac7406ba6e0afe2428d882e1647c2))
* **frontend:** Show a cluster's network in the regular font ([8947415](https://github.com/stefgo/keepalived-status-monitor/commit/894741523d8568018bb67975d99121b8dfc5b8ec))
* **frontend:** Show why a page could not load its data ([ed4fb95](https://github.com/stefgo/keepalived-status-monitor/commit/ed4fb95b0e8f1654a191052af4dc59597aaadc7b))
* **frontend:** Tell a search without a hit from an empty list ([f1f40b7](https://github.com/stefgo/keepalived-status-monitor/commit/f1f40b7d5de1576c6d9c27aa971db81e59d0143b))
* **frontend:** Write dates the way the browser's locale does ([3a075a8](https://github.com/stefgo/keepalived-status-monitor/commit/3a075a80c5a36e18434ee58c7681ac519f98d638))
* **security:** Store agent tokens protected ([9fed36b](https://github.com/stefgo/keepalived-status-monitor/commit/9fed36b8d148880047e2ba51204266a9ad218ca1))
* **security:** Trust forwarding headers only from configured proxies ([8953c2b](https://github.com/stefgo/keepalived-status-monitor/commit/8953c2b63bddd0809fa0be33b48c23b6f16e06a3))
* Ship the font instead of loading it from Google ([2c547a0](https://github.com/stefgo/keepalived-status-monitor/commit/2c547a087027b77ae211d3c76e66f07f7a364c3e))
* **webhooks:** Keep the template preview as tall as the body template ([db651f8](https://github.com/stefgo/keepalived-status-monitor/commit/db651f8b537b738f479e8543ece862571d50b2b4))
* **webhooks:** Show the last delivery time in plain text with a status badge ([677dabc](https://github.com/stefgo/keepalived-status-monitor/commit/677dabca18fe97c03a0c2bab0be4f4c1f8e03bb0))


### Features

* **activity:** Show the event kind as a badge in the activity log ([be65fbc](https://github.com/stefgo/keepalived-status-monitor/commit/be65fbc9ae4e6b06aa4698038ac25a378392000e))
* **config:** Warn about unknown keys in config.yaml at startup ([0fbc2b9](https://github.com/stefgo/keepalived-status-monitor/commit/0fbc2b9b0033448bde26990674e552a43e0ea1c7))
* **frontend:** Compare a healthy cluster's counters and show what moved ([2504f63](https://github.com/stefgo/keepalived-status-monitor/commit/2504f63232cb27afb9d9a73122987736bf1cb30f))
* **frontend:** Drop the count of unseen problems from the browser tab ([ad9c9a1](https://github.com/stefgo/keepalived-status-monitor/commit/ad9c9a113db091b7802f3e4cbc79bc8851eb8afb))
* **frontend:** Label the activity filters and link an event's chips ([e474a25](https://github.com/stefgo/keepalived-status-monitor/commit/e474a255aeca00d93a4c2fcde82cee263127b4f6))
* **frontend:** Let the dashboard's cards say whether anything is wrong ([efc0f95](https://github.com/stefgo/keepalived-status-monitor/commit/efc0f95f4e62dc78bd34242a695433975188b55b))
* **frontend:** Name the open page in the browser tab ([4ade6ed](https://github.com/stefgo/keepalived-status-monitor/commit/4ade6ed70468a32bf99917a80010cde09f184c7b))
* **frontend:** Put the client pages below /clients ([6841ff4](https://github.com/stefgo/keepalived-status-monitor/commit/6841ff4c1dacb9c772ed7fe400c5cf8893adce43))
* **frontend:** Put the cursor into the list's search with a slash ([3e3ac35](https://github.com/stefgo/keepalived-status-monitor/commit/3e3ac35a3300c0a5a89a5bc7869ff710f0069938))
* **frontend:** Report a new error or warning on whatever page is open ([d3a5dff](https://github.com/stefgo/keepalived-status-monitor/commit/d3a5dff944f2e7a5224655c5d4bdeecb511eb52a))
* **frontend:** Say how long ago something happened ([220ad49](https://github.com/stefgo/keepalived-status-monitor/commit/220ad49dcf0de991b2a862e4b0c8b6cc6e73f322))
* **frontend:** Say in the token dialog what to do with the token ([992ef4f](https://github.com/stefgo/keepalived-status-monitor/commit/992ef4feb9434b4d0192091a3f82f04f608d44a3))
* **frontend:** Say when the connection to the server is lost ([d5ca23b](https://github.com/stefgo/keepalived-status-monitor/commit/d5ca23b49f3ef3540b2e5563fd966c656a80c0c0))
* **frontend:** Show an empty list with an icon and what fills it ([4632f62](https://github.com/stefgo/keepalived-status-monitor/commit/4632f6212ac71b81b19fdf49bbca0ff4281d8c15))
* **frontend:** Show the online status as a badge and use one badge size ([d1e1bcf](https://github.com/stefgo/keepalived-status-monitor/commit/d1e1bcfa9a64c9ca3120e45e44db02f3f2b740c9))
* **frontend:** Show the way back as a breadcrumb in a page's header ([6e17af3](https://github.com/stefgo/keepalived-status-monitor/commit/6e17af340f4d0cd2d30f760b4d3b1e890d5c3434))
* **webhooks:** Add a truncate filter to the body template ([9c1be3b](https://github.com/stefgo/keepalived-status-monitor/commit/9c1be3b6e5412249ee8102c2e0f43df9517bf932))


### BREAKING CHANGES

* **security:** X-Forwarded-* headers are ignored unless the peer is
listed in security.trusted_proxies or KASM_TRUSTED_PROXIES. Installations
behind a reverse proxy must list it; otherwise every request appears to
come from the proxy, new clients are bound to the proxy's address, and
the session cookies lose their Secure flag behind a TLS-terminating one.

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>

# 1.0.0 (2026-09-28)


### Bug Fixes

* **activity:** Restore the seen state when marking fails ([452c3dc](https://github.com/stefgo/keepalived-status-monitor/commit/452c3dc2cb7c9ecd29cb8d6e61ed79748cec25f7))
* **activity:** Use the pulse icon for the activity page ([bbb7dff](https://github.com/stefgo/keepalived-status-monitor/commit/bbb7dff6b65db7a9a9983c89d03a235f05d0193f))
* Answer 404 when deleting a token that does not exist ([cc21e13](https://github.com/stefgo/keepalived-status-monitor/commit/cc21e13b19a2ea64e5ea72302da07fa4d012fa6b))
* **client:** Report a permission error on the dump file instead of a timeout ([72d1cd2](https://github.com/stefgo/keepalived-status-monitor/commit/72d1cd298a5ef2247e77afd4e9d1d2392030b9b4))
* **clients:** Drop the client ID from the client list ([5ad2cd7](https://github.com/stefgo/keepalived-status-monitor/commit/5ad2cd7e3b60041d03731f80bf6ed5ed0ee4b5ab))
* **client:** Signal keepalived once more before reporting a missing dump ([a752d70](https://github.com/stefgo/keepalived-status-monitor/commit/a752d7010f435e6da2b6b9938d89d4a4768a85f8))
* **clients:** Move the client ID from the editor header into the form ([1bda948](https://github.com/stefgo/keepalived-status-monitor/commit/1bda948f4c464457bd19b694d3673b3b7f2a1af0))
* **clusters:** Build the counter table on DataTreeTable ([4220973](https://github.com/stefgo/keepalived-status-monitor/commit/42209738e26ade61f9ee181b2e59aa5973b364f0))
* **clusters:** Expand only the clusters that need a look ([42eaa05](https://github.com/stefgo/keepalived-status-monitor/commit/42eaa057a29b4c079c9e257d0848f23887c2518d))
* **clusters:** Flag inactive and offline hosts with a red badge ([e9cbad1](https://github.com/stefgo/keepalived-status-monitor/commit/e9cbad1090bb26fd6ae3f946e12965a773c6f1a9))
* **clusters:** Keep a host whose keepalived stopped in its cluster ([ae46618](https://github.com/stefgo/keepalived-status-monitor/commit/ae466189d3a178a18145bc0c37a6f8921cb69567))
* **clusters:** Show a single badge per host in the cluster overview ([d366c51](https://github.com/stefgo/keepalived-status-monitor/commit/d366c51dd5a11ed2ed84e52ffeef8afe748aeab6))
* Compare the agent's secrets in constant time ([88530ed](https://github.com/stefgo/keepalived-status-monitor/commit/88530ede9a533c49bb145e6a978d0ffa10fd8fdb))
* **dashboard:** Point every stat card at what it counts ([d46ff9a](https://github.com/stefgo/keepalived-status-monitor/commit/d46ff9aa6050cd7f7c7353f3873a89452019ef82))
* **dashboard:** Show no message when nothing needs attention ([2efb311](https://github.com/stefgo/keepalived-status-monitor/commit/2efb3117dbc7e979f4e147989289e6e8af1d66ec))
* **dependencies:** update @stefgo/react-ui-components to version 4.3.1 ([8fc40a4](https://github.com/stefgo/keepalived-status-monitor/commit/8fc40a486fcb5c54ce402c6d4a21fb7e4fd0ee43))
* **deps:** Update @stefgo/react-ui-components to 4.1.1 ([cbe0c0b](https://github.com/stefgo/keepalived-status-monitor/commit/cbe0c0b94df2aaa5d4ac9f8ddef680f16cf36721))
* **deps:** update @stefgo/react-ui-components to version 4.2.0 ([3a087a5](https://github.com/stefgo/keepalived-status-monitor/commit/3a087a5cb6863906ec3040e00995e9bf0298487a))
* **deps:** update @stefgo/react-ui-components to version 4.2.1 ([add8e07](https://github.com/stefgo/keepalived-status-monitor/commit/add8e0725fcc9c5ce531594ea7f58d0a1592269f))
* **docker:** Let the health checks follow the port and scheme actually served ([83198d5](https://github.com/stefgo/keepalived-status-monitor/commit/83198d57676f506e8c382f534e1b3de4507c8a06))
* Harden the agent container and document what its permissions allow ([cfd1172](https://github.com/stefgo/keepalived-status-monitor/commit/cfd11721194b18744f89a473fe23d246d3908b7b))
* Highlight only the clickable rows in the VRRP cluster table ([3a41f70](https://github.com/stefgo/keepalived-status-monitor/commit/3a41f70618d8b2ac7acf991946ed1edef08f4dd1))
* Let VRRP instances be read as a table or a list ([f672801](https://github.com/stefgo/keepalived-status-monitor/commit/f6728015bcfd817b659490f5838a5b152efbf619))
* List Clients above VRRP Clusters and drop the keepalived column ([3f30f98](https://github.com/stefgo/keepalived-status-monitor/commit/3f30f985efa30774eb31a6265bb3eef2dda77ed5))
* Make the accent green more vivid at unchanged contrast ([18703b0](https://github.com/stefgo/keepalived-status-monitor/commit/18703b0ede9c52f1036adf44091aac9cb8d3b457)), closes [#10982d](https://github.com/stefgo/keepalived-status-monitor/issues/10982d) [#087a21](https://github.com/stefgo/keepalived-status-monitor/issues/087a21)
* Name the searched fields in the client list placeholder ([65eb7f9](https://github.com/stefgo/keepalived-status-monitor/commit/65eb7f94a86fcd1ba38ebc7efd949b1eb3c74684))
* Prefix the client name with its site on the client page ([eda3a7a](https://github.com/stefgo/keepalived-status-monitor/commit/eda3a7aab5768d5445c6d84f91d801614c540ca8))
* Prefix the VRID with the site in the VRRP cluster overview ([b935d7d](https://github.com/stefgo/keepalived-status-monitor/commit/b935d7d5cd7187799eebf77eddd3b342f0b8ddea))
* Record the disconnect time in last_seen ([73ef60a](https://github.com/stefgo/keepalived-status-monitor/commit/73ef60a48487e63ea5b7ffcc60e9cb3e10ab6a4b))
* Replace wording left over from the Docker instance manager ([a144643](https://github.com/stefgo/keepalived-status-monitor/commit/a1446439c780ab4cab2134eaa50d58af31a703b4))
* Retry unacknowledged activity and persist the queue on a crash ([f89d837](https://github.com/stefgo/keepalived-status-monitor/commit/f89d8370903daa5e458e15b54d402210dde53a0b))
* Roll back optimistic activity updates when the request fails ([9c75fd4](https://github.com/stefgo/keepalived-status-monitor/commit/9c75fd4a66387e7b3d278d79a96e5ffcb17f92dc))
* **scheduler:** Keep the first planned run of a scheduler across restarts ([e834a4f](https://github.com/stefgo/keepalived-status-monitor/commit/e834a4fb54ae048ed92d1b116231a323a9a70d66))
* **server:** Reload the SPA when a chunk from a previous deploy is gone ([c3e88a7](https://github.com/stefgo/keepalived-status-monitor/commit/c3e88a7a184caa112018cd74bfe588c9e447cc37))
* Show a client's page by what its agent reports now ([d64ade7](https://github.com/stefgo/keepalived-status-monitor/commit/d64ade7315296efb0e30a0f25a38e363d3596991))
* Show the keepalived summary as header details instead of stat cards ([d1c7645](https://github.com/stefgo/keepalived-status-monitor/commit/d1c764591afee1840a0b86669ea14e606054e3f2))
* Show the VRRP clusters as one tree table with a page header ([1c08a4a](https://github.com/stefgo/keepalived-status-monitor/commit/1c08a4af345f676063c1d43b910c9dd9c7d497ca))
* **tokens:** Compare token expiry as a timestamp, not as text ([8154f75](https://github.com/stefgo/keepalived-status-monitor/commit/8154f75a2e06f201c4ebe95b701b9cbc223369d7))
* Validate the dashboard WebSocket stream against shared ([dcd0520](https://github.com/stefgo/keepalived-status-monitor/commit/dcd0520f4cfd930efb792a4dd70060a68759e063))
* **webhooks:** Keep the monospace font to the editor's textareas ([bb7a0bd](https://github.com/stefgo/keepalived-status-monitor/commit/bb7a0bdc910f65402dad8f6163935589911ed34c))
* **webhooks:** Let the placeholder explanation span the full width ([fa1ec71](https://github.com/stefgo/keepalived-status-monitor/commit/fa1ec71743301569efdf7c8b516a9a0ca8a5be5f))
* **webhooks:** Narrow the minimum level field to the method's width ([bcfdd50](https://github.com/stefgo/keepalived-status-monitor/commit/bcfdd502aa6ffb003730f2250e84d637a78656ab))
* **webhooks:** Set the body template in the preview's font size ([9c8018c](https://github.com/stefgo/keepalived-status-monitor/commit/9c8018c0de8c7c50c1f1aa410a85d96d098adc94))
* **webhooks:** Set the target column in the regular font ([e8a93b2](https://github.com/stefgo/keepalived-status-monitor/commit/e8a93b2135ed19c5da1dc459dd0669e83aaa7288))
* Write VRRP states in sentence case ([d784b74](https://github.com/stefgo/keepalived-status-monitor/commit/d784b743e2b17bc4e23f04b31f5273cd4c1df5bc))


### Features

* **activity:** Filter-aware seen handling on the notifications page ([9d96cf7](https://github.com/stefgo/keepalived-status-monitor/commit/9d96cf793564a39018daac0cd042131323bbdb03))
* **activity:** Rename the notifications page to Activity ([768bc77](https://github.com/stefgo/keepalived-status-monitor/commit/768bc7724c6fc09249d0c0b966d7af44663a3031))
* **activity:** Report changes of a VRRP cluster as a whole ([33b7ae0](https://github.com/stefgo/keepalived-status-monitor/commit/33b7ae0fef34db0535ca7a3dd3adf40386d305f0))
* **activity:** Report the seen state per user ([f51072d](https://github.com/stefgo/keepalived-status-monitor/commit/f51072d1db77716171fc50e1d6ad547c180c9b87))
* **activity:** Report VRRP incidents from one confirmed cluster state ([0cb35dc](https://github.com/stefgo/keepalived-status-monitor/commit/0cb35dc6ee4ff1bac2a033ecca92122c62b17543))
* Ask for the setup PIN in the outbound Add Client wizard ([8b1c7d8](https://github.com/stefgo/keepalived-status-monitor/commit/8b1c7d89d829f9576ba2cbe2d8c6027a5749c87b))
* Choose which hosts the cluster page compares counters of ([b78b48f](https://github.com/stefgo/keepalived-status-monitor/commit/b78b48fdd09ce4e6d36809f7ad44d4491277963b))
* **client:** Close the register page once the agent is registered ([b65ee08](https://github.com/stefgo/keepalived-status-monitor/commit/b65ee08f68011ca5caa61f8865033070e8fd8463))
* **client:** Register outbound agents with the setup PIN instead of a config secret ([43b38bc](https://github.com/stefgo/keepalived-status-monitor/commit/43b38bc089e9a5326caac9a218cce17b9cd1ff0e))
* **client:** Serve only the web routes the configuration calls for ([85960a6](https://github.com/stefgo/keepalived-status-monitor/commit/85960a69390511fd1887c66dde5b4c5aba8d9cd1))
* **dashboard:** Keep the open stat card list in the URL ([e6fdb43](https://github.com/stefgo/keepalived-status-monitor/commit/e6fdb43fcb8cac867e56db64fee02b5659970386))
* **dashboard:** Open the activity list from the Errors / Warnings card ([cf79455](https://github.com/stefgo/keepalived-status-monitor/commit/cf79455f90b309eeca0c7500db1aedd84ad9a870))
* **dashboard:** Open the cluster list below the stat cards ([d8fb41d](https://github.com/stefgo/keepalived-status-monitor/commit/d8fb41dda64fe0842d03bf641d979a1bffc89046))
* **dashboard:** Open the host list below the stat cards ([0993819](https://github.com/stefgo/keepalived-status-monitor/commit/099381983de09f0820c7de8675fe668fb00afc31))
* **dashboard:** Open the master list from the MASTER card ([5b2fa8d](https://github.com/stefgo/keepalived-status-monitor/commit/5b2fa8de6b76722d05cdc3365836aa3ecab12226))
* **dashboard:** Simplify the cluster cards on the dashboard ([d68e38c](https://github.com/stefgo/keepalived-status-monitor/commit/d68e38cce8fe0d3dcfffca721c3df9e4bbc679e1))
* Dial outbound agents over TLS ([2165aaf](https://github.com/stefgo/keepalived-status-monitor/commit/2165aafac6bdc6f7e433a90277a0fcacab021e7c))
* Give every VRRP cluster its own page ([dd61340](https://github.com/stefgo/keepalived-status-monitor/commit/dd6134008b12233e2d5253a15700f52a94e21b65))
* Give every VRRP instance a page of its own ([5fdad19](https://github.com/stefgo/keepalived-status-monitor/commit/5fdad19e6d47df684166f6f1e4d2af039e6af159))
* Let keepalived trigger readings through a notify FIFO or endpoint ([7a11685](https://github.com/stefgo/keepalived-status-monitor/commit/7a11685ae08956c5deea8fe65b8d91103623ba5b))
* Make the backend port configurable ([6ab2343](https://github.com/stefgo/keepalived-status-monitor/commit/6ab2343f52e81fc21fd3e33e2a64083dd950c0af))
* Monitor keepalived VRRP instances across hosts ([ef24fbe](https://github.com/stefgo/keepalived-status-monitor/commit/ef24fbec0d7ea5bea16e23a1fccec7a4f5917971))
* Open the cluster counters on the errors that were counted ([c87e3b1](https://github.com/stefgo/keepalived-status-monitor/commit/c87e3b163e1d4fb5e026d3c0d42d5cf1f3aadf25))
* Put a cluster's identity in its header and its hosts' addresses in the rows ([fa50b23](https://github.com/stefgo/keepalived-status-monitor/commit/fa50b23c3a550ff0fbbdea817554c11fc34c15d6))
* Report a registration the agent could not store ([0890048](https://github.com/stefgo/keepalived-status-monitor/commit/0890048f0aeea1f9c46c91e175af568d99588536))
* Separate VRRP clusters by a per-client site ([734e888](https://github.com/stefgo/keepalived-status-monitor/commit/734e888f60c990fb544974819b01fbc8c47f2f53))
* **settings:** Persist the state of every server scheduler ([0568315](https://github.com/stefgo/keepalived-status-monitor/commit/0568315d4e75dca1502164c11ca986adbfa6722a))
* Show only the client name in the client list ([fd5930b](https://github.com/stefgo/keepalived-status-monitor/commit/fd5930b918b77779ab9d2f9989751bf83be19d7d))
* **tokens:** Store registration tokens as SHA-256 hashes only ([4756fda](https://github.com/stefgo/keepalived-status-monitor/commit/4756fdaf99b68aae1fc8f20eee67647c79592e3b))
* **webhooks:** Add conditions, loops and filters to body templates ([7d63362](https://github.com/stefgo/keepalived-status-monitor/commit/7d63362080b3a5c1aa6c66048436f34d460f9eda))
* **webhooks:** Open the editor from the edit button only ([89ea786](https://github.com/stefgo/keepalived-status-monitor/commit/89ea7867e8ccfea0f672e6ce5da1903e8b7e34ba))
* **webhooks:** Report events to external services with a JSON template ([21975ca](https://github.com/stefgo/keepalived-status-monitor/commit/21975ca9ba1872d7ca34d46599d979fdb1fc593e))
* **webhooks:** Rework the editor's enabled switch and field layout ([d724a82](https://github.com/stefgo/keepalived-status-monitor/commit/d724a82ab6cbb12d8b8fc13d8b5a20d03609334f))
* **webhooks:** Switch a webhook on and off from the table ([31a3446](https://github.com/stefgo/keepalived-status-monitor/commit/31a34468d7e0a4f599f590f6ce40c479f878f945))


### Performance Improvements

* **activity:** Broadcast the seen state only when it changed ([a5716eb](https://github.com/stefgo/keepalived-status-monitor/commit/a5716eb264c7db4f556b754605dc7ee131262064))
* **activity:** Keep the seen state in its own table ([21ac3ba](https://github.com/stefgo/keepalived-status-monitor/commit/21ac3bab90768df823b44576db911ee637c09b1f))
* **activity:** Mark a group seen in one request ([7528720](https://github.com/stefgo/keepalived-status-monitor/commit/75287206589bc6af3fb15f46d7142c36ef5e52b4))
* **activity:** Push new events as a delta instead of the whole list ([5643231](https://github.com/stefgo/keepalived-status-monitor/commit/5643231b5ca864f5c376b52eb05fb8bd4108dc26))
* **frontend:** Derive the notification badge tone in a store selector ([81dde10](https://github.com/stefgo/keepalived-status-monitor/commit/81dde105a8dc78aa6967828e0a05ee03f066d223))


### BREAKING CHANGES

* **tokens:** GET /api/v1/tokens returns tokenHash instead of token, and
DELETE /api/v1/tokens/:tokenHash takes the hash instead of the token.

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
* **settings:** retention_invalid_tokens_days is now token_retention_days.
The old value is not carried over; the default is 30 days.
retention_invalid_tokens_count is gone, the token cleanup keeps no minimum.
Both old keys are removed from config.yaml at startup. The response of
scheduler-status has a new shape and no longer contains
notificationCleanupLastRun.

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
* **client:** A registered agent can no longer be registered again from
its web UI. Delete identity.json from its data directory and restart the
agent; it then prints a new setup PIN.

Co-Authored-By: Claude Opus 5 <noreply@anthropic.com>
* **client:** registrationSecret in the agent's config.yaml is no longer
read; an agent that still has it logs a warning and waits for the setup PIN or
KASM_REGISTRATION_SECRET instead. Agents that are already registered are not
affected.

Co-Authored-By: Claude Opus 5 <noreply@anthropic.com>
