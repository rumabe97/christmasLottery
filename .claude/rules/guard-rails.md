---
paths:
  - '.claude/hookify.*.md'
  - '.claude/hooks/**'
  - '.claude/settings.json'
  - '.githooks/**'
---

# Guard rails — what a session here is stopped from doing

> **Purpose**: the owner's standing rules that are enforced by hooks rather than remembered, how they are built, and how one is changed. A blocked call explains itself; this file is for whoever edits the rules. **Maintained by**: the lead; `python3 .claude/hooks/test-hookify-rules.py` holds every rule to what it must stop and let through.

The owner's standing rules, enforced rather than remembered.

| Stopped | Why | Do this instead |
| --- | --- | --- |
| Printing a real `.env`, with the Read tool or a shell command | its contents land in a transcript | `node .claude/hooks/env-names.mjs <file>` for the names; read a value **inside** a script and never log it |
| `git stash`, in any form but `list` and `show` | the stash is shared by every worktree | a `wip/…` branch, or a worktree |
| Skipping a check: no-verify, a force push, an `--admin` merge | each is how a red commit reaches production | read why it failed, fix it, push again |
| A process dump: `ps aux`, `ps -o args`, `/proc/<pid>/environ`, `pgrep -f`, `pkill -f` | a command line can carry a key | `ss -ltnpH "sport = :<port>"`, then `ps -o comm= -p <pid>` |
| A credential on a command line | process list, shell history, transcript | `curl -K <file in the scratchpad>`, or `fetch` inside a script |
| Deploying, promoting, rolling back, publishing to a store, or touching a host's variables and secrets from a terminal | production is reached one way: a green pull request | say what production needs; the owner sets it |
| `rm -r` on a root, a home directory, `.` or `*` | | name the exact directory; a variable path is written `"${VAR:?}/…"` |
| An agent editing a directory another agent owns | [`docs/reference/agent-team.md`](./docs/reference/agent-team.md) | message the owner of the file |

Three more only **warn**: a command that names the production database (production is
**read-only for agents, always** — a read-only transaction, the host asserted, nothing
printed, never a migration or a write by hand), one that deletes or overwrites (look at the
target first; a worktree or branch you did not create is the owner's), and a file that
gains an absolute home path or something shaped like a credential.

**How it is built.** The rules are `.claude/hookify.*.local.md`, read by the hookify plugin
— committed, despite the name, because an agent's worktree only has what git has.
`.claude/hooks/rules-to-the-model.py` runs the same rules from the project root and hands
the reason to the **agent**, which is what turns a block into the right next step instead
of a workaround. The `.env` denial and the agents' directories are native, in
`.claude/settings.json`.

**Changing a rule**: a pattern matches a command being *run* — at the start, or after `;`
`&` `|` `(` or a newline — never one merely named in a commit message or a search; it must
not contain three dashes in a row; the engine ignores case, so `-D` is written `(?-i:-D)`.
Then `python3 .claude/hooks/test-hookify-rules.py`, which holds every rule to what it must
stop **and** what it must let through. A file that has to *contain* such a command is
written with the Write or Edit tool, not from a shell heredoc.
