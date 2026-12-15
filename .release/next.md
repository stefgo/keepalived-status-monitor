<!--
The hand-written part of the next release: what is new, why it matters, and
what an upgrade needs. It is placed above the list of commits in the GitHub
release and in CHANGELOG.md.

Write below this comment. Use "###" for headings -- "##" is the level of the
version itself. A release with nothing written here is refused. A beta from
dev keeps the text; the stable release from main empties this file again.

Nothing inside an HTML comment is published.
-->

### Dialogs answer to Return

- **Confirmations can be answered from the keyboard.** Return confirms a question where
  nothing is lost, such as registering a new agent. Where something is deleted — a client,
  a user, a webhook, the activity log — focus starts on Cancel, so Return cancels and going
  ahead takes Tab first. Before, every dialog put the focus on its × button, and Return
  closed it.
- **Forms in a dialog start in their first field**, ready to type, instead of on the ×.

### Dependency updates

- `@stefgo/react-ui-components` 4.12.1 → 4.13.0
