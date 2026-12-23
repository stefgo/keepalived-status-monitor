<!--
The hand-written part of the next release: what is new, why it matters, and
what an upgrade needs. It is placed above the list of commits in the GitHub
release and in CHANGELOG.md.

Write below this comment. Use "###" for headings -- "##" is the level of the
version itself. A release with nothing written here is refused. A beta from
dev keeps the text; the stable release from main empties this file again.

Nothing inside an HTML comment is published.
-->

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
