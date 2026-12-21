---
name: release
description: Release the work in the tree — take it to production - gate, commit, pull request, CI, merge, and wait until production serves the commit. Owner-invoked - typing /release (or tapping a "merge it" option) is the go-ahead to merge, for the work in the tree now and nothing later.
argument-hint: "[public pages to check in production] [what to leave out]"
disable-model-invocation: true
---

# Release

> Not Claude Code's built-in `/ship`, which opens a pull request, reviews it and watches
> its checks but **never merges**. This skill goes the whole way — gate, pull request, CI,
> merge, production — and is named differently so the two cannot be confused.

The owner typed `/release`, and that is the go-ahead for everything below, merge included —
for the work in the tree now, and nothing later. Arguments, if any: `$ARGUMENTS`. Read
them as **public** pages to check in production once it is out, and as notes on what to
leave out.

You stop, and say why, rather than work around any of these: a red gate, a red CI run, a
file you cannot account for, something that looks like a secret. Never `--no-verify`,
never `--admin`, never a force push, never `git stash` — work that is not going out stays
on a branch or a worktree.

## 1. Know what is going out

```bash
git status --short
git diff --stat
```

- Account for every path. **Something you did not write in this conversation is read
  before it is staged, not after.**
- Never staged: `docs/local/`, any `.env`, anything holding a key or a connection string.
- On `main`: `git switch -c <short-kebab-slug>` first. Nothing is committed to `main`.

## 2. The record is part of the change

Before the gate, not after the merge:

- A choice that constrains future work has a record in `docs/decisions/`, with who decided.
- A rule a future agent must not break is in the nearest `AGENTS.md`.
- A new environment variable is everywhere the surface's `AGENTS.md` lists, and in
  `docs/reference/deployment.md`.
- A new or removed surface, port, check or agent directory is in `workspace.config.json`
  and `.claude/hooks/ownership.json` — the gate's first step refuses them drifting.
- What the legal pages describe (what is collected, shared, sold, sent to a model)
  changed? Then they change with it, through `legal`.

## 3. The gate

```bash
node .claude/skills/release/scripts/gate.mjs --full "<your scratchpad directory>"
```

Run it in the background and **never pipe it through `tail`**: its last lines are the
verdict, and one heavy job at a time is the rule on the owner's machine. `--full` is
everything CI's required check runs plus what only this machine can: the leak check, whose
pattern list is gitignored. A `format` failure is fixed with `pnpm format:fix` (and the
surface's own formatter), then the gate runs again from the top.

A change to what somebody sees has been through the design review (`design/README.md`
§ Review) **before** it ships: reviewed with the `apple-web-design` skill, P0 and P1 fixed,
looked at with `/local-probe`. If it has not, do that now; the verdict goes in the pull
request's `## Checked`.

## 4. Commit

Stage by path, then read `git status --short` again. One commit unless the work is two
unrelated things.

The title is a sentence saying what is now true: *The shopping list can be sent, and the
nearest shops are a tap away*. No `feat:` prefix, no ticket number, no full stop. The body
says why, and what was deliberately not done. End with the attribution lines this session's
system reminder gives, exactly as given.

## 5. Pull request

```bash
git push -u origin HEAD        # the pre-push hook runs the quick gate again
gh pr create --title "<the commit title>" --body "<below>"
```

The body is in the repository's language: `## What` (what changed and why, as bullets),
`## Checked` (what was run and looked at, and **what could not be**), `## Docs` when the
record changed. Anything the owner must do for it to work — a variable on the host, a
switch — is the last line of `## What`.

## 6. CI, then merge

```bash
sh .claude/skills/release/scripts/wait-for-ci.sh <number>     # in the background
```

One line back: green, failed (and how to read why), or never appeared. **Not**
`gh pr checks --watch`: started right after the pull request is opened it sees only the
host's checks and returns before Actions has registered its own — a false green one step
from a merge. And never a model looking every minute.

On a red run: read the log (`gh run view <id> --log-failed`) and **diagnose before
re-running** — a regression, an interference between suites, a timing gap in a test, or a
time limit that was hit (which reports as "cancelled"). Fix it on the branch, push, wait
again. Report and stop after the second red run. A run with no jobs at all is the host's
outage, not the workflow's: check its status page before touching the file.

```bash
gh pr merge <number> --squash --delete-branch      # one attempt; never --admin
git fetch origin && git switch -C main origin/main
```

## 7. Production

```bash
sh .claude/skills/release/scripts/wait-for-deploy.sh "$(git rev-parse origin/main)" <public pages>
```

It waits for the host to report every production deployment of that commit, reads the CI
run `main` made for the merge itself, then asks the health route and each page for a 200.
A red `main` is fixed before anything else is merged. A migration in the change runs
against production during the deploy — say so in the report. A failed deployment is
reported with its state and left alone: no revert, no redeploy, without the owner. A
surface the host skipped as "not affected" is not a failure: say which.

Only public pages can be asked for a 200. To show a **change** is live, find it in what
production serves; for what only a session reaches, say it was not seen in production and
how the owner can see it. A mobile app is not "in production" by a merge: say what build
or store step remains, and that it is the owner's.

## 8. Report, in the owner's language

What went out and the pull request number; what CI said; what production answered; what
was left out and why; what is now the owner's to do.
